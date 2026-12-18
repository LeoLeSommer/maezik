use std::collections::HashMap;

use laravel::http::IntoResponse;
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::time::{Dates, ToSpan, Weekday};
use serde_json::{Value, json};

use crate::config::services::AppSettings;
use crate::models::{LinkClickDay, Page as PageRecord, PageViewDay, User};
use crate::pages::document::Widget;
use crate::pages::slug;

#[laravel::query]
pub struct StatsQuery {
    days: Option<String>,
}

pub async fn show(Params(raw_slug): Params<String>, request: Request) -> laravel::Result<Response> {
    let Some(slug) = slug::normalize(&raw_slug) else {
        return Err(laravel::abort(404));
    };

    if slug != raw_slug {
        return Err(laravel::abort(404));
    }

    let page = PageRecord::first_where(PageRecord::slug.eq(&slug))
        .await?
        .or_abort(404)?;
    let Some(user): Option<User> = request.user().await? else {
        return Ok(error(401, "unauthenticated"));
    };

    if page.owner_id != Some(user.id as i64) {
        return Ok(error(403, "forbidden"));
    }

    let demo = laravel::config()
        .section::<AppSettings>()
        .is_demo_stats_page(&page.slug);

    if !demo && !user.premium().await? {
        return Ok(error(403, "premium_required"));
    }

    let query: StatsQuery = request.query().await?;
    let days: i64 = match query.days.as_deref() {
        None | Some("") => 30,
        Some("7") => 7,
        Some("30") => 30,
        Some("90") => 90,
        Some(_) => return Ok(error(422, "invalid_days")),
    };

    let today = laravel::time::today();
    let start = today.minus((days - 1).days());

    let (total, series, referrers, countries, card_clicks) = if demo {
        demo_stats(&page, days, today)
    } else {
        let views = PageViewDay::query()
            .filter(PageViewDay::page_id.eq(page.id) & PageViewDay::day.ge(start))
            .get()
            .await?;
        let clicks = LinkClickDay::query()
            .filter(LinkClickDay::page_id.eq(page.id) & LinkClickDay::day.ge(start))
            .get()
            .await?;

        let mut total: i64 = 0;
        let mut day_counts: HashMap<Date, i64> = HashMap::new();
        let mut referrers: HashMap<String, i64> = HashMap::new();
        let mut countries: HashMap<String, i64> = HashMap::new();

        for view in views {
            let count = i64::from(view.count);
            total += count;
            *day_counts.entry(view.day).or_default() += count;
            *referrers.entry(view.referrer_host).or_default() += count;

            if !view.country.is_empty() {
                *countries.entry(view.country).or_default() += count;
            }
        }

        let series: Vec<Value> = (0..days)
            .map(|offset| {
                let day = start.plus(offset.days());
                let count = day_counts.get(&day).copied().unwrap_or(0);

                json!({ "day": day.format("%Y-%m-%d"), "count": count })
            })
            .collect();

        let mut card_clicks: HashMap<String, i64> = HashMap::new();
        for click in clicks {
            *card_clicks.entry(click.card_id).or_default() += i64::from(click.count);
        }

        (total, series, referrers, countries, card_clicks)
    };

    Ok(Json(json!({
        "days": days,
        "views": { "total": total, "series": series },
        "referrers": top_five(referrers)
            .into_iter()
            .map(|(host, count)| json!({ "host": host, "count": count }))
            .collect::<Vec<_>>(),
        "countries": top_five(countries)
            .into_iter()
            .map(|(code, count)| json!({ "code": code, "count": count }))
            .collect::<Vec<_>>(),
        "clicks": top_five(card_clicks)
            .into_iter()
            .map(|(card, count)| json!({ "card": card, "count": count }))
            .collect::<Vec<_>>(),
    }))
    .into_response())
}

type DemoStats = (
    i64,
    Vec<Value>,
    HashMap<String, i64>,
    HashMap<String, i64>,
    HashMap<String, i64>,
);

const DEMO_REFERRER_HOSTS: &[&str] = &["", "instagram.com", "tiktok.com", "google.com", "youtube.com"];
const DEMO_COUNTRIES: &[&str] = &["FR", "US", "DE", "GB", "BE"];

fn demo_stats(page: &PageRecord, days: i64, today: Date) -> DemoStats {
    let start = today.minus((days - 1).days());
    let seed = today.format("%Y-%m-%d");

    let mut total: i64 = 0;
    let series: Vec<Value> = (0..days)
        .map(|offset| {
            let day = start.plus(offset.days());
            let count = demo_day_count(day);
            total += count;

            json!({ "day": day.format("%Y-%m-%d"), "count": count })
        })
        .collect();

    let referrers = demo_counts(&format!("{seed}:referrers"), total, DEMO_REFERRER_HOSTS);

    let countries = demo_counts(&format!("{seed}:countries"), total, DEMO_COUNTRIES);

    let link_cards: Vec<&str> = page
        .content
        .widgets
        .iter()
        .filter(|(_, widget)| matches!(widget, Widget::Link { .. }))
        .map(|(card_id, _)| card_id.as_str())
        .take(5)
        .collect();
    let card_clicks = demo_counts(&format!("{seed}:clicks"), total, &link_cards);

    (total, series, referrers, countries, card_clicks)
}

fn demo_day_count(day: Date) -> i64 {
    let mut count = 10 + (demo_hash(&day.format("%Y-%m-%d")) % 71) as i64;

    if matches!(day.weekday(), Weekday::Saturday | Weekday::Sunday) {
        count += 15;
    }

    count.clamp(1, 200)
}

fn demo_counts(seed: &str, total: i64, keys: &[&str]) -> HashMap<String, i64> {
    let weights: Vec<u64> = keys
        .iter()
        .map(|key| demo_hash(&format!("{seed}:{key}")) % 16 + 5)
        .collect();
    let weight_sum: u64 = weights.iter().sum();

    if weight_sum == 0 {
        return HashMap::new();
    }

    keys.iter()
        .zip(weights)
        .map(|(key, weight)| {
            let count = (i128::from(total) * i128::from(weight) / i128::from(weight_sum)) as i64;

            ((*key).to_owned(), count)
        })
        .collect()
}

fn demo_hash(input: &str) -> u64 {
    const OFFSET_BASIS: u64 = 0xcbf2_9ce4_8422_2325;
    const PRIME: u64 = 0x0000_0100_0000_01b3;

    input
        .bytes()
        .fold(OFFSET_BASIS, |hash, byte| (hash ^ u64::from(byte)).wrapping_mul(PRIME))
}

fn top_five(counts: HashMap<String, i64>) -> Vec<(String, i64)> {
    let mut entries: Vec<(String, i64)> = counts.into_iter().collect();
    entries.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    entries.truncate(5);

    entries
}

fn error(status: u16, code: &str) -> Response {
    Json(json!({ "error": code })).with_status(status)
}
