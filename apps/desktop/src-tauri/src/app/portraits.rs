use crate::domain::Class;
use crate::domain::Gender;
use crate::domain::Portrait;

#[must_use]
pub fn icon_of(portrait: Portrait) -> &'static [u8] {
    match (portrait.class, portrait.gender) {
        (Class::Feca, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/feca_m.ico").as_slice()
        }
        (Class::Feca, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/feca_f.ico").as_slice()
        }
        (Class::Osamodas, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/osamodas_m.ico").as_slice()
        }
        (Class::Osamodas, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/osamodas_f.ico").as_slice()
        }
        (Class::Enutrof, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/enutrof_m.ico").as_slice()
        }
        (Class::Enutrof, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/enutrof_f.ico").as_slice()
        }
        (Class::Sram, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/sram_m.ico").as_slice()
        }
        (Class::Sram, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/sram_f.ico").as_slice()
        }
        (Class::Xelor, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/xelor_m.ico").as_slice()
        }
        (Class::Xelor, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/xelor_f.ico").as_slice()
        }
        (Class::Ecaflip, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/ecaflip_m.ico").as_slice()
        }
        (Class::Ecaflip, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/ecaflip_f.ico").as_slice()
        }
        (Class::Eniripsa, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/eniripsa_m.ico").as_slice()
        }
        (Class::Eniripsa, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/eniripsa_f.ico").as_slice()
        }
        (Class::Iop, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/iop_m.ico").as_slice()
        }
        (Class::Iop, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/iop_f.ico").as_slice()
        }
        (Class::Cra, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/cra_m.ico").as_slice()
        }
        (Class::Cra, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/cra_f.ico").as_slice()
        }
        (Class::Sadida, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/sadida_m.ico").as_slice()
        }
        (Class::Sadida, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/sadida_f.ico").as_slice()
        }
        (Class::Sacrieur, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/sacrieur_m.ico").as_slice()
        }
        (Class::Sacrieur, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/sacrieur_f.ico").as_slice()
        }
        (Class::Pandawa, Gender::Male) => {
            include_bytes!("../../../../../packages/ankama/icons/pandawa_m.ico").as_slice()
        }
        (Class::Pandawa, Gender::Female) => {
            include_bytes!("../../../../../packages/ankama/icons/pandawa_f.ico").as_slice()
        }
    }
}
