use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query("CREATE UNIQUE INDEX pages_owner_id_unique ON pages (owner_id) WHERE owner_id IS NOT NULL")
        .statement()
        .await?;

    Ok(())
}
