use laravel::model::update;

use crate::models::Page;
use crate::pages::document::PageDocument;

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
