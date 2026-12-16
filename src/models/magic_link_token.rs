use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct MagicLinkToken {
    pub id: u64,
    pub email: String,
    pub token_hash: String,
    pub code_hash: Option<String>,
    pub code_salt: Option<String>,
    #[default]
    pub attempts: i64,
    pub expires_at: Timestamp,
    pub used_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
