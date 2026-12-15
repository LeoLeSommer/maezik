use laravel::auth::Auth;
use laravel::hash;
use laravel::inertia;
use laravel::mail;
use laravel::model::create;
use laravel::model::update;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::str::random;
use laravel::validation::ValidRequest;

use crate::mail::MagicLink;
use crate::models::{MagicLinkToken, Page, User};

#[laravel::input]
#[validate(anyone)]
pub struct RequestMagicLink {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
}

pub async fn store(request: ValidRequest<RequestMagicLink>) -> laravel::Result<Redirect> {
    let email = request.email.clone();
    let ip = request.request().ip();

    rate_limit::attempt(&format!("magic-link:email:{email}"), Limit::per_minute(3)).await??;
    rate_limit::attempt(&format!("magic-link:ip:{ip}"), Limit::per_minute(10)).await??;

    let token = random(64);
    let token_hash: String = hash::make(&token).await?.into();

    create!(MagicLinkToken {
        email: &email,
        token_hash: &token_hash,
        expires_at: laravel::now().plus(15.minutes()),
    })
    .await?;

    let url = format!("{}/auth/magic-link/{token}", laravel::config().app.url);
    mail::to(&email).send(MagicLink { url }).await?;

    inertia::flash("sent", true)?;

    Ok(Redirect::to("/login"))
}

pub async fn show(Params(token): Params<String>, auth: Auth<User>) -> laravel::Result<Redirect> {
    let Some(mut token) = find_valid_token(&token).await? else {
        inertia::flash("error", "This sign-in link is invalid or has expired.")?;

        return Ok(Redirect::to("/login"));
    };

    let now = laravel::now();
    update!(token { used_at: now.clone() }).await?;

    let user = match User::first_where(User::email.eq(&token.email)).await? {
        Some(user) if user.email_verified_at.is_some() => user,
        Some(mut user) => {
            update!(user {
                email_verified_at: now.clone()
            })
            .await?;
            user
        }
        None => {
            create!(User {
                name: "",
                email: &token.email,
                email_verified_at: now,
                password: random(64),
            })
            .await?
        }
    };

    auth.login(&user).await?;

    if let Some(page) = Page::first_where(Page::owner_id.eq(user.id as i64)).await? {
        return Ok(Redirect::to(format!("/{}", page.slug)));
    }

    Ok(Redirect::to("/onboarding/slug"))
}

async fn find_valid_token(raw_token: &str) -> laravel::Result<Option<MagicLinkToken>> {
    let candidates = MagicLinkToken::query()
        .filter(MagicLinkToken::used_at.is_null())
        .filter(MagicLinkToken::expires_at.gt(laravel::now()))
        .get()
        .await?;

    for candidate in candidates {
        if hash::check(raw_token, &candidate.token_hash).await {
            return Ok(Some(candidate));
        }
    }

    Ok(None)
}
