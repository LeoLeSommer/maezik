use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("subscriptions", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.text("stripe_customer_id").nullable();
            table.text("stripe_subscription_id").nullable().unique();
            table.text("status").default("");
            table.text("interval").default("");
            table.text("price_id").nullable();
            table.timestamp("current_period_end").nullable();
            table.boolean("cancel_at_period_end").default(false);
            table.timestamps();

            table.unique(["user_id"]);
        })
        .await
}
