use laravel::auth::Auth;
use laravel::inertia::{self, props};
use laravel::prelude::*;

use crate::http::locale;
use crate::models::{Page as PageRecord, User};

#[laravel::auth::page(login)]
pub async fn create(request: Request) -> laravel::Result<Response> {
    let user: Option<User> = request.user().await?;

    if let Some(user) = user {
        let target = match PageRecord::first_where(PageRecord::owner_id.eq(user.id as i64)).await? {
            Some(page) => format!("/{}", page.slug),
            None => "/onboarding/slug".to_owned(),
        };

        return Ok(Redirect::to(target).into_response());
    }

    let locale = locale::from_request(&request);

    Ok(inertia::render("Login", props! { locale })
        .with_view_data("locale", locale)
        .into_response())
}

pub async fn destroy(auth: Auth<User>) -> laravel::Result<Redirect> {
    auth.logout().await?;

    Ok(Redirect::to("/"))
}
