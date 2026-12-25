use serde::Deserialize;
use serde::Serialize;

use super::shortcut::Shortcut;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Gender {
    Male,
    Female,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Class {
    Feca,
    Osamodas,
    Enutrof,
    Sram,
    Xelor,
    Ecaflip,
    Eniripsa,
    Iop,
    Cra,
    Sadida,
    Sacrieur,
    Pandawa,
}

impl Class {
    pub const ALL: [Self; 12] = [
        Self::Feca,
        Self::Osamodas,
        Self::Enutrof,
        Self::Sram,
        Self::Xelor,
        Self::Ecaflip,
        Self::Eniripsa,
        Self::Iop,
        Self::Cra,
        Self::Sadida,
        Self::Sacrieur,
        Self::Pandawa,
    ];
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Color {
    Red,
    Orange,
    Earth,
    Yellow,
    Green,
    Pine,
    Turquoise,
    Sky,
    Blue,
    Lavender,
    Violet,
    Pink,
}

impl Color {
    pub const ALL: [Self; 12] = [
        Self::Red,
        Self::Orange,
        Self::Earth,
        Self::Yellow,
        Self::Green,
        Self::Pine,
        Self::Turquoise,
        Self::Sky,
        Self::Blue,
        Self::Lavender,
        Self::Violet,
        Self::Pink,
    ];

    #[must_use]
    pub fn rgb(self) -> [u8; 3] {
        match self {
            Self::Red => [228, 35, 102],
            Self::Orange => [251, 94, 0],
            Self::Earth => [170, 82, 34],
            Self::Yellow => [231, 232, 0],
            Self::Green => [12, 163, 0],
            Self::Pine => [0, 124, 90],
            Self::Turquoise => [0, 166, 176],
            Self::Sky => [33, 209, 255],
            Self::Blue => [17, 99, 255],
            Self::Lavender => [177, 126, 255],
            Self::Violet => [193, 0, 226],
            Self::Pink => [255, 108, 202],
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct Portrait {
    pub class: Class,
    pub gender: Gender,
}

fn relayed_by_default() -> bool {
    true
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Character {
    pub nickname: String,
    pub gender: Option<Gender>,
    #[serde(default)]
    pub class: Option<Class>,
    #[serde(default)]
    pub color: Option<Color>,
    #[serde(default)]
    pub main: bool,
    #[serde(default)]
    pub shortcut: Option<Shortcut>,
    #[serde(default = "relayed_by_default")]
    pub relayed: bool,
    #[serde(skip)]
    pub excluded: bool,
    #[serde(skip)]
    pub online: bool,
}

impl Character {
    #[must_use]
    pub fn new(nickname: impl Into<String>) -> Self {
        Self {
            nickname: nickname.into(),
            gender: None,
            class: None,
            color: None,
            main: false,
            shortcut: None,
            relayed: true,
            excluded: false,
            online: true,
        }
    }

    #[must_use]
    pub fn with_gender(mut self, gender: Gender) -> Self {
        self.gender = Some(gender);
        self
    }

    #[must_use]
    pub fn with_class(mut self, class: Class) -> Self {
        self.class = Some(class);
        self
    }

    #[must_use]
    pub fn with_color(mut self, color: Color) -> Self {
        self.color = Some(color);
        self
    }

    #[must_use]
    pub fn not_relayed(mut self) -> Self {
        self.relayed = false;
        self
    }

    #[must_use]
    pub fn excluded(mut self) -> Self {
        self.excluded = true;
        self
    }

    #[must_use]
    pub fn main(mut self) -> Self {
        self.main = true;
        self
    }

    #[must_use]
    pub fn offline(mut self) -> Self {
        self.online = false;
        self
    }

    #[must_use]
    pub fn portrait(&self) -> Option<Portrait> {
        Some(Portrait {
            class: self.class?,
            gender: self.gender?,
        })
    }

    #[must_use]
    pub fn is_in_cycle(&self) -> bool {
        self.online && !self.excluded
    }

    #[must_use]
    pub fn is_excludable(&self) -> bool {
        self.online
    }

    #[must_use]
    pub fn is_excluded(&self) -> bool {
        self.excluded
    }

    #[must_use]
    pub fn is_main(&self) -> bool {
        self.main
    }

    #[must_use]
    pub fn is_relayed_online(&self) -> bool {
        self.relayed && self.online
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_colour_travels_to_the_file_in_lowercase_and_comes_back() {
        let character = Character::new("Alpha").with_color(Color::Turquoise);

        let json = serde_json::to_string(&character).expect("a character serialises");

        assert!(json.contains(r#""color":"turquoise""#), "{json}");
        assert_eq!(
            serde_json::from_str::<Character>(&json)
                .expect("a character reads back")
                .color,
            Some(Color::Turquoise)
        );
    }

    #[test]
    fn the_twelve_colours_go_round_the_circle_and_none_repeats() {
        let mut seen = Vec::new();

        for color in Color::ALL {
            assert!(!seen.contains(&color.rgb()), "{color:?} repeats a colour");
            seen.push(color.rgb());
        }
    }

    #[test]
    fn the_keys_of_a_character_travel_to_the_file_and_come_back() {
        let character = Character {
            shortcut: Shortcut::new("F1"),
            ..Character::new("Alpha")
        };

        let json = serde_json::to_string(&character).expect("a character serialises");

        assert!(json.contains(r#""shortcut":"F1""#), "{json}");
        assert_eq!(
            serde_json::from_str::<Character>(&json)
                .expect("a character reads back")
                .shortcut,
            Shortcut::new("F1")
        );
    }
}
