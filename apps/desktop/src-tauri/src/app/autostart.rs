use tauri::AppHandle;
use tauri_plugin_autostart::ManagerExt;

use crate::app::journal::JournalEvent;
use crate::app::state::lock;

pub fn reconcile(app: &AppHandle) {
    // A dev build would register the path of target/debug, and open its console at every login.
    if cfg!(debug_assertions) {
        return;
    }

    let wanted = lock(app).starts_at_login();
    let manager = app.autolaunch();

    let outcome = if wanted {
        manager.enable()
    } else {
        manager.disable()
    };

    let mut state = lock(app);

    match outcome {
        Ok(()) => {
            state.log_unless_repeated(JournalEvent::StartAtLoginReconciled { enabled: wanted });
        }
        Err(error) => {
            state.log(JournalEvent::StartAtLoginFailed {
                detail: error.to_string(),
            });
        }
    }
}
