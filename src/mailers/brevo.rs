use laravel::http::client;
use laravel::mail::{Address, Email, SentMessage, Transport};
use serde::Deserialize;
use serde_json::{Map, Value, json};

use crate::config::services::Brevo;

/// Sends email through Brevo's `POST /v3/smtp/email` API.
pub struct BrevoTransport {
    settings: Brevo,
}

impl BrevoTransport {
    pub const fn new(settings: Brevo) -> Self {
        Self { settings }
    }

    fn endpoint(&self) -> &str {
        self.settings
            .endpoint
            .as_deref()
            .filter(|endpoint| !endpoint.is_empty())
            .unwrap_or("https://api.brevo.com/v3")
            .trim_end_matches('/')
    }
}

impl Transport for BrevoTransport {
    async fn send(&self, email: &Email) -> laravel::Result<SentMessage> {
        if self.settings.api_key.is_empty() {
            return Err(laravel::Error::msg(
                "the Brevo mailer has no API key; set `BREVO_API_KEY`",
            ));
        }

        let accepted: Accepted = client::post(format!("{}/smtp/email", self.endpoint()))
            .header("api-key", &self.settings.api_key)
            .json(payload(email)?)
            .ensure_successful()
            .await?
            .json()?;

        Ok(match accepted.message_id {
            Some(id) => SentMessage::new(id),
            None => SentMessage::default(),
        })
    }
}

#[derive(Deserialize)]
struct Accepted {
    #[serde(rename = "messageId")]
    message_id: Option<String>,
}

fn payload(email: &Email) -> laravel::Result<Value> {
    if !email.attachments().is_empty() {
        return Err(laravel::Error::msg("the Brevo transport doesn't send attachments"));
    }

    let mut body = json!({
        "sender": address(email.from()),
        "to": email.to().iter().map(address).collect::<Vec<_>>(),
        "subject": email.subject(),
    });
    let fields = body.as_object_mut().expect("the payload is an object");

    for (field, list) in [("cc", email.cc()), ("bcc", email.bcc())] {
        if !list.is_empty() {
            fields.insert(field.into(), list.iter().map(address).collect::<Vec<_>>().into());
        }
    }
    if let Some(reply_to) = email.reply_to().first() {
        fields.insert("replyTo".into(), address(reply_to));
    }
    if let Some(html) = email.html() {
        fields.insert("htmlContent".into(), html.into());
    }
    if let Some(text) = email.text() {
        fields.insert("textContent".into(), text.into());
    }
    if !email.headers().is_empty() {
        let headers: Map<String, Value> = email
            .headers()
            .iter()
            .map(|(name, value)| (name.clone(), value.clone().into()))
            .collect();
        fields.insert("headers".into(), headers.into());
    }

    Ok(body)
}

fn address(address: &Address) -> Value {
    let mut value = json!({ "email": address.email() });

    if let Some(name) = address.name() {
        value["name"] = json!(name);
    }

    value
}
