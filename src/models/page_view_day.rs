use laravel::model::model;
use laravel::str::Uuid;
use laravel::time::civil::Date;

#[model]
pub struct PageViewDay {
    pub id: i64,
    pub page_id: Uuid,
    pub day: Date,
    pub referrer_host: String,
    pub country: String,
    #[default]
    pub count: i32,
}
