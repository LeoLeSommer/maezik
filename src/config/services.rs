use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct AppSettings {
    #[env("DEFAULT_PAGE_SLUG", default = "home")]
    pub default_page_slug: String,
}

#[derive(Debug, Clone, Section)]
pub struct DevLogin {
    #[env("DEV_LOGIN_EMAIL", default = "")]
    pub email: String,
    #[env("DEV_LOGIN_SLUG", default = "default")]
    pub slug: String,
}

impl DevLogin {
    pub fn matches(&self, email: &str) -> bool {
        let configured = self.email.trim();

        !configured.is_empty() && configured.eq_ignore_ascii_case(email)
    }
}

#[derive(Debug, Clone, Section)]
pub struct Proxy {
    #[env("TRUSTED_PROXIES", separator = ",", default = vec![])]
    pub trusted: Vec<String>,
}

#[derive(Debug, Clone, Section)]
pub struct Media {
    #[env("AWS_URL", default = "")]
    pub base_url: String,
}

#[derive(Debug, Clone, Section)]
pub struct Brevo {
    #[env("BREVO_API_KEY", default = "")]
    pub api_key: String,
    #[env("BREVO_ENDPOINT")]
    pub endpoint: Option<String>,
}
