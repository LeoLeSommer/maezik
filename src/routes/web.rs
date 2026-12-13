use laravel::http::middleware::LimitUploads;
use laravel::prelude::*;

use crate::http::handlers::{media, pages};

pub fn routes(route: &mut Router) {
    route.get("/", pages::home);
    route.get("/{slug}", pages::show);
    route.patch("/{slug}", pages::update);
    route
        .post("/{slug}/media", media::store)
        .middleware(LimitUploads::megabytes(64));

    route.fallback(async || laravel::abort(404));
}
