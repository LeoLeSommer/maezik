use std::net::IpAddr;

use laravel::model::{create, update};
use laravel::rate_limit::{self, Limit};

use crate::models::Page;
use crate::pages::document::PageDocument;

pub async fn find_or_create(slug: &str, ip: IpAddr) -> laravel::Result<Page> {
    if let Some(page) = Page::first_where(Page::slug.eq(slug)).await? {
        return Ok(page);
    }

    rate_limit::attempt(&format!("pages:create:{ip}"), Limit::per_hour(30)).await??;

    let slug = slug.to_owned();

    Page::first_or_create(
        Page::slug.eq(&slug),
        create!(Page {
            content: PageDocument::default(),
            ..
        }),
    )
    .await
}

pub async fn save_document(mut page: Page, content: PageDocument, revision: i32) -> laravel::Result<Option<Page>> {
    if page.revision != revision {
        return Ok(None);
    }

    update!(page {
        content,
        revision: page.revision + 1,
        edited_at: laravel::now(),
    })
    .await?;

    Ok(Some(page))
}
