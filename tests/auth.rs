use app::mail::MagicLink;
use app::models::{MagicLinkToken, Page, User};
use app::pages::document::PageDocument;
use laravel::mail;
use laravel::model::create;
use laravel::testing::prelude::*;

fn link_path(url: &str) -> String {
    url[url.find("/auth/magic-link/").expect("the mail contains a magic link")..].to_owned()
}

async fn request_link(app: &Application, email: &str) -> String {
    let mail_fake = mail::fake();

    app.post("/login")
        .form([("email", email)])
        .await
        .assert_redirect_to("/login");

    let url = mail_fake.sent::<MagicLink>()[0].mailable().url.clone();

    link_path(&url)
}

#[laravel::test]
async fn requesting_a_magic_link_emails_a_sign_in_link(app: Application) -> laravel::Result<()> {
    let mail_fake = mail::fake();

    let response = app
        .post("/login")
        .form([("email", " Taylor@Example.com ")])
        .await;
    response.assert_redirect_to("/login");

    app.get("/login")
        .with_cookies_from(&response)
        .await
        .assert_inertia()
        .component("Login")
        .flash("sent", true)
        .flash("email", "taylor@example.com");

    mail_fake.assert_sent_where::<MagicLink>(|sent| {
        sent.has_to("taylor@example.com")
            && sent
                .mailable()
                .url
                .starts_with(&format!("{}/auth/magic-link/", laravel::config().app.url))
    });

    app.assert_database_count("magic_link_tokens", 1).await;

    let token = MagicLinkToken::first_where(MagicLinkToken::email.eq("taylor@example.com"))
        .await?
        .expect("the token was stored");
    assert!(token.used_at.is_none());
    assert_eq!(token.token_hash.len(), 64);
    assert!(token.token_hash.chars().all(|c| c.is_ascii_hexdigit()));

    let url = mail_fake.sent::<MagicLink>()[0].mailable().url.clone();
    assert!(!url.ends_with(&token.token_hash));

    Ok(())
}

#[laravel::test]
async fn a_magic_link_creates_the_user_and_onboards_them(app: Application) -> laravel::Result<()> {
    let path = request_link(&app, "new@example.com").await;

    let response = app.get(&path).await;
    response.assert_redirect_to("/onboarding/slug").assert_authenticated();

    let user = User::first_where(User::email.eq("new@example.com"))
        .await?
        .expect("the user was created");
    assert!(user.email_verified_at.is_some());
    assert_eq!(user.name, "");
    app.assert_database_count("users", 1).await;

    let onboarding = app.get("/onboarding/slug").with_cookies_from(&response).await;
    onboarding
        .assert_inertia()
        .component("Slug")
        .equals("baseUrl", laravel::config().app.url.clone())
        .equals("auth.user.id", json!(user.id));

    app.post("/onboarding/slug")
        .with_cookies_from(&response)
        .form([("slug", "My Page")])
        .await
        .assert_redirect_to("/my-page");

    app.assert_database_has(
        "pages",
        json!({
            "slug": "my-page",
            "owner_id": user.id as i64,
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_magic_link_signs_in_an_existing_account_on_its_page(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(Page {
        slug: "mine",
        content: PageDocument::default(),
        owner_id: Some(user.id as i64),
    })
    .await?;

    let path = request_link(&app, &user.email).await;

    app.get(&path)
        .await
        .assert_redirect_to("/mine")
        .assert_authenticated_as(&user);

    app.assert_database_count("users", 1).await;

    Ok(())
}

#[laravel::test]
async fn a_magic_link_works_only_once(app: Application) -> laravel::Result<()> {
    let path = request_link(&app, "once@example.com").await;

    app.get(&path)
        .await
        .assert_redirect_to("/onboarding/slug")
        .assert_authenticated();

    let replay = app.get(&path).await;
    replay.assert_redirect_to("/login").assert_guest();

    app.get("/login")
        .with_cookies_from(&replay)
        .await
        .assert_inertia()
        .component("Login")
        .flash("error", "This sign-in link is invalid or has expired.");

    Ok(())
}

#[laravel::test]
async fn expired_and_invalid_magic_links_redirect_to_login(app: Application) -> laravel::Result<()> {
    let path = request_link(&app, "late@example.com").await;

    app.travel(16.minutes());

    app.get(&path).await.assert_redirect_to("/login");
    app.get("/auth/magic-link/not-a-real-token")
        .await
        .assert_redirect_to("/login");

    app.assert_database_count("users", 0).await;

    Ok(())
}

#[laravel::test]
async fn magic_link_requests_are_rate_limited_per_email(app: Application) {
    for _ in 0..3 {
        app.post("/login")
            .form([("email", "rate@example.com")])
            .await
            .assert_redirect_to("/login");
    }

    app.post("/login")
        .form([("email", "rate@example.com")])
        .await
        .assert_status(429);
}

#[laravel::test]
async fn magic_link_redemptions_are_rate_limited_per_ip(app: Application) {
    for _ in 0..30 {
        app.get("/auth/magic-link/not-a-real-token")
            .await
            .assert_redirect_to("/login");
    }

    app.get("/auth/magic-link/not-a-real-token").await.assert_status(429);
}

#[laravel::test]
async fn guests_are_redirected_to_login_from_onboarding(app: Application) {
    app.get("/onboarding/slug").await.assert_redirect_to("/login");

    app.post("/onboarding/slug")
        .form([("slug", "mine")])
        .await
        .assert_redirect_to("/login");
}

#[laravel::test]
async fn onboarding_rejects_taken_and_reserved_slugs(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(Page {
        slug: "taken",
        content: PageDocument::default(),
    })
    .await?;

    app.post("/onboarding/slug")
        .acting_as(&user)
        .from("/onboarding/slug")
        .form([("slug", "taken")])
        .await
        .assert_redirect_back_with_errors(&["slug"]);

    app.post("/onboarding/slug")
        .acting_as(&user)
        .from("/onboarding/slug")
        .form([("slug", "api")])
        .await
        .assert_redirect_back_with_errors(&["slug"]);

    app.assert_database_count("pages", 1).await;

    Ok(())
}

#[laravel::test]
async fn onboarding_redirects_a_user_who_already_owns_a_page(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(Page {
        slug: "existing",
        content: PageDocument::default(),
        owner_id: Some(user.id as i64),
    })
    .await?;

    app.get("/onboarding/slug")
        .acting_as(&user)
        .await
        .assert_redirect_to("/existing");

    app.post("/onboarding/slug")
        .acting_as(&user)
        .form([("slug", "another")])
        .await
        .assert_redirect_to("/existing");

    app.assert_database_count("pages", 1).await;

    Ok(())
}

#[laravel::test]
async fn logging_out_clears_the_session(app: Application) -> laravel::Result<()> {
    let path = request_link(&app, "bye@example.com").await;
    let login = app.get(&path).await;
    login.assert_redirect_to("/onboarding/slug");

    let logout = app.post("/logout").with_cookies_from(&login).await;
    logout.assert_redirect_to("/").assert_guest();

    app.get("/onboarding/slug")
        .with_cookies_from(&logout)
        .await
        .assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn signed_in_users_visiting_login_are_redirected_to_their_page(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(Page {
        slug: "mine",
        content: PageDocument::default(),
        owner_id: Some(user.id as i64),
    })
    .await?;

    app.get("/login").acting_as(&user).await.assert_redirect_to("/mine");

    let new_user = User::factory().create().await?;
    app.get("/login")
        .acting_as(&new_user)
        .await
        .assert_redirect_to("/onboarding/slug");

    Ok(())
}

#[laravel::test]
async fn the_landing_page_links_signed_in_users_to_their_dashboard(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Landing")
        .equals("dashboardHref", json!("/onboarding/slug"));

    create!(Page {
        slug: "mine",
        content: PageDocument::default(),
        owner_id: Some(user.id as i64),
    })
    .await?;

    app.get("/")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Landing")
        .equals("dashboardHref", json!("/mine"));

    Ok(())
}

#[laravel::test]
async fn the_shared_auth_prop_exposes_the_signed_in_user(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/onboarding/slug")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Slug")
        .equals("auth.user.id", json!(user.id))
        .equals("auth.user.email", json!(user.email))
        .equals("auth.user.name", json!(user.name));

    app.get("/login")
        .await
        .assert_inertia()
        .component("Login")
        .equals("auth.user", json!(null));

    Ok(())
}
