use std::collections::{BTreeMap, BTreeSet};
use std::sync::OnceLock;

use serde::{Deserialize, Serialize};
use url::Url;

pub const CURRENT_SCHEMA_VERSION: i16 = 1;

const MAX_DOCUMENT_BYTES: usize = 256 * 1024;
const MAX_CARDS: usize = 64;
const MAX_TEXT: usize = 2_000;
const MAX_NAME: usize = 200;
const MAX_URL: usize = 2_048;
const MAX_GALLERY_IMAGES: usize = 24;
const CARD_SIZES: &[&str] = &["1x1", "2x2", "2x4", "4x2", "4x4"];

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, laravel::db::Json)]
pub struct PageDocument {
    pub profile: Profile,
    pub theme: ThemeSettings,
    pub layouts: Layouts,
    pub widgets: BTreeMap<String, Widget>,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Profile {
    pub name: String,
    pub description: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub avatar: Option<ProfileAvatar>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileAvatar {
    pub uri: String,
    pub scale: f64,
    pub offset_x: f64,
    pub offset_y: f64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub aspect_ratio: Option<f64>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ThemeSettings {
    pub theme_id: String,
    pub mode: String,
    #[serde(default)]
    pub tints: BTreeMap<String, String>,
    #[serde(default)]
    pub tint_hues: BTreeMap<String, i32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub wallpaper: Option<String>,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct Layouts {
    pub mobile: Option<Vec<GridCard>>,
    pub desktop: Option<Vec<GridCard>>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct GridCard {
    pub id: String,
    pub size: String,
    pub x: i32,
    pub y: i32,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case", rename_all_fields = "camelCase")]
pub enum Widget {
    Text {
        text: String,
    },
    Link {
        url: String,
        label: String,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        image: Option<WidgetImage>,
    },
    Image {
        uri: String,
        scale: f64,
        offset_x: f64,
        offset_y: f64,
        aspect_ratio: f64,
    },
    Video {
        uri: String,
        #[serde(default, rename = "loop")]
        loop_video: bool,
    },
    Youtube {
        url: String,
    },
    Bandcamp {
        url: String,
        item_id: String,
        item_type: BandcampItemType,
    },
    Spotify {
        url: String,
    },
    Deezer {
        url: String,
    },
    Gallery {
        images: Vec<String>,
    },
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WidgetImage {
    pub uri: String,
    pub scale: f64,
    pub offset_x: f64,
    pub offset_y: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum BandcampItemType {
    Album,
    Track,
}

#[derive(Clone, Debug, Serialize)]
pub struct ThemeBoot {
    pub id: String,
    pub tint: Option<String>,
    pub mode: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct ThemeRegistry {
    themes: Vec<String>,
    tints: Vec<String>,
    default_theme: String,
    default_mode: String,
    default_tints: BTreeMap<String, String>,
    fixed_modes: BTreeMap<String, String>,
}

fn registry() -> &'static ThemeRegistry {
    static REGISTRY: OnceLock<ThemeRegistry> = OnceLock::new();

    REGISTRY.get_or_init(|| {
        serde_json::from_str(include_str!("../../resources/js/themes/registry.json"))
            .expect("the theme registry must be valid JSON")
    })
}

const SEED_MOBILE: [(&str, &str, i32, i32); 9] = [
    ("card-9", "2x4", 0, 0),
    ("card-1", "2x2", 2, 0),
    ("card-12", "1x1", 2, 2),
    ("card-13", "1x1", 3, 2),
    ("card-14", "1x1", 2, 3),
    ("card-15", "1x1", 3, 3),
    ("card-11", "4x2", 0, 4),
    ("card-10", "4x2", 0, 6),
    ("card-16", "4x4", 0, 8),
];

const SEED_DESKTOP: [(&str, &str, i32, i32); 9] = [
    ("card-1", "2x2", 0, 0),
    ("card-9", "2x4", 2, 0),
    ("card-11", "4x2", 4, 0),
    ("card-12", "1x1", 0, 2),
    ("card-13", "1x1", 1, 2),
    ("card-14", "1x1", 0, 3),
    ("card-15", "1x1", 1, 3),
    ("card-10", "4x2", 0, 4),
    ("card-16", "4x4", 4, 2),
];

const SEED_LINKS: [(&str, &str, &str); 4] = [
    ("card-12", "https://www.instagram.com/", ""),
    ("card-13", "https://www.tiktok.com/fr/", ""),
    ("card-14", "https://www.facebook.com/", ""),
    ("card-15", "https://www.linkedin.com/feed/", ""),
];

impl Default for PageDocument {
    fn default() -> Self {
        let registry = registry();
        let mut widgets = BTreeMap::new();

        widgets.insert(
            "card-1".to_owned(),
            Widget::Text {
                text: "Exprimez votre vibe !".to_owned(),
            },
        );
        widgets.insert(
            "card-9".to_owned(),
            Widget::Image {
                uri: "/examples/image.png".to_owned(),
                scale: 1.0,
                offset_x: 0.0,
                offset_y: 0.0,
                aspect_ratio: 0.5,
            },
        );
        widgets.insert(
            "card-11".to_owned(),
            Widget::Video {
                uri: "/examples/video.mp4".to_owned(),
                loop_video: true,
            },
        );
        widgets.insert(
            "card-10".to_owned(),
            Widget::Link {
                url: "https://fr.pinterest.com/".to_owned(),
                label: "Partagez vos réseaux".to_owned(),
                image: None,
            },
        );

        for (id, url, label) in SEED_LINKS {
            widgets.insert(
                id.to_owned(),
                Widget::Link {
                    url: url.to_owned(),
                    label: label.to_owned(),
                    image: None,
                },
            );
        }

        widgets.insert(
            "card-16".to_owned(),
            Widget::Spotify {
                url: "https://open.spotify.com/intl-fr/playlist/37i9dQZF1DWVuV87wUBNwc".to_owned(),
            },
        );

        Self {
            profile: Profile::default(),
            theme: ThemeSettings {
                theme_id: registry.default_theme.clone(),
                mode: registry.default_mode.clone(),
                tints: registry.default_tints.clone(),
                tint_hues: BTreeMap::new(),
                wallpaper: None,
            },
            layouts: Layouts {
                mobile: Some(seed_cards(&SEED_MOBILE)),
                desktop: Some(seed_cards(&SEED_DESKTOP)),
            },
            widgets,
        }
    }
}

impl ThemeSettings {
    pub fn boot(&self) -> ThemeBoot {
        let registry = registry();
        let theme_id = if registry.themes.iter().any(|id| id == &self.theme_id) {
            self.theme_id.clone()
        } else {
            registry.default_theme.clone()
        };
        let mode = registry
            .fixed_modes
            .get(&theme_id)
            .cloned()
            .unwrap_or_else(|| match self.mode.as_str() {
                "light" | "dark" => self.mode.clone(),
                _ => registry.default_mode.clone(),
            });
        let tint = self
            .tints
            .get(&theme_id)
            .filter(|tint| registry.tints.iter().any(|id| id == *tint))
            .cloned()
            .or_else(|| registry.default_tints.get(&theme_id).cloned());

        ThemeBoot {
            id: theme_id,
            tint,
            mode,
        }
    }
}

impl PageDocument {
    pub fn validate(&self) -> Result<(), Vec<String>> {
        let mut errors = Vec::new();

        self.profile.validate(&mut errors);
        self.theme.validate(&mut errors);

        let mobile_ids = self
            .layouts
            .mobile
            .as_ref()
            .map(|cards| validate_cards(cards, "layouts.mobile", &mut errors));
        let desktop_ids = self
            .layouts
            .desktop
            .as_ref()
            .map(|cards| validate_cards(cards, "layouts.desktop", &mut errors));
        let widget_ids = self.widgets.keys().cloned().collect::<BTreeSet<_>>();

        if widget_ids.len() > MAX_CARDS {
            errors.push("widgets: too many widgets".to_owned());
        }

        if let (Some(mobile_ids), Some(desktop_ids)) = (&mobile_ids, &desktop_ids)
            && mobile_ids != desktop_ids
        {
            errors.push("layouts: card ids must match between mobile and desktop".to_owned());
        }

        for ids in [mobile_ids, desktop_ids].into_iter().flatten() {
            if ids != widget_ids {
                errors.push("widgets: every card must have exactly one widget".to_owned());
            }
        }

        for (card_id, widget) in &self.widgets {
            widget.validate(card_id, &mut errors);
        }

        if serde_json::to_vec(self).map_or(true, |bytes| bytes.len() > MAX_DOCUMENT_BYTES) {
            errors.push("document: too large".to_owned());
        }

        if errors.is_empty() { Ok(()) } else { Err(errors) }
    }
}

impl Profile {
    fn validate(&self, errors: &mut Vec<String>) {
        if self.name.chars().count() > MAX_NAME {
            errors.push("profile.name: too long".to_owned());
        }

        if self.description.chars().count() > MAX_TEXT {
            errors.push("profile.description: too long".to_owned());
        }

        if let Some(avatar) = &self.avatar {
            validate_uri(&avatar.uri, false, "profile.avatar.uri", errors);

            if !(1.0..=4.0).contains(&avatar.scale) {
                errors.push("profile.avatar.scale: out of range".to_owned());
            }

            if !(-10.0..=10.0).contains(&avatar.offset_x) || !(-10.0..=10.0).contains(&avatar.offset_y) {
                errors.push("profile.avatar.offset: out of range".to_owned());
            }

            if avatar.aspect_ratio.is_some_and(|ratio| !(0.05..=20.0).contains(&ratio)) {
                errors.push("profile.avatar.aspectRatio: out of range".to_owned());
            }
        }
    }
}

impl ThemeSettings {
    fn validate(&self, errors: &mut Vec<String>) {
        let registry = registry();

        if !registry.themes.iter().any(|id| id == &self.theme_id) {
            errors.push("theme.themeId: unknown theme".to_owned());
        }

        if !matches!(self.mode.as_str(), "light" | "dark") {
            errors.push("theme.mode: must be light or dark".to_owned());
        }

        if self.tints.len() > registry.themes.len() {
            errors.push("theme.tints: too many entries".to_owned());
        }

        for (theme_id, tint_id) in &self.tints {
            if !registry.themes.iter().any(|id| id == theme_id) {
                errors.push(format!("theme.tints.{theme_id}: unknown theme"));
            }

            if !registry.tints.iter().any(|id| id == tint_id) {
                errors.push(format!("theme.tints.{theme_id}: unknown tint"));
            }
        }

        if self.tint_hues.len() > registry.themes.len() {
            errors.push("theme.tintHues: too many entries".to_owned());
        }

        for (theme_id, hue) in &self.tint_hues {
            if !registry.default_tints.contains_key(theme_id) {
                errors.push(format!("theme.tintHues.{theme_id}: unknown theme"));
            }

            if !(0..=359).contains(hue) {
                errors.push(format!("theme.tintHues.{theme_id}: out of range"));
            }

            if self.tints.contains_key(theme_id) {
                errors.push(format!("theme.tintHues.{theme_id}: conflicts with tint"));
            }
        }

        if let Some(wallpaper) = &self.wallpaper {
            validate_uri(wallpaper, false, "theme.wallpaper", errors);
        }
    }
}

impl Widget {
    fn validate(&self, card_id: &str, errors: &mut Vec<String>) {
        let path = |field: &str| format!("widgets.{card_id}.{field}");

        match self {
            Self::Text { text } => {
                if text.chars().count() > MAX_TEXT {
                    errors.push(format!("{}: too long", path("text")));
                }
            }
            Self::Link { url, label, image } => {
                validate_http_url(url, &path("url"), errors);

                if label.chars().count() > MAX_NAME {
                    errors.push(format!("{}: too long", path("label")));
                }

                if let Some(image) = image {
                    validate_uri(&image.uri, false, &path("image.uri"), errors);

                    if !(1.0..=4.0).contains(&image.scale)
                        || !(-10.0..=10.0).contains(&image.offset_x)
                        || !(-10.0..=10.0).contains(&image.offset_y)
                    {
                        errors.push(format!("{}: out of range", path("image")));
                    }
                }
            }
            Self::Image {
                uri,
                scale,
                offset_x,
                offset_y,
                aspect_ratio,
            } => {
                validate_uri(uri, true, &path("uri"), errors);

                if !(1.0..=4.0).contains(scale)
                    || !(-10.0..=10.0).contains(offset_x)
                    || !(-10.0..=10.0).contains(offset_y)
                    || !(0.05..=20.0).contains(aspect_ratio)
                {
                    errors.push(format!("{}: out of range", path("transform")));
                }
            }
            Self::Video { uri, loop_video: _ } => validate_uri(uri, true, &path("uri"), errors),
            Self::Youtube { url } | Self::Spotify { url } | Self::Deezer { url } => {
                validate_http_url(url, &path("url"), errors);
            }
            Self::Bandcamp {
                url,
                item_id,
                item_type: _,
            } => {
                validate_http_url(url, &path("url"), errors);

                if item_id.is_empty() || item_id.chars().count() > 128 {
                    errors.push(format!("{}: invalid item id", path("itemId")));
                }
            }
            Self::Gallery { images } => {
                if images.is_empty() {
                    errors.push(format!("{}: required", path("images")));
                }

                if images.len() > MAX_GALLERY_IMAGES {
                    errors.push(format!("{}: too many images", path("images")));
                }

                for (index, uri) in images.iter().enumerate() {
                    validate_uri(uri, false, &path(&format!("images.{index}")), errors);
                }
            }
        }
    }
}

fn seed_cards(rows: &[(&str, &str, i32, i32)]) -> Vec<GridCard> {
    rows.iter()
        .map(|(id, size, x, y)| GridCard {
            id: (*id).to_owned(),
            size: (*size).to_owned(),
            x: *x,
            y: *y,
        })
        .collect()
}

fn validate_cards(cards: &[GridCard], label: &str, errors: &mut Vec<String>) -> BTreeSet<String> {
    let mut ids = BTreeSet::new();

    if cards.len() > MAX_CARDS {
        errors.push(format!("{label}: too many cards"));
    }

    for card in cards {
        if !is_card_id(&card.id) {
            errors.push(format!("{label}.{}.id: invalid", card.id));
        }

        if !ids.insert(card.id.clone()) {
            errors.push(format!("{label}.{}.id: duplicate", card.id));
        }

        if !CARD_SIZES.contains(&card.size.as_str()) {
            errors.push(format!("{label}.{}.size: invalid", card.id));
        }

        if !(0..=64).contains(&card.x) || !(0..=64).contains(&card.y) {
            errors.push(format!("{label}.{}.position: out of range", card.id));
        }
    }

    ids
}

fn is_card_id(id: &str) -> bool {
    id.strip_prefix("card-")
        .is_some_and(|suffix| !suffix.is_empty() && suffix.chars().all(|c| c.is_ascii_digit()))
}

fn validate_http_url(value: &str, label: &str, errors: &mut Vec<String>) {
    if value.chars().count() > MAX_URL || !is_http_url(value) {
        errors.push(format!("{label}: must be an http(s) URL"));
    }
}

fn is_http_url(value: &str) -> bool {
    Url::parse(value).is_ok_and(|url| matches!(url.scheme(), "http" | "https"))
}

fn validate_uri(value: &str, allow_empty: bool, label: &str, errors: &mut Vec<String>) {
    if value.is_empty() {
        if !allow_empty {
            errors.push(format!("{label}: required"));
        }

        return;
    }

    if value.chars().count() > MAX_URL {
        errors.push(format!("{label}: too long"));
        return;
    }

    if !is_media_uri(value) && !is_http_url(value) && !is_public_path(value) {
        errors.push(format!("{label}: must be a media:, http(s) or /path URI"));
    }
}

fn is_public_path(value: &str) -> bool {
    value
        .strip_prefix('/')
        .is_some_and(|path| !path.is_empty() && !path.contains("..") && !path.contains("//"))
}

fn is_media_uri(value: &str) -> bool {
    let Some(key) = value.strip_prefix("media:") else {
        return false;
    };

    !key.is_empty()
        && !key.starts_with('/')
        && !key.contains("..")
        && key
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '/' | '_' | '-' | '.'))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_default_document_is_valid() {
        assert!(PageDocument::default().validate().is_ok());
    }

    #[test]
    fn unknown_themes_are_rejected() {
        let mut document = PageDocument::default();
        document.theme.theme_id = "unknown".to_owned();

        assert!(document.validate().is_err());
    }

    #[test]
    fn widgets_must_match_cards() {
        let mut document = PageDocument::default();
        document.widgets.remove("card-1");

        assert!(document.validate().is_err());
    }

    #[test]
    fn script_urls_are_rejected() {
        let mut document = PageDocument::default();
        document.widgets.insert(
            "card-1".to_owned(),
            Widget::Youtube {
                url: "javascript:alert(1)".to_owned(),
            },
        );

        assert!(document.validate().is_err());
    }

    #[test]
    fn the_boot_uses_fixed_theme_modes() {
        let mut document = PageDocument::default();
        document.theme.theme_id = "pop-punk".to_owned();
        document.theme.mode = "light".to_owned();

        assert_eq!(document.theme.boot().mode, "dark");
    }

    #[test]
    fn video_widgets_default_loop_to_false() {
        let widget: Widget = serde_json::from_str(r#"{"type":"video","uri":"media:clip.mp4"}"#)
            .expect("the widget deserializes without loop");
        assert_eq!(
            widget,
            Widget::Video {
                uri: "media:clip.mp4".to_owned(),
                loop_video: false,
            }
        );

        let looping = Widget::Video {
            uri: "media:clip.mp4".to_owned(),
            loop_video: true,
        };
        let json = serde_json::to_string(&looping).expect("the widget serializes");
        assert!(json.contains("\"loop\":true"));
        let round_trip: Widget = serde_json::from_str(&json).expect("the widget deserializes");
        assert_eq!(round_trip, looping);
    }

    #[test]
    fn gallery_widgets_accept_valid_image_uris() {
        let mut document = PageDocument::default();
        let widget = Widget::Gallery {
            images: vec![
                "media:photos/one.jpg".to_owned(),
                "https://example.com/two.png".to_owned(),
            ],
        };
        document.widgets.insert("card-1".to_owned(), widget.clone());

        assert!(document.validate().is_ok());

        let json = serde_json::to_string(&widget).expect("the widget serializes");
        assert!(json.contains("\"type\":\"gallery\""));
        let round_trip: Widget = serde_json::from_str(&json).expect("the widget deserializes");
        assert_eq!(round_trip, widget);
    }

    #[test]
    fn gallery_widgets_reject_an_empty_image_list() {
        let mut document = PageDocument::default();
        document
            .widgets
            .insert("card-1".to_owned(), Widget::Gallery { images: Vec::new() });

        assert!(document.validate().is_err());
    }

    #[test]
    fn gallery_widgets_reject_more_than_twenty_four_images() {
        let mut document = PageDocument::default();
        let images = (0..=MAX_GALLERY_IMAGES)
            .map(|index| format!("media:photos/{index}.jpg"))
            .collect();
        document.widgets.insert("card-1".to_owned(), Widget::Gallery { images });

        assert!(document.validate().is_err());
    }

    #[test]
    fn layouts_accept_missing_values() {
        let layouts: Layouts = serde_json::from_str(r#"{"mobile":null}"#).expect("the layouts deserialize");
        assert!(layouts.mobile.is_none());
        assert!(layouts.desktop.is_none());

        let missing: Layouts = serde_json::from_str(r#"{}"#).expect("empty layouts are optional");
        assert!(missing.mobile.is_none());
        assert!(missing.desktop.is_none());
    }

    #[test]
    fn layouts_round_trip_optional_cards() {
        let layouts = Layouts {
            mobile: Some(vec![GridCard {
                id: "card-1".to_owned(),
                size: "2x2".to_owned(),
                x: 0,
                y: 0,
            }]),
            desktop: None,
        };
        let json = serde_json::to_string(&layouts).expect("the layouts serialize");

        assert!(json.contains("\"desktop\":null"));
        let round_trip: Layouts = serde_json::from_str(&json).expect("the layouts deserialize");
        assert_eq!(round_trip, layouts);
    }

    #[test]
    fn missing_layouts_are_validated_when_present() {
        let mut document = PageDocument::default();
        document.layouts.desktop = None;
        assert!(document.validate().is_ok());

        document.layouts.mobile = None;
        assert!(document.validate().is_ok());

        document.layouts.mobile = Some(Vec::new());
        assert!(document.validate().is_err());
    }

    #[test]
    fn gallery_widgets_reject_invalid_image_uris() {
        for uri in ["javascript:alert(1)", "", "media:../secret.jpg"] {
            let mut document = PageDocument::default();
            document.widgets.insert(
                "card-1".to_owned(),
                Widget::Gallery {
                    images: vec![uri.to_owned()],
                },
            );

            assert!(document.validate().is_err(), "{uri} must be rejected");
        }
    }

    #[test]
    fn tint_hues_round_trip_under_the_camel_case_key() {
        let mut document = PageDocument::default();
        document.theme.tints.remove("basic");
        document.theme.tint_hues.insert("basic".to_owned(), 120);
        assert!(document.validate().is_ok());

        let json = serde_json::to_string(&document).expect("the document serializes");
        assert!(json.contains("\"tintHues\":{\"basic\":120}"));

        let round_trip: PageDocument = serde_json::from_str(&json).expect("the document deserializes");
        assert_eq!(round_trip, document);
    }

    #[test]
    fn tint_hues_accept_the_inclusive_bounds() {
        for hue in [0, 359] {
            let mut document = PageDocument::default();
            document.theme.tints.remove("basic");
            document.theme.tint_hues.insert("basic".to_owned(), hue);

            assert!(document.validate().is_ok(), "{hue} must be accepted");
        }
    }

    #[test]
    fn tint_hues_reject_out_of_range_values() {
        for hue in [-1, 360] {
            let mut document = PageDocument::default();
            document.theme.tints.remove("basic");
            document.theme.tint_hues.insert("basic".to_owned(), hue);

            assert!(document.validate().is_err(), "{hue} must be rejected");
        }
    }

    #[test]
    fn tint_hues_reject_unknown_and_fixed_palette_themes() {
        for theme_id in ["unknown", "pop-punk", "hippie"] {
            let mut document = PageDocument::default();
            document.theme.tint_hues.insert(theme_id.to_owned(), 120);

            assert!(document.validate().is_err(), "{theme_id} must be rejected");
        }
    }

    #[test]
    fn tint_hues_reject_a_theme_that_also_has_a_preset_tint() {
        let mut document = PageDocument::default();
        document.theme.tint_hues.insert("basic".to_owned(), 120);

        assert!(document.validate().is_err());
    }

    #[test]
    fn tint_hues_reject_too_many_entries() {
        let mut document = PageDocument::default();
        document.theme.tints.clear();
        for index in 0..=registry().themes.len() {
            document.theme.tint_hues.insert(format!("theme-{index}"), 120);
        }

        let errors = document
            .validate()
            .expect_err("more entries than themes must be rejected");
        assert!(errors.iter().any(|error| error == "theme.tintHues: too many entries"));
    }
}
