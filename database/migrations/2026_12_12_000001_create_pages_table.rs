use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("pages", |table| {
            table.uuid("id").primary();
            table.string("slug").length(64).unique();
            table.jsonb("content");
            table.small_integer("schema_version").default(1);
            table.integer("revision").default(1);
            table.timestamp("edited_at").nullable();
            table
                .foreign_id("owner_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamps();

            table.index(["owner_id"]);
        })
        .await
}
