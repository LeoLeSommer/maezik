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
    #[env("SHOWCASE_SLUGS", separator = ",", default = vec![])]
    pub showcase_slugs: Vec<String>,
    #[env("DEMO_STATS_SLUGS", separator = ",", default = vec![])]
    pub demo_stats_slugs: Vec<String>,
}

impl AppSettings {
    pub fn is_demo_stats_page(&self, slug: &str) -> bool {
        !slug.is_empty() && self.demo_stats_slugs.iter().any(|entry| entry.trim() == slug)
    }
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

#[derive(Debug, Clone, Section)]
pub struct Analytics {
    #[env("GEOIP_DB_PATH", default = "")]
    pub geoip_db_path: String,
}

#[derive(Debug, Clone, Section)]
pub struct Stripe {
    #[env("STRIPE_SECRET_KEY", default = "")]
    pub secret_key: String,
    #[env("STRIPE_WEBHOOK_SECRET", default = "")]
    pub webhook_secret: String,
    #[env("STRIPE_PRICE_MONTHLY", default = "")]
    pub price_monthly: String,
    #[env("STRIPE_PRICE_ANNUAL", default = "")]
    pub price_annual: String,
    #[env("STRIPE_API_BASE", default = "https://api.stripe.com")]
    pub api_base: String,
}
