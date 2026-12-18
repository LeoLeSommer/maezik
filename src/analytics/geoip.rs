use std::collections::HashMap;
use std::net::IpAddr;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};

use maxminddb::{Reader, path};

type ReaderCache = Mutex<HashMap<PathBuf, Arc<Reader<Vec<u8>>>>>;

fn cache() -> &'static ReaderCache {
    static CACHE: OnceLock<ReaderCache> = OnceLock::new();

    CACHE.get_or_init(|| Mutex::new(HashMap::new()))
}

pub fn country(ip: IpAddr, db_path: &str) -> String {
    let db_path = db_path.trim();

    if db_path.is_empty() || !is_public(ip) {
        return String::new();
    }

    let db_file = Path::new(db_path);

    if !db_file.is_file() {
        return String::new();
    }

    let Some(reader) = open(db_file) else {
        return String::new();
    };
    let Ok(result) = reader.lookup(ip) else {
        tracing::warn!(%ip, "failed to look up GeoIP country");

        return String::new();
    };

    match result.decode_path::<&str>(&path!["country", "iso_code"]) {
        Ok(Some(code)) => code.to_ascii_uppercase(),
        Ok(None) => String::new(),
        Err(error) => {
            tracing::warn!(%ip, %error, "failed to decode GeoIP country");

            String::new()
        }
    }
}

fn open(path: &Path) -> Option<Arc<Reader<Vec<u8>>>> {
    let key = path.to_path_buf();

    if let Ok(entries) = cache().lock()
        && let Some(reader) = entries.get(&key)
    {
        return Some(Arc::clone(reader));
    }

    let reader = match Reader::open_readfile(path) {
        Ok(reader) => Arc::new(reader),
        Err(error) => {
            tracing::warn!(path = %path.display(), %error, "failed to open GeoIP database");

            return None;
        }
    };

    if let Ok(mut entries) = cache().lock() {
        entries.insert(key, Arc::clone(&reader));
    }

    Some(reader)
}

fn is_public(ip: IpAddr) -> bool {
    match ip {
        IpAddr::V4(ip) => {
            !(ip.is_private()
                || ip.is_loopback()
                || ip.is_link_local()
                || ip.is_unspecified()
                || ip.is_broadcast()
                || ip.is_documentation()
                || ip.is_multicast())
        }
        IpAddr::V6(ip) => {
            let segments = ip.segments();

            !(ip.is_loopback()
                || ip.is_unspecified()
                || ip.is_multicast()
                || (segments[0] & 0xfe00) == 0xfc00
                || (segments[0] & 0xffc0) == 0xfe80)
        }
    }
}
