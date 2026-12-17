# Lessons from CresoEdit (planned work)

## Summary

A review on 2026-12-13 of [CresoEdit](https://github.com/cresohq/cresoedit) (commit `980b43d`), a GPU-rendered code
editor for macOS and Linux written in Rust on GPUI, licensed GPL-3.0-or-later. It puts nine coding-agent command-line tools
in one chat interface, runs a queue that turns labelled GitHub issues into pull requests ("Creso Pilot"), and has a
phone companion over the local network. It is an application, not a design system, so the lessons are about the
interfaces it needs that Lily could supply as patterns, and about the engineering discipline it writes down.

What it does well, and Lily can learn from:

- **Performance rules you can check.** "Unused means free" (a feature that is off does no work), budgets checked on each
  release, and a render-count baseline that fails when a change adds renders.
- **A privacy table.** It lists every network connection, where it goes and when, beside a plain statement that it has
  no telemetry.
- **Patterns for agent interfaces** that Lily's chat components do not cover yet: a changed-files summary, a tool
  permission request, a message scheduled for later, a one-time pairing code, and a command palette that switches scope
  by prefix.

What it lacks:

- **No accessibility statement.** Its README, AGENTS.md and docs never mention screen readers, accessibility or contrast.
  Whether GPUI exposes an accessibility tree to VoiceOver or Orca was not checked here.
- **Contrast gaps.** Measured from its theme files (table below):
  - 15 of its 19 themes have comment colours below 4.5:1, and 18 have line numbers below it.
  - One Dark's focus ring is 1.44:1 against its background.
  - Every theme's body text passes, at 6.57:1 or better.

The contrast findings support Lily's existing gate rather than add to it, except for muted text. Nothing here is built
yet. Tasks: [tasks.md](../../../tasks-archive.md#phase-82--lessons-from-cresoedit-2026-12-13).

## Scope

### In scope

- The README, AGENTS.md, CONTRIBUTING.md, `docs/`, the 19 theme files in `crates/creso-ui/themes/`, and the check
  scripts named in AGENTS.md, read as documents.
- Interface patterns for agent and editor applications, against Lily's catalog (`chat-composer`, `tool-call`,
  `command`, `diff`, `kbd-shortcut`, `qr-code-image`, `device-record-list`).
- Engineering rules that would carry over to a headless web library.

### Explicitly out of scope

- **Copying anything.** CresoEdit is GPL-3.0-or-later, and Lily is offered under any of MIT, Apache-2.0, BSD-3-Clause,
  GPL-2.0 or GPL-3.0. Copied code would bind the copy to the GPL. Only ideas are taken here; no code, theme values,
  names or images.
- **Native GPU rendering.** Lily's web catalogs get their accessibility tree from the DOM, and its Swift and Kotlin ports
  from the platform toolkits. A renderer that draws its own widgets has to build that tree itself, and nothing in
  CresoEdit's documentation says it does.
- **Agent-provider specifics:** command-line tools, accounts and usage limits.

## Principles and rules

- **Unused means free.** A closed popup, a hidden tooltip, a collapsed panel or a paused carousel keeps no timers, no
  observers and no document-level listeners. Hiding the result is not enough. CresoEdit enforces this with a
  render-count baseline per interaction. In Lily, the equivalent check is that nothing is registered while a component is
  closed.
- **Say where the network goes.** A table of every request the shipped code makes (what, where, when, how to turn it
  off) beside "no telemetry". For Lily, that is the helpers that load theme stylesheets or locale packs, and the example
  apps.
- **Counts in words, not colour.** CresoEdit's changed-files bar shows `+added / −removed` per file. In Lily, the counts
  are text a screen reader can say, from a consumer template, and the green and red are decoration (WCAG 1.4.1).
- **A permission request names the action.** "Run `cargo test` in cresoedit?" with Allow and Deny. Focus goes to the
  request when it appears, and the answer is announced once. A request is never auto-approved by a timeout.
- **A time-limited code says its limit in words.** A pairing code that expires after two minutes shows the code as text
  beside the QR image, states the expiry, and is not a live region that ticks.
- **Shortcuts the platform owns stay the platform's.** CresoEdit can capture every key combination, `Super+Tab`
  included, while its window has focus. A web component must never trap keys like that (WCAG 2.1.2, 2.1.4). Lily's
  keyboard contracts follow the APG, and remapping is the consumer's.
- **Own failures only.** In a checkout shared by several agents, each fixes the failures its own edits caused. Lily works
  this way already.

## Contrast of CresoEdit's themes

WCAG 2 contrast ratios, computed from each theme's JSON, with any alpha channel composited over the background. Ratios
below 4.5:1 for text, or below 3:1 for the focus ring, fail WCAG 1.4.3 and 1.4.11. Columns:

- text, muted and ring are against `background`;
- primary is `primary.foreground` on `primary.background`;
- inactive tab is `tab.foreground` on `tab.background`;
- comment and line number are against `editor.background`.

| Theme                | Mode  |  Text | Muted | Primary |  Ring | Inactive tab | Comment | Line number |
| -------------------- | ----- | ----: | ----: | ------: | ----: | -----------: | ------: | ----------: |
| Abyssal              | dark  | 15.06 |  5.55 |   10.33 | 10.31 |         5.86 |    4.12 |        2.78 |
| Arctic               | dark  | 13.24 |  5.30 |    9.45 |  8.67 |         5.77 |    4.06 |        2.72 |
| Carbon High Contrast | dark  | 19.91 |  9.16 |    7.69 |  8.21 |         8.74 |    8.19 |        5.26 |
| Daylight             | light | 17.07 |  5.21 |    6.29 |  6.29 |         4.82 |    3.66 |        2.64 |
| Dusk Rose            | light | 11.78 |  5.25 |    6.92 |  5.12 |         4.66 |    4.76 |        3.67 |
| E-Ink                | light | 11.65 |  5.04 |    7.08 |  5.66 |         4.52 |    4.67 |        3.57 |
| Espresso             | dark  | 14.43 |  5.20 |    7.02 |  6.95 |         5.42 |    4.00 |        2.82 |
| Forest               | dark  | 14.70 |  5.64 |    9.38 |  9.62 |         5.93 |    4.31 |        2.96 |
| Graphite             | dark  | 15.04 |  4.99 |    6.90 |  6.57 |         5.23 |    3.61 |        2.55 |
| Linen                | light | 11.65 |  5.21 |    5.46 |  4.12 |         4.69 |    4.41 |        3.58 |
| Matcha Light         | light | 13.97 |  4.74 |    5.26 |  4.87 |         4.42 |    3.56 |        2.72 |
| Mist                 | light | 12.09 |  4.94 |    6.81 |  5.45 |         4.52 |    4.43 |        3.42 |
| Neon Noir            | dark  | 16.55 |  5.17 |    7.33 |  7.42 |         5.34 |    3.71 |        2.47 |
| Obsidian             | dark  | 16.70 |  5.52 |    7.18 |  7.23 |         5.66 |    3.96 |        2.68 |
| One Dark             | dark  |  6.57 |  6.57 |    4.38 |  1.44 |         7.22 |    3.73 |        1.76 |
| Paper                | light | 14.78 |  4.97 |    5.17 |  4.11 |         4.52 |    3.78 |        2.87 |
| Sage                 | light | 11.91 |  4.97 |    6.29 |  4.95 |         4.54 |    4.29 |        3.40 |
| Sakura Night         | dark  | 15.31 |  5.42 |    8.89 |  9.00 |         5.65 |    3.97 |        2.76 |
| Sand                 | light |  9.94 |  5.03 |    5.95 |  3.92 |         4.39 |    4.57 |        3.74 |

What it shows:

- Body text passes everywhere, and muted interface text, at 4.74:1 or better, passes too.
- Two kinds of secondary text slip. Comments are below 4.5:1 in 15 themes, and line numbers in 18. Inactive tab text is
  below it in Matcha Light and Sand.
- One Dark's ring (1.44:1) and primary pair (4.38:1) fail.

Lily already gates its light and dark themes on text pairs and the focus ring, and reports the rest. The gap this points
to is muted text, which Lily builds as a mix of `--color-base-content` toward the surface. Its contrast is not measured
today.

## Patterns for Lily

| Pattern                            | CresoEdit                                                                  | Lily today                            | Proposal                                                                                            |
| ---------------------------------- | -------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Changed files after an agent reply | A bar listing each file with `+added / −removed` and undo                  | `tool-call`, `diff`                   | A composition recipe: a list of files, counts as text from a consumer template, one undo per reply  |
| Tool permission request            | Approve or deny a tool call or a plan, also from the phone                 | `tool-call` has no request state      | A recipe on `tool-call` with two buttons, focus moved to it, and the answer announced once          |
| Scheduled message                  | A clock in the composer picks a send time                                  | `chat-composer`                       | A recipe with `date-time-picker`; the time zone is shown, never assumed                             |
| Pairing code                       | A one-time QR code that expires after two minutes; device list with revoke | `qr-code-image`, `device-record-list` | A recipe: the code as text, the expiry in words, `role="timer"` that is not live, revoke per device |
| Scoped command palette             | `:42` line, `@name` symbol, `#name` project symbol, `>` commands           | `command`                             | A recipe: consumer-supplied prefixes, the active scope announced, and the list relabelled           |
| Several keys per action            | Each action can have more than one shortcut                                | `kbd-shortcut` shows one              | Docs: render alternatives as separate `kbd-shortcut`s joined by consumer text ("or")                |
| Theme preview                      | A shortcut previews a theme in place; a badge filters the "Matte" family   | `theme-picker`                        | Note only: preview before choosing is already the picker's model                                    |

## Declined

- **A native-rendered port.** See scope. No Rust or GPUI catalog is proposed.
- **An Emacs keymap or capturing desktop shortcuts** in components. Remapping belongs to the application, and capturing
  system keys traps keyboard users.
- **A file-size ratchet** like CresoEdit's 800-line hard limit with a shrink-only allowlist. Lily's large files are mostly
  generated. A ratchet on hand-written component sources is possible, but it is not proposed until a file causes trouble.
- **A render-count baseline.** It suits a retained GPU renderer. Lily's equivalent is the "unused means free" test above,
  plus the package size check that already exists (`bin/check-package-sizes`).

## Process notes

- CresoEdit's queue takes issues labelled `agent:ready`, honours `Depends on #N`, and when a product question is open it
  labels the issue `agent:blocked` and asks on the issue instead of guessing. Lily's `tasks.md` has no equivalent marker
  for a task that waits on a product decision. Such tasks are written in prose today, as P76-T4's Angular wrapper-host
  question is.
- Its definition of done includes a changelog line for every change a user notices, written in the same session as the
  change.
