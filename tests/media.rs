use app::models::{Page, User};
use app::pages::document::PageDocument;
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::storage;
use laravel::testing::prelude::*;

async fn seed_page(slug: &str, owner_id: Option<i64>) -> laravel::Result<Page> {
    create!(Page {
        slug,
        content: PageDocument::default(),
        owner_id,
    })
    .await
}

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
async fn guests_cannot_upload_media(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    seed_page("hello", Some(owner.id as i64)).await?;

    app.post("/hello/media")
        .attach("file", Attachment::fake_image("photo.png", 4, 4))
        .await
        .assert_status(401)
        .assert_json(json!({ "error": "unauthenticated" }));

    Ok(())
}

#[laravel::test]
async fn non_owners_cannot_upload_media(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;
    seed_page("hello", Some(owner.id as i64)).await?;

    app.post("/hello/media")
        .acting_as(&intruder)
        .attach("file", Attachment::fake_image("photo.png", 4, 4))
        .await
        .assert_status(403)
        .assert_json(json!({ "error": "forbidden" }));

    Ok(())
}

#[laravel::test]
async fn orphan_pages_cannot_receive_media(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    seed_page("orphan", None).await?;

    app.post("/orphan/media")
        .acting_as(&user)
        .attach("file", Attachment::fake_image("photo.png", 4, 4))
        .await
        .assert_status(403)
        .assert_json(json!({ "error": "forbidden" }));

    Ok(())
}

#[laravel::test]
async fn unsupported_content_types_are_rejected(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    seed_page("hello", Some(owner.id as i64)).await?;

    app.post("/hello/media")
        .acting_as(&owner)
        .attach("file", Attachment::from_data(b"plain text".to_vec(), "notes.txt"))
        .await
        .assert_status(422)
        .assert_json(json!({ "error": "unsupported_type" }));

    Ok(())
}

#[laravel::test]
async fn media_files_are_stored_on_the_s3_disk(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("s3")?;
    let owner = User::factory().create().await?;
    seed_page("hello", Some(owner.id as i64)).await?;

    let response = app
        .post("/hello/media")
        .acting_as(&owner)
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
