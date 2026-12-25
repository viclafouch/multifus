use serde::Deserialize;
use tauri::AppHandle;

use crate::app::links::open_url;

const WEB_URL: &str = "https://web.telegram.org";

const BOT_FATHER_URL: &str = "https://t.me/botfather";

const FAQ_URL: &str = "https://telegram.org/faq/fr";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum RelayLink {
    Web,
    BotFather,
    Faq,
}

impl RelayLink {
    #[must_use]
    fn url(self) -> &'static str {
        match self {
            Self::Web => WEB_URL,
            Self::BotFather => BOT_FATHER_URL,
            Self::Faq => FAQ_URL,
        }
    }
}

pub fn open(app: &AppHandle, link: RelayLink) {
    open_url(app, link.url());
}
