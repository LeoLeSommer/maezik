use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("magic_link_tokens", |table| {
            table.string("code_hash").length(64).nullable();
            table.string("code_salt").length(32).nullable();
            table.integer("attempts").default(0);
        })
        .await
}
