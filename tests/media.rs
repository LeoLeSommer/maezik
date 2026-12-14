use laravel::http::client::Attachment;
use laravel::storage;
use laravel::testing::prelude::*;

#[laravel::test]
async fn invalid_slugs_are_not_found(app: Application) {
    app.post("/--/media")
        .attach("file", Attachment::fake_image("photo.png", 4, 4))
        .await
        .assert_not_found();
}

#[laravel::test]
async fn unknown_pages_are_not_found(app: Application) {
    app.post("/missing/media")
        .attach("file", Attachment::fake_image("photo.png", 4, 4))
        .await
        .assert_not_found();
}

#[laravel::test]
async fn unsupported_content_types_are_rejected(app: Application) {
    app.get("/hello").await.assert_ok();

    app.post("/hello/media")
        .attach("file", Attachment::from_data(b"plain text".to_vec(), "notes.txt"))
        .await
        .assert_status(422)
        .assert_json(json!({ "error": "unsupported_type" }));
}

#[laravel::test]
async fn media_files_are_stored_on_the_s3_disk(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("s3")?;
    app.get("/hello").await.assert_ok();

    let response = app
        .post("/hello/media")
        .attach("file", Attachment::fake_image("photo.png", 4, 4))
        .await;
    response
        .assert_ok()
        .assert_json_path_where::<String>("key", |key| key.starts_with("pages/"))
        .assert_json_path_where::<String>("url", |url| !url.is_empty());

    let body = response.json();
    let key = body["key"].as_str().expect("the response includes a key").to_owned();
    disk.assert_exists(&key).await;

    Ok(())
}
