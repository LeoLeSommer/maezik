use std::collections::HashMap;

use laravel::http::IntoResponse;
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::time::{Dates, ToSpan};
use serde_json::{Value, json};

use crate::models::{LinkClickDay, Page as PageRecord, PageViewDay, User};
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

    if !user.premium().await? {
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

fn top_five(counts: HashMap<String, i64>) -> Vec<(String, i64)> {
    let mut entries: Vec<(String, i64)> = counts.into_iter().collect();
    entries.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    entries.truncate(5);

    entries
}

fn error(status: u16, code: &str) -> Response {
    Json(json!({ "error": code })).with_status(status)
}
