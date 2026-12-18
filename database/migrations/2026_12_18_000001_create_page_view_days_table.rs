use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("page_view_days", |table| {
            table.id();
            table.foreign_uuid("page_id").references("pages").cascade_on_delete();
            table.date("day");
            table.text("referrer_host").default("");
            table.text("country").default("");
            table.integer("count").default(0);

            table.unique(["page_id", "day", "referrer_host", "country"]);
        })
        .await
}
