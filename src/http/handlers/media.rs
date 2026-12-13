use laravel::http::IntoResponse;
use laravel::http::UploadedFile;
use laravel::prelude::*;
use laravel::storage;
use serde_json::json;

use crate::models::Page;
use crate::pages::slug;

#[laravel::input]
#[validate(anyone)]
pub struct UploadMedia {
    #[validate(required, max_kilobytes(51200))]
    file: UploadedFile,
}

pub async fn store(Params(raw_slug): Params<String>, Valid(form): Valid<UploadMedia>) -> laravel::Result<Response> {
    let Some(slug) = slug::normalize(&raw_slug) else {
        return Err(laravel::abort(404));
    };

    let page = Page::first_where(Page::slug.eq(&slug)).await?.or_abort(404)?;
    let content_type = form.file.content_type().unwrap_or_default();
    let allowed =
        content_type.starts_with("image/") || matches!(content_type, "video/mp4" | "video/webm" | "video/quicktime");

    if !allowed {
        return Ok(Json(json!({ "error": "unsupported_type" })).with_status(422));
    }

    let key = form.file.store(format!("pages/{}", page.id)).disk("s3").await?;
    let url = storage::disk("s3")?.url(&key).await?;

    Ok(Json(json!({ "key": key, "url": url })).into_response())
}
