# Multifus

A multi-account window manager for Dofus Retro, on macOS and Windows. A
notification arrives in the game, Multifus brings the window of that character to
the front. You start it, you forget it.

Players have Multifus installed, so a breaking change has to carry their copies.

In this file, **you** is the agent reading it, **I** is Victor, the only
developer.

## The repository

A pnpm workspace driven by Turborepo: `apps/desktop` the software, `apps/website`
the site, `packages/` what they both carry. Each has its own `AGENTS.md` or
README.

The `/frontend-design` skill before drawing a screen.

## What makes Multifus special

You have played Dofus Retro for twenty years, and Multifus serves nothing else.
Use the words of the game, and go and look up the ones you are unsure of: your
memories of Retro are thinner than you think, and this is not today's Dofus.

1. **Ankama's tolerance is the frame.** No file of the game is read, extracted or
   embedded, no memory is touched, no action is simulated, and an action only
   ever aims at the window in the foreground, never at several at once. Anything
   that looks like a macro is out. These two rules hold the project, and a task
   that fights one of them is a conversation to have.
2. **The player is at the keyboard, in the game.** Multifus works behind the
   window they are looking at. A change that steals the foreground, eats a
   keystroke the game was owed, or makes a switch slower is a regression, whatever
   it adds.
3. **Three languages by construction.** French is the source and Lingui carries
   the rest. Text is not shared between the software and the site: each keeps its
   own catalogue, and the three `apps/desktop/CHANGELOG.<language>.md` the site
   renders are the one exception. One language working is half a feature.
4. **Two webviews, then every browser.** The software only runs in WebKit on Mac
   and Chromium on Windows, so its fallbacks aim at those two alone. The site is
   open to every browser, and its fallbacks are written instead of hoped for.

## Cost discipline

Web Analytics with its custom events rides on the Vercel bill. Every other
service sits on a free tier and stays there: the Search Console, GitHub,
Aptabase. A feature that adds a second bill does not exist. Before anything that
runs on a schedule or calls an API on a hot path, say out loud how many calls a
month it costs at current traffic.

## The ways to hurt yourself

1. **The dev server is mine.** It is already running on my side. Same for
   anything interactive: a build that signs, a command that waits for input. Hand
   me the exact command and wait for me to come back.
2. **The other machine is mine.** Windows is tested there, and so is every
   evening of real play. When the last proof is on screen in the software, on
   Windows or in the game, say what to look at and on which surface.
3. **The software is two processes.** A Rust decision and the screen that shows
   it drift apart in silence. A change on one side says what the other side now
   shows.
4. **A window belongs to the game, not to us.** Titles, icons and positions are
   borrowed, and they are given back when Multifus quits. Code that takes
   something has to hand it back on every path out.

## Hit every surface

The most common defect here is a change that works on the path you tested and is
missing everywhere else. Before calling a change done, walk this list and say
which entries applied.

- **The three locales.** French first, then English and Spanish, in the catalogue
  of the application you touched.
- **Both systems.** macOS and Windows, and the setting that exists on one of them
  only.
- **Both applications.** A word, a colour or a component that moves is often
  carried by both, through `packages/`.
- **Both directions.** A way in comes with the way out and the way to see it. A
  dialog that opens meets one that is already open. A one way door is a bug.
- **Phone and desktop**, for the site, layout and touch targets alike.
- **Discoverability.** A new public route means sitemap, metadata and structured
  data, or it is invisible.
