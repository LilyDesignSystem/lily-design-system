# Changelog — @lilydesignsystem/svelte-date-time-picker

All notable changes to this package. Format follows
[Keep a Changelog](https://keepachangelog.com/); versions follow
[Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.4.3 — 2026-12-29

- The code is unchanged from 0.4.2. Released straight to npm `latest`.

## 0.4.2 — 2026-12-27

- **Fixed:** Keyboard navigation now leaves browser shortcuts and input method composition alone. Alt+Down still opens the picker from the field.
- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.

## 0.4.1 — 2026-12-25

- **Fixed:** Recheck pending dates when validation rules change. Closing a picker that becomes read-only or disabled prevents an open dialog from committing changes.
- **Fixed:** A cancelled form reset no longer erases an earlier accepted reset.

## 0.4.0 — 2026-12-24

- **Fixed:** a form that skips native validation (`novalidate`), or a `FormData` built by script, sent the last committed date while the field showed a refused one, and the old date while a new one was being typed. The hidden inputs now follow the field, and send nothing while its text is refused (tasks.md P98-T2).
- **Fixed:** Confirm committed today when every day was blocked, or when the first allowed day was more than a year away, and a day blocked after it was chosen. It is now `aria-disabled` and commits nothing; a distant limit is the day offered (tasks.md P98-T3).
- **Fixed:** Enter and Escape pressed while an input method composes (Japanese, Chinese, Korean) no longer commit or discard the text (tasks.md P98-T12).
- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `messages.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `messages.month` and `messages.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `messages.weekNumber(week)`, the accessible name of a week cell (P97-T5). `firstDayOfWeek` documents and tests 7 as Sunday beside 0 (P97-T4).

## 0.3.0 — 2026-12-15

- **Breaking:** the `labels` prop is renamed `messages`, and its type `DateTimePickerLabels` → `DateTimePickerMessages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Breaking:** `nextDateTimePickerId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.2.4 — 2026-12-15

- **Docs:** styling says to position `.date-time-picker` and take `.date-time-picker-tooltip` out of the layout; left in the flow, showing the tooltip widened the picker in a flex bar and moved the button from under the pointer before the click (reported 2026-12-15).
- **Fixed:** `DateTimePicker`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.2.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.2.3 — 2026-12-10

Fixed: a form reset now restores the initial date (and time zone) in the field, the bound `value` and the submitted value,
unless the reset is cancelled. Before, the field and the form's submitted value disagreed after a reset. See `spec/index.md` §5.10.

## 0.2.0 — 2026-10-04

**Added: a hover/keyboard-focus tooltip on the icon button (minor, additive).**
A new `<div class="date-time-picker-tooltip" role="tooltip" id="{baseId}-tooltip" hidden>`
sits right after the calendar trigger, always in the DOM, holding the button's
existing `label` text (no new props, no new English text). It is shown
while the pointer is over the button or the tooltip, or while the button
has keyboard focus (`:focus-visible`); `Escape` dismisses it without
moving focus; it is never shown while the dialog is open. It is
deliberately not linked with `aria-describedby` (it duplicates the
`aria-label`). New class hook `.date-time-picker-tooltip`; the 45 reference
themes already style it. Mirrors `search-picker`'s tooltip (§7.25–§7.30
there); this picker's clauses are §7.62–§7.67.

**Fix: the tooltip's `Escape` dismissal now works wherever focus is (WCAG 1.4.13).** It was bound to the button's keydown only, so a tooltip shown by pointer hover alone could not be dismissed. While the tooltip is visible a document `keydown` listener (added once, removed on hide/unmount; no `preventDefault`, no focus move) sets it dismissed. New clauses §7.68–§7.69.

## 0.1.2 — 2026-09-25

**Fix: dependency range on `@lilydesignsystem/svelte-headless` widened
from `^0.1.0` to `^0.2.0`.** 0.1.1 (below) started passing `baseClass`
to the trigger button's `IconButton`, a prop that only exists in
`svelte-headless` 0.2.0. Because `^0.1.0` never resolves to a 0.2.x
release, every consumer installing this package fresh got 0.1.x's
`IconButton`, which does not recognise `baseClass` and spreads it onto
the rendered `<button>` as an inert HTML attribute (`baseclass="date-
time-picker-button"`) instead of applying it as the element's class.
The practical symptom: the trigger button never actually got its
`date-time-picker-button` class, so a consumer's styling for it never
matched anything. No code change here; the component's own
implementation was already correct — only the manifest was wrong.

## 0.1.1 — 2026-09-21

**Internal refactor: the trigger button now depends on
`@lilydesignsystem/svelte-headless`'s `IconButton` instead of
hand-rolling one.** No change to the public API, rendered markup, or
keyboard contract — the full existing test suite (71 tests) passes
unchanged. The dialog and calendar grid stay self-contained,
deliberately: headless `Dialog` renders `{#if open}<dialog ...>`,
unmounting the element on close, which would invalidate `dialogEl` and
every ref this component keeps across opens and would change the
documented markup contract (`hidden={!open}`, element always present)
to "absent when closed." It also brings no real modal guarantee —
`Dialog` sets the `open` attribute declaratively rather than calling
`.showModal()`, so composing it would not actually trap focus or
render to the top layer, the two things this component's own
hand-rolled focus trap exists to provide (`aria-modal="true"` is a
promise the browser does not keep on its own — see the code comment
at the focus-trap implementation). The calendar grid is bespoke
civil-date business logic with no generic headless equivalent.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-svelte-date-time-picker` → `@lilydesignsystem/svelte-date-time-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-svelte-date-time-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-04

Week/day step buttons and a time-zone select (monorepo plan P8-T12;
root contract `spec/date-time-picker/index.md`).

### Breaking

- `DateTimePickerLabels` gains four **required** entries —
  `previousWeek`, `previousDay`, `nextDay`, `nextWeek` — naming the four
  new header buttons. Required for the same reason the existing four
  are: an always-rendered control we named in English ourselves is the
  defect this package exists to avoid. Existing `labels` objects fail to
  type-check until they supply them.

### Added

- Header buttons `.date-time-picker-previous-week`, `-previous-day`,
  `-next-day`, `-next-week`, placed inside the year/month pair, coarse
  to fine around the period label. Unlike year/month (which move the
  grid and carry the cursor), these move the **pending day** by ±7 / ±1
  civil days and page the grid only when the day leaves the shown
  month; a step past `min`/`max` is refused, a step onto a vetoed day
  moves the cursor only, and a step never commits (spec §5.8).
- An opt-in time-zone `<select>` (`.date-time-picker-time-zone`,
  `-time-zone-label`, `-time-zone-select`) gated on the new optional
  `labels.timeZone`, listing `Intl.supportedValuesOf("timeZone")` —
  never a bundled table — after an empty "no zone" option. New props
  `timeZone` (bindable), `timeZones`, `timeZoneLabels`,
  `onTimeZoneChange`; the zone rides a hidden `{name}-time-zone` input
  and `data-time-zone` on the root. The value contract is unchanged: a
  zone is metadata about where the civil value applies, not part of it
  (spec §5.9).
- Tests §7.56–§7.61, one per new acceptance clause (71 total).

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

Accessibility hardening: seven changes, each fixing something a screen
reader or keyboard user would actually hit. Test count 58 → 65 (§7.49–
§7.55); the §7.29–§7.31 assertions moved from `disabled` to
`aria-disabled`.

#### Changed

- **Vetoed days render `aria-disabled="true"` + `data-disabled` instead
  of the `disabled` attribute.** A `disabled` button refuses focus, so
  arrowing the roving cursor across a blocked week went silent for a
  screen reader while the visible focus stayed behind on the last legal
  day — and the "exactly one tabbable day" invariant broke whenever the
  cursor sat on a vetoed day. Days stay focusable and announce as
  unavailable; activation is still refused in `selectDay`. **CSS note:**
  `:disabled` selectors on `.date-time-picker-day` stop matching — target
  `[data-disabled]` or `[aria-disabled="true"]`.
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
  technology one thing and did another.
- **`initialAnchor`'s one-shot read of `mode`/`value` is now wrapped in
  `untrack()`.** It was already documented as a synchronous, non-reactive
  seed (server-rendered markup needs the anchor month before any effect
  runs) but read the props directly, which `svelte-check` flags as
  `state_referenced_locally` — a real footgun in general, since it looks
  identical to a bug where a later prop change should have re-seeded the
  anchor and silently doesn't. `untrack()` says so in code, not just in
  the comment above it, and the compiler warning is gone.

#### Added

- **`labels.invalid`** (optional): a `role="status"` live region — class
  hook `date-time-picker-status`, present-but-empty while valid — that
  fills with the message when typed text is refused, wired to the field
  via `aria-errormessage` and appended to `aria-describedby`. Previously
  `aria-invalid` flipped with no announcement at all, so a user who had
  already blurred the field never learned their date was rejected.
- **`labels.instructions`** (optional): keyboard help rendered inside the
  dialog — class hook `date-time-picker-instructions` — and referenced by
  the dialog's `aria-describedby`, so screen readers speak it once on
  open. The APG date-picker example ships exactly this affordance.
- **`Escape` in the text field discards a pending edit**, restoring the
  committed display and clearing `aria-invalid`, mirroring the dialog's
  Escape contract. The keystroke does not propagate; with no pending edit
  the key is untouched.

### Initial entry — 2026-07-27

Initial release. The fifth helper in the Svelte catalog, and the first that
is a **form control** rather than a page-header preference control.

#### Added

- `DateTimePicker.svelte` — a headless date / time / datetime control: a
  typeable text field plus an icon button (📅 U+1F4C5 + U+FE0E) opening a
  WAI-ARIA APG Date Picker Dialog.
- Three modes (`date`, `time`, `datetime`) over an ISO value contract:
  `YYYY-MM-DD`, `HH:MM`, `YYYY-MM-DDTHH:MM` — the same shape
  `<input type="date">` posts.
- Constraint props: `min`, `max`, and an arbitrary `isDateDisabled`
  predicate.
- `shortcuts` — consumer-labelled quick picks by day offset, calendar-month
  offset, or absolute date.
- Optional ISO-8601 week-number column (`showWeekNumbers`), with the
  Thursday rule, so the week containing 1 January 2021 is week 53.
- Typed input: ISO, locale-ordered numerics, and written month names in the
  locale's own vocabulary.
- `formatValue` / `parseInput` escape hatches.
- Exported civil-date arithmetic — `addDays`, `addMonths`, `isoWeek`,
  `monthMatrix`, `parseDateInput` and the rest — because a consumer wiring
  `min` / `max` / `shortcuts` is doing date maths too, and the alternative
  is that they reach for a `Date` and reintroduce the bug below.
- 58 tests, one per acceptance clause in `spec/index.md` §7.

#### Implemented from DHCW

This package exists because Digital Health and Care Wales publishes a date
picker in its [NHSW component
library](https://github.com/dhcw-digital-health-and-care-wales/nhsw-component-library)
and Lily had no equivalent. Everything it does is here: the field and
toggle, the dialog, month and year navigation, the live-region heading,
weekday headers with `abbr`, full-date `aria-label`s on day cells, roving
tabindex, today / other-month / pending states, the whole keyboard contract
(arrows, Home/End, PageUp/Down, Shift+PageUp/Down, Enter, Escape),
shortcuts, the Cancel/OK footer, parse-on-open, change notification,
pre-population, `disabled`, `aria-describedby` passthrough, and
click-outside-to-close. Parity table in `spec/index.md` §8.

#### Deliberately different from DHCW

Twelve departures, each fixing a defect rather than expressing a taste.
Full list in `spec/index.md` §9; the four that matter most:

- **No hardcoded English.** DHCW bakes in `MONTHS`, `SHORT_MONTHS`,
  `"Today"`, `"+1 week"`, `"Cancel"`, `"OK"`, `"Previous year"` and
  `"Open calendar for …"`. Here, month and weekday names come from `Intl`
  and every other string is a prop. For a _Welsh_ design system this is not
  a technicality: it is the difference between a bilingual service and an
  English one with a Welsh veneer.
- **Monday is not assumed.** DHCW hardcodes a Monday-first grid. First day
  of week comes from `Intl.Locale.getWeekInfo`, overridable by prop.
- **The focus trap exists.** DHCW declares `aria-modal="true"` and traps
  nothing, which is worse than not declaring it: the user is told the rest
  of the page is inert while Tab quietly walks into it.
- **Civil dates, not local-midnight `Date`.** DHCW builds every date with
  `new Date(y, m, d)`, which is an _instant_ at local midnight and resolves
  to the previous day in zones whose DST transition falls at midnight. All
  arithmetic here goes through UTC epoch days.

Also fixed in passing: `min`/`max` support (DHCW cannot constrain selection
at all, so a booking picker will offer last Tuesday); a fixed six-row grid
so the dialog does not change height as you page; no `innerHTML` string
building with interpolated attributes; SSR-safe ids instead of
`Math.random()`; Escape that genuinely discards; and typed text that is
_marked_ invalid rather than silently ignored while the field goes on
showing something that is not the value.

#### Notes

- **Nothing is persisted.** Unlike the four preference helpers, this writes
  no `localStorage`: a date in a form is data, not a preference, and
  restoring a stale appointment date on a later visit would be a defect.
- **No time zones, no seconds, no ranges, no recurrence.** Scope and
  reasoning in `spec/index.md` §2.
- **Two divergences from the sibling helpers**, both deliberate: it is a
  form control so it has a text field, and its ten user-facing strings
  arrive as one `labels` object rather than ten flat props.
- Ports to the other six catalogs are pending. Svelte is canonical per
  `AGENTS/helpers.md`.
