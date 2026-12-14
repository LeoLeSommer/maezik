use laravel::testing::prelude::*;

#[laravel::test]
async fn provider_and_url_are_required(app: Application) {
    let invalid = json!({ "error": "invalid-url" });

    app.get("/api/embed").await.assert_status(400).assert_json(&invalid);
    app.get("/api/embed?provider=spotify")
        .await
        .assert_status(400)
        .assert_json(&invalid);
    app.get("/api/embed?url=https://open.spotify.com/track/1")
        .await
        .assert_status(400)
        .assert_json(&invalid);
}

#[laravel::test]
async fn malformed_urls_are_rejected(app: Application) {
    app.get("/api/embed?provider=spotify&url=not-a-url")
        .await
        .assert_status(400)
        .assert_json(json!({ "error": "invalid-url" }));
}

#[laravel::test]
async fn hosts_not_allowed_for_the_provider_are_rejected(app: Application) {
    app.get("/api/embed?provider=spotify&url=https://bandcamp.com/track/1")
        .await
        .assert_status(400)
        .assert_json(json!({ "error": "invalid-url" }));

    app.get("/api/embed?provider=unknown&url=https://open.spotify.com/track/1")
        .await
        .assert_status(400)
        .assert_json(json!({ "error": "invalid-url" }));

    app.get("/api/embed?provider=bandcamp&url=https://example.com/track/1")
        .await
        .assert_status(400)
        .assert_json(json!({ "error": "invalid-url" }));
}
