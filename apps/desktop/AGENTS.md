# The software

Tauri v2: read https://v2.tauri.app/llms.txt.

You start Multifus and you forget it: a feature that makes the player open its window has a keyboard shortcut, or it does not exist.

- **The real software shows only in `tauri dev`.** To judge a screen by eye, a driven browser is enough when `window.__TAURI_INTERNALS__` and `window.__TAURI_OS_PLUGIN_INTERNALS__` are stubbed before the page loads. The stub carries the real shapes: an invented value breaks the screen in silence.
- **The audit of the Rust dependencies runs in CI only**, since it needs the network. To run it here, install it once: `cargo install cargo-deny --locked`.
- **The menu of the system bar has its own texts, in Rust**, because it exists with no window. A word that changes in the catalogues changes there too.
- **The client of the statistics is written by hand**: the published plugin would bring a second network stack into the software.
