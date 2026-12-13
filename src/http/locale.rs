use laravel::prelude::*;

pub fn from_request(request: &Request) -> &'static str {
    let header = request.header("accept-language").unwrap_or("en");

    for language in header.split(',') {
        let code = language
            .split(';')
            .next()
            .unwrap_or_default()
            .trim()
            .to_ascii_lowercase();

        if code.starts_with("fr") {
            return "fr";
        }

        if code.starts_with("en") {
            return "en";
        }
    }

    "en"
}
