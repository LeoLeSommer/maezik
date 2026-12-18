mod geoip;

use laravel::db::{self, col, excluded, values};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::civil::Date;
use url::Url;

use crate::config::services::Analytics;

pub async fn record_page_view(page_id: Uuid, day: Date, referrer_host: &str, country: &str) -> laravel::Result<()> {
    db::table("page_view_days")
        .upsert(
            values! {
                page_id: page_id,
                day: day,
                referrer_host: referrer_host,
                country: country,
                count: 1,
            },
            ["page_id", "day", "referrer_host", "country"],
            values! { count: col("page_view_days.count") + excluded("count") },
        )
        .await?;

    Ok(())
}

pub async fn record_link_click(page_id: Uuid, card_id: &str, day: Date) -> laravel::Result<()> {
    db::table("link_click_days")
        .upsert(
            values! {
                page_id: page_id,
                card_id: card_id,
                day: day,
                count: 1,
            },
            ["page_id", "card_id", "day"],
            values! { count: col("link_click_days.count") + excluded("count") },
        )
        .await?;

    Ok(())
}

pub async fn prune(cutoff: Date) -> laravel::Result<()> {
    db::table("page_view_days")
        .filter(col("day").lt(cutoff))
        .delete()
        .await?;
    db::table("link_click_days")
        .filter(col("day").lt(cutoff))
        .delete()
        .await?;

    Ok(())
}

pub fn referrer_host(request: &Request) -> String {
    let Some(header) = request.header("referer") else {
        return String::new();
    };
    let Ok(url) = Url::parse(header) else {
        return String::new();
    };
    let Some(host) = url.host_str() else {
        return String::new();
    };
    let host = normalize_host(host);

    if host.is_empty() || host == normalize_host(&request.host()) || app_host().is_some_and(|own| own == host) {
        return String::new();
    }

    host
}

pub fn client_country(request: &Request) -> String {
    let analytics = laravel::config().section::<Analytics>().clone();

    geoip::country(request.ip(), &analytics.geoip_db_path)
}

fn normalize_host(host: &str) -> String {
    let lower = host.trim().to_ascii_lowercase();

    lower.strip_prefix("www.").unwrap_or(&lower).to_owned()
}

fn app_host() -> Option<String> {
    let config = laravel::config();
    let url = Url::parse(&config.app.url).ok()?;

    url.host_str().map(normalize_host)
}
