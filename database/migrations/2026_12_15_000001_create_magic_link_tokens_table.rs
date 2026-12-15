use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("magic_link_tokens", |table| {
            table.id();
            table.string("email").index();
            table.string("token_hash").length(64).unique();
            table.timestamp("expires_at");
            table.timestamp("used_at").nullable();
            table.timestamps();
        })
        .await
}
