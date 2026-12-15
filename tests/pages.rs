use app::models::Page;
use app::pages::document::Widget;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_home_page_renders_the_landing_page(app: Application) {
    app.get("/")
        .await
        .assert_inertia()
        .component("Landing")
        .equals("locale", "en")
        .equals("auth.user", json!(null));

    app.assert_database_count("pages", 0).await;
}

#[laravel::test]
async fn pages_are_created_on_first_visit(app: Application) {
    app.get("/hello")
        .await
        .assert_inertia()
        .component("Pages/Show")
        .equals("slug", "hello")
        .has("content");

    app.assert_database_count("pages", 1).await;

    app.get("/hello").await.assert_ok();
    app.assert_database_count("pages", 1).await;
}

#[laravel::test]
async fn reserved_slugs_are_not_created(app: Application) {
    app.get("/api").await.assert_not_found();
    app.assert_database_count("pages", 0).await;
}

#[laravel::test]
async fn pages_can_be_updated(app: Application) -> laravel::Result<()> {
    app.get("/hello").await.assert_ok();

    let page = Page::first_where(Page::slug.eq("hello"))
        .await?
        .expect("the page was created");
    let mut content = page.content.clone();
    content.profile.name = "Taylor".to_owned();

    app.patch("/hello")
        .json(json!({ "revision": page.revision, "content": content }))
        .await
        .assert_ok();

    let updated = Page::find_or_fail(page.id).await?;
    assert_eq!(updated.content.profile.name, "Taylor");
    assert_eq!(updated.revision, page.revision + 1);
    assert!(updated.edited_at.is_some());

    Ok(())
}

#[laravel::test]
async fn stale_revisions_are_rejected(app: Application) -> laravel::Result<()> {
    app.get("/hello").await.assert_ok();

    let page = Page::first_where(Page::slug.eq("hello"))
        .await?
        .expect("the page was created");

    app.patch("/hello")
        .json(json!({ "revision": page.revision + 1, "content": page.content }))
        .await
        .assert_status(409);

    Ok(())
}

#[laravel::test]
async fn invalid_documents_are_rejected(app: Application) -> laravel::Result<()> {
    app.get("/hello").await.assert_ok();

    let page = Page::first_where(Page::slug.eq("hello"))
        .await?
        .expect("the page was created");
    let mut content = page.content.clone();
    content.theme.theme_id = "unknown".to_owned();

    app.patch("/hello")
        .json(json!({ "revision": page.revision, "content": content }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn deezer_widgets_round_trip_and_validate(app: Application) -> laravel::Result<()> {
    app.get("/hello").await.assert_ok();

    let page = Page::first_where(Page::slug.eq("hello"))
        .await?
        .expect("the page was created");
    let mut content = page.content.clone();
    let widget = Widget::Deezer {
        url: "https://www.deezer.com/fr/track/3135556".to_owned(),
    };
    content.widgets.insert("card-1".to_owned(), widget.clone());

    app.patch("/hello")
        .json(json!({ "revision": page.revision, "content": content }))
        .await
        .assert_ok();

    let updated = Page::find_or_fail(page.id).await?;
    assert_eq!(updated.content.widgets.get("card-1"), Some(&widget));

    let mut content = updated.content.clone();
    content.widgets.insert(
        "card-1".to_owned(),
        Widget::Deezer {
            url: "not-a-url".to_owned(),
        },
    );

    app.patch("/hello")
        .json(json!({ "revision": updated.revision, "content": content }))
        .await
        .assert_unprocessable();

    Ok(())
}
