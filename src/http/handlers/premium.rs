use laravel::head::{self, Head};
use laravel::inertia::{self, props};
use laravel::prelude::*;
use serde_json::json;

use crate::http::locale;
use crate::models::{Subscription, User};

pub async fn show(request: Request) -> laravel::Result<Response> {
    let locale = locale::from_request(&request);
    let user: Option<User> = request.user().await?;
    let account = match user {
        Some(user) => Subscription::first_where(Subscription::user_id.eq(user.id as i64))
            .await?
            .filter(Subscription::grants_premium)
            .map(|subscription| {
                json!({
                    "status": subscription.status,
                    "interval": subscription.interval,
                    "currentPeriodEnd": subscription.current_period_end,
                    "cancelAtPeriodEnd": subscription.cancel_at_period_end,
                })
            }),
        None => None,
    };

    head::merge(Head::new().title("Premium"));

    Ok(inertia::render("Premium", props! { locale, premiumAccount => account })
        .with_view_data("locale", locale)
        .into_response())
}
