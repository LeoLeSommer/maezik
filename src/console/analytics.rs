use laravel::console::{Console, command};
use laravel::time::{Dates, ToSpan};

use crate::analytics;

/// Delete analytics rows older than 365 days.
#[command("analytics:prune")]
pub async fn prune(console: &mut Console) -> laravel::Result<()> {
    let cutoff = laravel::time::today().minus(365.days());

    analytics::prune(cutoff).await?;
    console.info("Pruned analytics older than 365 days.");

    Ok(())
}
