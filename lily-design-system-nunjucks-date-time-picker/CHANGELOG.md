# Changelog — DateTimePicker (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.2.6 — 2026-12-29

- The code is unchanged from 0.2.5. Released straight to npm `latest`.

## 0.2.5 — 2026-12-27

- **Fixed:** Keyboard navigation now leaves browser shortcuts and input method composition alone. Alt+Down still opens the picker from the field.
- **Fixed:** Initializing the picker again retires the previous controller. Buttons from an earlier month can no longer change the selection.

## 0.2.4 — 2026-12-25

- **Fixed:** Recheck pending dates when validation rules change. Closing a picker that becomes read-only or disabled prevents an open dialog from committing changes.
- **Fixed:** A cancelled form reset no longer erases an earlier accepted reset.

## 0.2.3 — 2026-12-24

- **Fixed:** a form that skips native validation (`novalidate`), or a `FormData` built by script, sent the last committed date while the field showed a refused one, and the old date while a new one was being typed. The hidden inputs now follow the field, and send nothing while its text is refused (tasks.md P98-T2).
- **Fixed:** Confirm committed today when every day was blocked, or when the first allowed day was more than a year away, and a day blocked after it was chosen. It is now `aria-disabled` and commits nothing; a distant limit is the day offered (tasks.md P98-T3).
- **Fixed:** Enter and Escape pressed while an input method composes (Japanese, Chinese, Korean) no longer commit or discard the text (tasks.md P98-T12).

## 0.2.2 — 2026-12-10

Fixed: a form reset now restores the initial date (and time zone) in the field, the controller and the submitted value,
unless the reset is cancelled. Before, the field and the form's submitted value disagreed after a reset. See `spec/index.md` §5.10.

- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `labels.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `labels.month` and `labels.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `labels.weekNumber(week)`, the accessible name of a week cell; it and `rangeLimit` go to `initDateTimePicker`, not the macro (P97-T5). `firstDayOfWeek` takes 7 as Sunday beside 0 (P97-T4).

## 0.2.1 — 2026-11-05

- Fixed: day cells are named by their date in words, not their ISO date. `dayLabel` threw inside a `try`.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The macro now renders `<div class="date-time-picker-tooltip" role="tooltip" id="{id}-tooltip" hidden>{label}</div>` as a sibling right after the calendar trigger button — the button's existing `label`, no new macro argument, no new English text, deliberately not linked with `aria-describedby`. The client wires it: shown on pointer hover (over the button or the tooltip itself) or keyboard focus (`:focus-visible`); `Escape` on the button dismisses it without moving focus; never shown while the popup is open; idempotent across repeated init. New class hook `.date-time-picker-tooltip`; theme CSS for it already ships in `themes/`. Ports the canonical Svelte change.

**Fixed: tooltip Escape now works wherever focus is.** While the tooltip is visible, `client.js` listens for `Escape` on the document (added only while visible, removed on hide, `destroy()` and re-init), so a tooltip shown by pointer hover alone with focus elsewhere can be dismissed (WCAG 1.4.13). It never calls `preventDefault`/`stopPropagation` and never moves focus.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-nunjucks-date-time-picker` → `@lilydesignsystem/nunjucks-date-time-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-nunjucks-date-time-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-04

Week/day step buttons and a time-zone select (monorepo plan P8-T12;
root contract `spec/date-time-picker/index.md`; ported from the
canonical Svelte helper).

### Breaking

- `labels` gains four **required** entries — `previousWeek`,
  `previousDay`, `nextDay`, `nextWeek` — naming the four new header
  buttons.

### Added

- Header buttons `.date-time-picker-previous-week`, `-previous-day`,
  `-next-day`, `-next-week`, placed inside the year/month pair, coarse
  to fine around the period label. Macro-rendered, exactly like the
  existing four — no Intl needed, so no port deviation here. Unlike
  year/month (which move the grid), these move the **pending day** by
  ±7 / ±1 civil days and page the grid only when the day leaves the
  shown month; a step past `min`/`max` is refused, a step onto a vetoed
  day moves the cursor only, and a step never commits.
- An opt-in time-zone `<select>` (`.date-time-picker-time-zone`,
  `-time-zone-label`, `-time-zone-select`), gated on the new optional
  `labels.timeZone`. The macro renders the wrapper + empty select (the
  gate needs no Intl call); `date-time-picker.client.js` fills the
  `<option>` list from `Intl.supportedValuesOf("timeZone")` — never a
  bundled table — the same split already used for the hour/minute
  selects. New macro param `timeZone` (initial value) and init opts
  `timeZones`, `timeZoneLabels`, `onTimeZoneChange`; the zone rides a
  macro-rendered hidden `{name}-time-zone` input and `data-time-zone`
  on the root. The value contract is unchanged.
- Tests §7.56–§7.61, one per new acceptance clause (82 in the package,
  387 in the catalog, all green).

## 0.1.1 — 2026-08-26

Metadata-only patch; no behaviour change. Ships the corrected package
metadata to the registry: the project SPDX license menu (`MIT OR
Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause`) replacing
the single-license field that contradicted the repository's
LICENSE.md, `repository`/`homepage`/`bugs` URLs, a named author, and a
description that says what the package does.

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Accessibility hardening (2026-07-29/30)

Accessibility hardening, ported from the canonical Svelte helper: seven
changes, each fixing something a screen reader or keyboard user would
actually hit. Test count 68 → 76 (§7.49–§7.55, plus one
Nunjucks-specific clause for init-time-only `labels`); the §7.29–§7.31
assertions moved from `disabled` to `aria-disabled`.

#### Changed

- **Vetoed days render `aria-disabled="true"` + `data-disabled` instead
  of the `disabled` attribute.** A `disabled` button refuses focus, so
  arrowing the roving cursor across a blocked week went silent for a
  screen reader while the visible focus stayed behind — and the
  "exactly one tabbable day" invariant broke whenever the cursor sat on
  a vetoed day. Days stay focusable and announce as unavailable;
  activation is still refused in the select handler. **CSS note:**
  `:disabled` selectors on `.date-time-picker-day` stop matching —
  target `[data-disabled]` or `[aria-disabled="true"]`.
- **Closing the dialog returns focus to the element that opened it** —
  the text field after `Alt`+`ArrowDown`, the trigger button after a
  click. It previously always went to the button, stranding keyboard
  users one Tab stop past where they were. This is the APG dialog rule.
- **Paging from the header buttons no longer steals focus into the
  grid.** `shiftMonth` refocuses the cursor only when focus was already
  inside the grid (where the focused cell is about to be unrendered);
  a user activating "next month" now stays on "next month" and can page
  repeatedly. Grid `PageUp`/`PageDown` behaviour is unchanged.
- **Clicking anything outside the dialog closes it — including the
  component's own text field.** The dialog claims `aria-modal="true"`;
  staying open while the user edits the field behind it told assistive
  technology one thing and did another. (The document-level handler now
  tests against the dialog and the trigger button rather than the whole
  root.)

#### Added

- **`labels.invalid`** (optional): a `role="status"` live region — class
  hook `date-time-picker-status`, present-but-empty while valid — that
  fills with the message when typed text is refused, wired to the field
  via `aria-errormessage` and appended to `aria-describedby`. Previously
  `aria-invalid` flipped with no announcement at all, so a user who had
  already blurred the field never learned their date was rejected.
  Rendered by the macro when its `labels` carry `invalid` (message text
  forwarded as `data-lily-date-time-picker-invalid-label`), or built by
  the client when only the `initDateTimePicker` labels do.
- **`labels.instructions`** (optional): keyboard help rendered as the
  dialog's first child — class hook `date-time-picker-instructions` —
  and referenced by the dialog's `aria-describedby`, so screen readers
  speak it once on open. The APG date-picker example ships exactly this
  affordance. Macro-rendered or client-built on the same rule as
  `labels.invalid`.
- **`Escape` in the text field discards a pending edit**, restoring the
  committed display and clearing `aria-invalid`, mirroring the dialog's
  Escape contract. The keystroke does not propagate; with no pending
  edit the key is untouched.

### Initial entry — 2026-07-28

First release. A port of the canonical
`@lilydesignsystem/svelte-date-time-picker` helper — itself the fifth
helper in the Lily™ catalog, currently Svelte-only elsewhere, listed as
a "fifth helper" alongside the four preference/action helpers in
`AGENTS/helpers.md` — following this catalog's macro + `client.js`
split. It is the hardest port so far: a server-rendered macro cannot
run the interactive dialog logic itself, and — unlike the other four
helpers — cannot even render the calendar's _static_ interior, because
producing it needs `Intl.DateTimeFormat` and civil-date arithmetic that
Nunjucks has no access to.

#### The package as it stands

- **`date-time-picker.njk`** — the `dateTimePicker(opts)` macro.
  Renders the trigger, the hidden input, the header's four navigation
  buttons, the hour/minute `<label>`s, any shortcut buttons, and the
  clear/cancel/confirm footer — everything whose text is fixed at
  render time. Deliberately leaves the weekday header row, the day
  grid, the period heading, and the hour/minute/meridiem option lists
  empty, because none of it can be produced by a template. See
  `spec/index.md` §3.2 for the full account.
- **`date-time-picker.client.js`** — the runtime. Ports the canonical
  helper's civil-date arithmetic (`addDays`, `addMonths`,
  `parseIsoDate`, `toEpochDay`/`fromEpochDay`, `isoWeek`,
  `parseDateInput`, `parseTimeInput`, …) and locale-driven formatting
  (`firstDayOfWeekFor`, `monthNames`, `dayLabel`, `defaultFormatValue`,
  …) near-verbatim, then adds `initDateTimePicker(root, opts)` and
  `autoInit(opts)`, which build the grid, weekday header, period
  heading, and time-select options imperatively on every open and every
  month/year page — there being no framework reactivity here to lean
  on. Owns the full keyboard contract (grid arrows / Home / End /
  PageUp / PageDown / Shift+PageUp / Shift+PageDown / Enter / Space),
  a real focus trap in the dialog, and the pending-vs-committed value
  split.
- **Three documented deviations from the canonical Svelte props**,
  forced by the macro/client split — full rationale in
  `spec/index.md` §3.4:
  1. `isDateDisabled` (a function in Svelte) becomes `disabledDates`
     (an array of ISO strings) in the macro, JSON-encoded as a data
     attribute; a real `isDateDisabled` function at `initDateTimePicker`
     time **replaces** that baseline rather than unioning with it.
  2. `formatValue` / `parseInput` have no macro-side substitute at
     all — client-only concerns, passed straight through as
     `initDateTimePicker` options.
  3. `hour12`, locale-resolved when unset in Svelte, is resolved
     entirely on the client here: the macro never renders the meridiem
     select, since it cannot know whether the clock is 12-hour.
  - `shortcuts` is **not** a deviation — plain data, rendered as real
    buttons by the macro, exactly like `share-picker` renders `targets`.
- **Owns a form value, not a preference** — like `share-picker`, applies
  nothing to the document root and persists nothing to `localStorage`.
- **No usable no-JS path**, unlike `share-picker`. The calendar interior
  does not exist server-side at all; only the hidden input's initial
  value participates in a plain form post. Stated plainly in
  `docs/accessibility.md`.
- **`date-time-picker.test.ts`** — vitest cases mapped 1:1 onto the
  canonical Svelte spec's §7.1–§7.48, plus a Nunjucks-specific group
  covering deterministic ids, macro purity, the shortcuts
  macro-vs-client precedent, and the glyph-escaping rule.
- **Glyph**: 📅 U+1F4C5 CALENDAR + U+FE0E VARIATION SELECTOR-15, exported
  as `CALENDAR`. Written as `"\u{1F4C5}\uFE0E"` in the JS constant and
  `&#128197;&#65038;` in the macro's markup — never a bare character in
  either.

---

Lily™ and Lily Design System™ are trademarks.
