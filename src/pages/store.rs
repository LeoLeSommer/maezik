use laravel::model::update;

use crate::models::Page;
use crate::pages::document::PageDocument;

pub async fn save_document(
    mut page: Page,
    content: PageDocument,
    revision: i32,
    complete_onboarding: bool,
) -> laravel::Result<Option<Page>> {
    if page.revision != revision {
        return Ok(None);
    }

    let onboarded_at = if complete_onboarding {
        Some(laravel::now().timestamp())
    } else {
        page.onboarded_at
    };

    update!(page {
        content,
        revision: page.revision + 1,
        edited_at: laravel::now(),
        onboarded_at,
    })
    .await?;

    Ok(Some(page))
}
