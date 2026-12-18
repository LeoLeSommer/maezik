use laravel::model::model;
use laravel::str::Uuid;
use laravel::time::civil::Date;

#[model]
pub struct LinkClickDay {
    pub id: i64,
    pub page_id: Uuid,
    pub card_id: String,
    pub day: Date,
    #[default]
    pub count: i32,
}
