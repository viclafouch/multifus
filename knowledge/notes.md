# The Notes

## They keep the keyboard through a switch

The Notes are the only overlay that takes the keyboard: when they open, so the player writes at once, and on a click in the note. While they hold it they count as [in the game](glossary.md#windows), so the shortcuts stay live, and a switch brings its client in front without giving it the keyboard: the player keeps typing.

On macOS a client in front means its application is active, so the keyboard goes to it and comes straight back. That leaves a gap of a few milliseconds where a keystroke can land in the game. Windows has no such gap.

What was refused, and why:

- **A switch that hands the keyboard to the client**: the end of the sentence lands in Dofus, where a letter can open the inventory.
- **No switch while the Notes hold the keyboard**: the player misses the turn AutoFocus was there to announce.
- **Shortcuts off while the Notes hold the keyboard**: the shortcut that opens the Notes could no longer close them.

## A note outlives the version that wrote it

Players asked for bold and lists, and nothing more, so the note is written with Tiptap, limited to those. Tiptap has a stable API, a company behind it, and handles the dead keys of WebKit. The note is kept as the document of the editor, since nothing is lost on the way back.

A note saved today opens in every later Multifus: a change of format comes with its migration.
