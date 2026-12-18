use app::models::{LinkClickDay, Page, PageViewDay, Subscription, User};
use app::pages::document::{PageDocument, Widget};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::civil::Date;
use laravel::time::{Dates, Timestamp, ToSpan};
use serde_json::json;

fn days_ago(days: i64) -> Date {
    laravel::time::today().minus(days.days())
}

fn period_end(offset_seconds: i64) -> Timestamp {
    Timestamp::from_second(laravel::now().timestamp().as_second() + offset_seconds).expect("a valid timestamp")
}

async fn premium_owner() -> laravel::Result<User> {
    let user = User::factory().create().await?;
    create!(Subscription {
        user_id: user.id as i64,
        stripe_customer_id: None::<String>,
        stripe_subscription_id: None::<String>,
        status: "active",
        interval: "monthly",
        price_id: None::<String>,
        current_period_end: Some(period_end(86_400)),
        cancel_at_period_end: false,
    })
    .await?;

    Ok(user)
}

async fn seed_page(slug: &str, owner_id: Option<i64>) -> laravel::Result<Page> {
    create!(Page {
        slug,
        content: PageDocument::default(),
        owner_id,
    })
    .await
}

async fn seed_view(page: &Page, day: Date, referrer_host: &str, country: &str, count: i32) -> laravel::Result<()> {
    create!(PageViewDay {
        page_id: page.id,
        day,
        referrer_host,
        country,
        count,
    })
    .await?;

    Ok(())
}

async fn seed_click(page: &Page, card_id: &str, day: Date, count: i32) -> laravel::Result<()> {
    create!(LinkClickDay {
        page_id: page.id,
        card_id,
        day,
        count,
    })
    .await?;

    Ok(())
}

#[laravel::test]
async fn premium_owners_get_the_aggregated_stats_shape(app: Application) -> laravel::Result<()> {
    let owner = premium_owner().await?;
    let page = seed_page("hello", Some(owner.id as i64)).await?;
    let today = days_ago(0);

    seed_view(&page, today, "b.com", "FR", 2).await?;
    seed_view(&page, today, "a.com", "DE", 2).await?;
    seed_view(&page, today, "", "", 3).await?;
    seed_view(&page, days_ago(1), "c.com", "FR", 1).await?;
    seed_view(&page, days_ago(2), "d.com", "US", 1).await?;
    seed_view(&page, days_ago(3), "e.com", "GB", 1).await?;
    seed_view(&page, days_ago(4), "f.com", "IT", 1).await?;
    seed_view(&page, days_ago(5), "g.com", "ES", 1).await?;
    seed_view(&page, days_ago(7), "old.com", "FR", 100).await?;

    seed_click(&page, "card-a", today, 5).await?;
    seed_click(&page, "card-c", today, 5).await?;
    seed_click(&page, "card-b", days_ago(1), 4).await?;
    seed_click(&page, "card-d", days_ago(2), 2).await?;
    seed_click(&page, "card-e", days_ago(3), 2).await?;
    seed_click(&page, "card-f", days_ago(4), 1).await?;
    seed_click(&page, "card-old", days_ago(10), 50).await?;

    let counts = [0, 1, 1, 1, 1, 1, 7];
    let series: Vec<_> = (0..7i64)
        .map(|offset| {
            let day = today.minus((6 - offset).days());

            json!({ "day": day.format("%Y-%m-%d"), "count": counts[offset as usize] })
        })
        .collect();

    app.get("/hello/stats?days=7")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json(json!({
            "days": 7,
            "views": { "total": 12, "series": series },
            "referrers": [
                { "host": "", "count": 3 },
                { "host": "a.com", "count": 2 },
                { "host": "b.com", "count": 2 },
                { "host": "c.com", "count": 1 },
                { "host": "d.com", "count": 1 },
            ],
            "countries": [
                { "code": "FR", "count": 3 },
                { "code": "DE", "count": 2 },
                { "code": "ES", "count": 1 },
                { "code": "GB", "count": 1 },
                { "code": "IT", "count": 1 },
            ],
            "clicks": [
                { "card": "card-a", "count": 5 },
                { "card": "card-c", "count": 5 },
                { "card": "card-b", "count": 4 },
                { "card": "card-d", "count": 2 },
                { "card": "card-e", "count": 2 },
            ],
        }))
        .assert_json_count_at("views.series", 7)
        .assert_json_count_at("referrers", 5)
        .assert_json_count_at("countries", 5)
        .assert_json_count_at("clicks", 5);

    Ok(())
}

#[laravel::test]
async fn stats_series_is_zero_filled_for_an_empty_page(app: Application) -> laravel::Result<()> {
    let owner = premium_owner().await?;
    seed_page("quiet", Some(owner.id as i64)).await?;

    app.get("/quiet/stats?days=7")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("days", 7)
        .assert_json_path("views.total", 0)
        .assert_json_count_at("views.series", 7)
        .assert_json_path("views.series.0.day", days_ago(6).format("%Y-%m-%d"))
        .assert_json_path("views.series.0.count", 0)
        .assert_json_path("views.series.6.day", days_ago(0).format("%Y-%m-%d"))
        .assert_json_path("views.series.6.count", 0)
        .assert_json_count_at("referrers", 0)
        .assert_json_count_at("countries", 0)
        .assert_json_count_at("clicks", 0);

    Ok(())
}

#[laravel::test]
async fn stats_windows_respect_the_requested_days(app: Application) -> laravel::Result<()> {
    let owner = premium_owner().await?;
    let page = seed_page("hello", Some(owner.id as i64)).await?;

    seed_view(&page, days_ago(6), "", "", 1).await?;
    seed_view(&page, days_ago(29), "", "", 10).await?;
    seed_view(&page, days_ago(30), "", "", 100).await?;
    seed_view(&page, days_ago(89), "", "", 1000).await?;
    seed_view(&page, days_ago(90), "", "", 10000).await?;

    app.get("/hello/stats?days=7")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("days", 7)
        .assert_json_path("views.total", 1)
        .assert_json_count_at("views.series", 7)
        .assert_json_path("views.series.0.day", days_ago(6).format("%Y-%m-%d"))
        .assert_json_path("views.series.6.day", days_ago(0).format("%Y-%m-%d"));

    app.get("/hello/stats?days=30")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("days", 30)
        .assert_json_path("views.total", 11)
        .assert_json_count_at("views.series", 30)
        .assert_json_path("views.series.0.day", days_ago(29).format("%Y-%m-%d"));

    app.get("/hello/stats")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("days", 30)
        .assert_json_path("views.total", 11)
        .assert_json_count_at("views.series", 30);

    app.get("/hello/stats?days=90")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_json_path("days", 90)
        .assert_json_path("views.total", 1111)
        .assert_json_count_at("views.series", 90)
        .assert_json_path("views.series.0.day", days_ago(89).format("%Y-%m-%d"));

    Ok(())
}

#[laravel::test]
async fn stats_refuse_guests_non_owners_and_free_owners(app: Application) -> laravel::Result<()> {
    let owner = premium_owner().await?;
    let stranger = premium_owner().await?;
    let free_owner = User::factory().create().await?;
    seed_page("hello", Some(owner.id as i64)).await?;
    seed_page("free", Some(free_owner.id as i64)).await?;

    app.get("/hello/stats")
        .await
        .assert_unauthorized()
        .assert_json(json!({ "error": "unauthenticated" }));

    app.get("/free/stats")
        .acting_as(&free_owner)
        .await
        .assert_forbidden()
        .assert_json(json!({ "error": "premium_required" }));

    app.get("/free/stats")
        .acting_as(&stranger)
        .await
        .assert_forbidden()
        .assert_json(json!({ "error": "forbidden" }));

    app.get("/hello/stats")
        .acting_as(&free_owner)
        .await
        .assert_forbidden()
        .assert_json(json!({ "error": "forbidden" }));

    app.get("/missing/stats").acting_as(&owner).await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn stats_reject_unsupported_day_ranges(app: Application) -> laravel::Result<()> {
    let owner = premium_owner().await?;
    seed_page("hello", Some(owner.id as i64)).await?;

    app.get("/hello/stats?days=14")
        .acting_as(&owner)
        .await
        .assert_unprocessable()
        .assert_json(json!({ "error": "invalid_days" }));

    app.get("/hello/stats?days=abc")
        .acting_as(&owner)
        .await
        .assert_unprocessable()
        .assert_json(json!({ "error": "invalid_days" }));

    Ok(())
}

fn demo_stats_app() -> Application {
    app::testing::configure()
        .with_env("DEMO_STATS_SLUGS", " default , ")
        .create()
}

fn link_document(card_ids: &[&str]) -> PageDocument {
    let mut document = PageDocument::default();

    for card_id in card_ids {
        document.widgets.insert(
            (*card_id).to_owned(),
            Widget::Link {
                url: "https://example.com".to_owned(),
                label: "Link".to_owned(),
                image: None,
            },
        );
    }

    document
}

#[laravel::test(app = demo_stats_app)]
async fn demo_stats_serve_the_synthetic_shape_to_a_free_owner(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let document = link_document(&["card-a", "card-b", "card-c"]);
    let link_ids: Vec<String> = document
        .widgets
        .iter()
        .filter(|(_, widget)| matches!(widget, Widget::Link { .. }))
        .map(|(card_id, _)| card_id.clone())
        .collect();
    let page = create!(Page {
        slug: "default",
        content: document,
        owner_id: Some(owner.id as i64),
    })
    .await?;
    seed_view(&page, days_ago(0), "real.com", "FR", 5_000).await?;

    let response = app.get("/default/stats?days=7").acting_as(&owner).await;
    response.assert_ok();
    let body = response.json();

    assert_eq!(body["days"], json!(7));
    let series = body["views"]["series"]
        .as_array()
        .expect("the response includes a series");
    assert_eq!(series.len(), 7);
    assert_eq!(series[0]["day"], json!(days_ago(6).format("%Y-%m-%d")));
    assert_eq!(series[6]["day"], json!(days_ago(0).format("%Y-%m-%d")));

    let total = body["views"]["total"].as_i64().expect("the response includes a total");
    let sum: i64 = series
        .iter()
        .map(|point| point["count"].as_i64().expect("every series point has a count"))
        .sum();
    assert_eq!(total, sum);
    assert!(total > 0 && total < 5_000);

    for list in ["referrers", "countries", "clicks"] {
        let rows = body[list].as_array().expect("the response includes the top list");
        assert!(!rows.is_empty());
        assert!(rows.len() <= 5);

        let counts: Vec<i64> = rows
            .iter()
            .map(|row| row["count"].as_i64().expect("every row has a count"))
            .collect();
        assert!(counts.windows(2).all(|pair| pair[0] >= pair[1]));
        assert!(counts.iter().all(|count| *count <= total));
    }

    let cards: Vec<&str> = body["clicks"]
        .as_array()
        .expect("the response includes clicks")
        .iter()
        .filter_map(|row| row["card"].as_str())
        .collect();
    assert_eq!(cards.len(), 5);
    assert!(cards.iter().all(|card| link_ids.iter().any(|id| id == card)));

    app.assert_database_count("page_view_days", 1).await;

    Ok(())
}

#[laravel::test(app = demo_stats_app)]
async fn demo_stats_are_deterministic_and_coherent_across_windows(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    seed_page("default", Some(owner.id as i64)).await?;

    let first = app.get("/default/stats?days=7").acting_as(&owner).await;
    first.assert_ok();
    let second = app.get("/default/stats?days=7").acting_as(&owner).await;
    second.assert_ok();
    assert_eq!(first.json(), second.json());

    let thirty = app.get("/default/stats?days=30").acting_as(&owner).await;
    thirty.assert_ok();
    let ninety = app.get("/default/stats?days=90").acting_as(&owner).await;
    ninety.assert_ok();

    let series_7 = first.json()["views"]["series"].as_array().expect("series").clone();
    let series_30 = thirty.json()["views"]["series"].as_array().expect("series").clone();
    let series_90 = ninety.json()["views"]["series"].as_array().expect("series").clone();
    assert_eq!(series_30.len(), 30);
    assert_eq!(series_90.len(), 90);
    assert_eq!(series_7.as_slice(), &series_30[23..]);
    assert_eq!(series_30.as_slice(), &series_90[60..]);

    Ok(())
}

#[laravel::test(app = demo_stats_app)]
async fn demo_stats_unlock_only_the_listed_slug(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let neighbor = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    seed_page("default", Some(owner.id as i64)).await?;
    seed_page("other", Some(neighbor.id as i64)).await?;

    app.get("/default/stats").acting_as(&owner).await.assert_ok();

    app.get("/other/stats")
        .acting_as(&neighbor)
        .await
        .assert_forbidden()
        .assert_json(json!({ "error": "premium_required" }));

    app.get("/default/stats")
        .acting_as(&stranger)
        .await
        .assert_forbidden()
        .assert_json(json!({ "error": "forbidden" }));

    Ok(())
}

#[laravel::test]
async fn stats_without_the_demo_env_stay_gated(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    seed_page("default", Some(owner.id as i64)).await?;

    app.get("/default/stats?days=7")
        .acting_as(&owner)
        .await
        .assert_forbidden()
        .assert_json(json!({ "error": "premium_required" }));

    Ok(())
}
