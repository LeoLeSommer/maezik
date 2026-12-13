use laravel::http::IntoResponse;
use laravel::http::client;
use laravel::prelude::*;
use serde_json::json;

#[laravel::query]
pub struct EmbedQuery {
    provider: Option<String>,
    url: Option<String>,
}

pub async fn show(Query(query): Query<EmbedQuery>) -> laravel::Result<Response> {
    let (Some(provider), Some(url)) = (query.provider, query.url) else {
        return Ok(Json(json!({ "error": "invalid-url" })).with_status(400));
    };

    let Ok(parsed) = url::Url::parse(&url) else {
        return Ok(Json(json!({ "error": "invalid-url" })).with_status(400));
    };
    let host = parsed.host_str().unwrap_or_default();
    let allowed = match provider.as_str() {
        "spotify" => host == "open.spotify.com",
        "bandcamp" => host == "bandcamp.com" || host.ends_with(".bandcamp.com"),
        _ => false,
    };

    if !allowed {
        return Ok(Json(json!({ "error": "invalid-url" })).with_status(400));
    }

    let user_agent = if provider == "bandcamp" {
        "curl/8.7.1"
    } else {
        "Mozilla/5.0"
    };
    let response = client::get(parsed.as_str())
        .header("accept", "text/html,application/xhtml+xml")
        .header("accept-language", "en-US,en;q=0.9")
        .header("user-agent", user_agent)
        .timeout(8.seconds())
        .ensure_successful()
        .await;

    let response = match response {
        Ok(response) => response,
        Err(_) => {
            return Ok(Json(json!({ "error": "unreachable" })).with_status(502));
        }
    };
    let html = response.text().into_owned();

    Ok(Json(json!({ "html": html }))
        .with_header("cache-control", "public, max-age=300")
        .into_response())
}
