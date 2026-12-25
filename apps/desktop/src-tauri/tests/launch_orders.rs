mod common;

use common::client;
use common::in_cycle;
use common::nicknames;
use common::opened;
use common::paint_everything;
use common::reopened;

use multifus_lib::app::journal::Launch;
use multifus_lib::app::journal::Surface;
use multifus_lib::domain::Class;
use multifus_lib::domain::Gender;
use multifus_lib::platform::WindowId;

#[test]
fn dofus_was_already_running_when_multifus_opened() {
    let (_directory, mut state) = opened(Launch::ByHand);

    let first_scan =
        state.apply_windows(&[client(1, "Alpha"), client(2, "Bravo"), client(3, "Charlie")]);

    assert!(first_scan.changed);
    assert_eq!(in_cycle(&state), ["Alpha", "Bravo", "Charlie"]);
    assert!(state.is_granted(), "a scan that answers proves the right");

    let same_scan =
        state.apply_windows(&[client(1, "Alpha"), client(2, "Bravo"), client(3, "Charlie")]);

    assert!(!same_scan.changed, "the next scan finds nothing new to say");
}

#[test]
fn the_clients_open_one_after_the_other() {
    let (_directory, mut state) = opened(Launch::ByHand);

    assert!(state.apply_windows(&[]).changed, "the right is learnt once");
    assert!(nicknames(&state).is_empty());

    assert!(state.apply_windows(&[client(1, "Alpha")]).changed);
    assert!(
        state
            .apply_windows(&[client(1, "Alpha"), client(2, "Bravo")])
            .changed
    );

    assert_eq!(
        nicknames(&state),
        ["Alpha", "Bravo"],
        "the roster keeps the order they opened in"
    );
}

#[test]
fn a_character_who_comes_back_on_a_new_client_keeps_one_line_in_the_roster() {
    let (_directory, mut state) = opened(Launch::ByHand);

    state.apply_windows(&[client(1, "Alpha")]);
    state.set_class("Alpha", Some(Class::Sram));
    state.set_gender("Alpha", Some(Gender::Male));
    paint_everything(&mut state);

    assert!(state.wore_portrait("Alpha"));

    state.apply_windows(&[]);
    state.forget_closed_windows();
    state.apply_windows(&[client(9, "Alpha")]);

    assert_eq!(nicknames(&state), ["Alpha"], "one Alpha, one line");
    assert_eq!(state.window_of("Alpha"), Some(WindowId::from_raw(9)));
    assert_eq!(
        state.portraits_to_give_back(),
        vec![("Alpha".to_owned(), WindowId::from_raw(9))],
        "what is owed follows Alpha to his new client"
    );

    let wanted = state.looks_to_paint();

    assert_eq!(
        wanted
            .iter()
            .map(|painting| painting.window)
            .collect::<Vec<_>>(),
        [WindowId::from_raw(9)],
        "the new client wants the head the old one carried"
    );
    assert!(wanted[0].look.portrait.is_some());
}

#[test]
fn the_game_logs_a_character_out_by_itself() {
    let (_directory, mut state) = opened(Launch::ByHand);

    state.apply_windows(&[client(1, "Alpha"), client(2, "Bravo")]);
    state.set_class("Bravo", Some(Class::Eniripsa));
    state.set_gender("Bravo", Some(Gender::Female));

    let alone = state.apply_windows(&[client(1, "Alpha")]);

    assert!(alone.changed);
    assert_eq!(in_cycle(&state), ["Alpha"]);
    assert_eq!(nicknames(&state), ["Alpha", "Bravo"], "Bravo stays known");

    let bravo = state
        .snapshot()
        .characters
        .into_iter()
        .find(|character| character.nickname == "Bravo")
        .expect("Bravo is still in the roster");

    assert_eq!(bravo.class, Some(Class::Eniripsa));
    assert_eq!(bravo.gender, Some(Gender::Female));
    assert!(!bravo.online);
    assert!(!bravo.excluded, "the game logging him out is not a choice");

    state.apply_windows(&[client(1, "Alpha"), client(2, "Bravo")]);

    assert_eq!(in_cycle(&state), ["Alpha", "Bravo"]);
}

#[test]
fn the_authorization_is_taken_away_in_the_middle_of_an_evening() {
    let (_directory, mut state) = opened(Launch::ByHand);

    state.apply_windows(&[client(1, "Alpha"), client(2, "Bravo")]);
    state.set_paired(4242);
    state.enable_relay(Surface::Window);

    let denied = state.apply_denied();

    assert!(denied.changed);
    assert!(!state.is_granted());
    assert!(in_cycle(&state).is_empty(), "Multifus sees nobody any more");
    assert_eq!(
        denied.relayed_gone,
        ["Alpha".to_owned(), "Bravo".to_owned()]
    );
    assert!(denied.none_relayed_left);
    assert_eq!(
        nicknames(&state),
        ["Alpha", "Bravo"],
        "the roster survives a lost right"
    );

    let quiet = state.apply_denied();

    assert!(!quiet.changed, "a lost right is said once");

    state.apply_windows(&[client(1, "Alpha"), client(2, "Bravo")]);

    assert!(state.is_granted());
    assert_eq!(in_cycle(&state), ["Alpha", "Bravo"]);
}

#[test]
fn multifus_opened_before_the_authorization_was_given() {
    let (_directory, mut state) = opened(Launch::Session);

    let denied = state.apply_denied();

    assert!(denied.changed, "the refusal is worth saying");
    assert!(nicknames(&state).is_empty());
    assert!(!state.is_granted());

    state.apply_windows(&[client(1, "Alpha")]);

    assert!(state.is_granted());
    assert_eq!(in_cycle(&state), ["Alpha"]);
}

#[test]
fn a_multifus_killed_with_traces_on_screen_owes_them_at_the_next_scan() {
    let (directory, mut died) = opened(Launch::ByHand);
    died.apply_windows(&[client(1, "Alpha")]);
    died.set_class("Alpha", Some(Class::Xelor));
    died.set_gender("Alpha", Some(Gender::Male));
    paint_everything(&mut died);
    drop(died);

    let mut reborn = reopened(&directory, Launch::ByHand);

    assert!(reborn.wore_portrait("Alpha"), "the trace outlived the kill");
    assert!(
        reborn.portraits_to_give_back().is_empty(),
        "nothing can be given back before a scan says where Alpha is"
    );

    reborn.apply_windows(&[client(1, "Alpha")]);

    assert_eq!(
        reborn.portraits_to_give_back(),
        vec![("Alpha".to_owned(), WindowId::from_raw(1))]
    );

    reborn.forget_window("Alpha");

    assert!(!reborn.wore_portrait("Alpha"));
    assert!(reborn.portraits_to_give_back().is_empty());
}
