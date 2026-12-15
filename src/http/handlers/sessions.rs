use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::locale;
use crate::models::User;

#[laravel::auth::page(login)]
pub async fn create(request: Request) -> Page {
    let locale = locale::from_request(&request);

    inertia::render("Login", props! { locale }).with_view_data("locale", locale)
}

pub async fn destroy(auth: Auth<User>) -> laravel::Result<Redirect> {
    auth.logout().await?;

    Ok(Redirect::to("/"))
}
