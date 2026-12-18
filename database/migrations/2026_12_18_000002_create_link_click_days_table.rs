use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("link_click_days", |table| {
            table.id();
            table.foreign_uuid("page_id").references("pages").cascade_on_delete();
            table.text("card_id");
            table.date("day");
            table.integer("count").default(0);

            table.unique(["page_id", "card_id", "day"]);
        })
        .await
}
