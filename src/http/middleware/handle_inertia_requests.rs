use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::config::services::{AppSettings, Media};
use crate::http::locale;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let config = laravel::config();
        let settings = config.section::<AppSettings>();
        let media = config.section::<Media>();

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            locale => locale::from_request(request),
            mediaBaseUrl => media.base_url.clone(),
            defaultSlug => settings.default_page_slug.clone(),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
