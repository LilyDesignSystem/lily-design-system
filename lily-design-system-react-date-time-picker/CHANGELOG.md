# Changelog — DateTimePicker (React)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.2.7 — 2026-12-29

- The code is unchanged from 0.2.6. Released straight to npm `latest`.

## 0.2.6 — 2026-12-27

- **Fixed:** Keyboard navigation now leaves browser shortcuts and input method composition alone. Alt+Down still opens the picker from the field.

## 0.2.5 — 2026-12-25

- **Fixed:** Recheck pending dates when validation rules change. Closing a picker that becomes read-only or disabled prevents an open dialog from committing changes.
- **Fixed:** A cancelled form reset no longer erases an earlier accepted reset.

## 0.2.4 — 2026-12-24

- **Fixed:** a form that skips native validation (`novalidate`), or a `FormData` built by script, sent the last committed date while the field showed a refused one, and the old date while a new one was being typed. The hidden inputs now follow the field, and send nothing while its text is refused (tasks.md P98-T2).
- **Fixed:** Confirm committed today when every day was blocked, or when the first allowed day was more than a year away, and a day blocked after it was chosen. It is now `aria-disabled` and commits nothing; a distant limit is the day offered (tasks.md P98-T3).
- **Fixed:** Enter and Escape pressed while an input method composes (Japanese, Chinese, Korean) no longer commit or discard the text (tasks.md P98-T12).

## 0.2.3 — 2026-12-10

Fixed: a form reset now restores the initial date (and time zone) in the field, the consumer (through `onChange`) and the submitted value,
unless the reset is cancelled. Before, a reset kept the typed date instead of the initial one. See `spec/index.md` §5.10.

- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `labels.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `labels.month` and `labels.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `labels.weekNumber(week)`, the accessible name of a week cell (P97-T5). `firstDayOfWeek` takes 7 as Sunday beside 0 (P97-T4).

## 0.2.2 — 2026-11-06

- Depends on `react-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `react-headless` ^0.7.0.

## 0.2.0 — 2026-10-04

**Added (minor, additive): a picker tooltip.** A new `.date-time-picker-tooltip` element (`role="tooltip"`, `hidden` at rest) follows the calendar trigger and shows the button's existing `label` on pointer hover, on the tooltip itself (hoverable), and on keyboard focus (`:focus-visible`); `Escape` dismisses it without moving focus, and it is never shown while the dialog is open. No new props and no new text; deliberately not linked by `aria-describedby`, since it duplicates the button's `aria-label`. Position and appearance are theme CSS keyed on `hidden`.

**Fix: tooltip `Escape` now works wherever focus is.** While the tooltip is visible, a `document` `keydown` listener (added only while visible, removed on hide/unmount) dismisses it, so a pointer-hover-only tooltip is dismissable without moving pointer or focus (WCAG 1.4.13). Does not prevent default, stop propagation, or move focus.

## 0.1.2 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/react-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
react-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the react example app's picker e2e tests failed against the published
packages, and confirmed by forcing react-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.1 — 2026-09-21

**Internal refactor: the trigger button now depends on
`@lilydesignsystem/react-headless`'s `IconButton` instead of
hand-rolling one.** No change to the public API, rendered markup, or
keyboard contract — the full existing test suite (71 tests) passes
unchanged. The dialog and calendar grid stay self-contained,
deliberately: headless `Dialog` renders `{open && <dialog ...>}`,
unmounting the element on close, which would invalidate `dialogRef`
and every ref this component keeps across opens and would change the
documented markup contract (`hidden={!open}`, element always present)
to "absent when closed." It also brings no real modal guarantee —
`Dialog` never calls `.showModal()`, so composing it would not
actually trap focus or render to the top layer, the two things this
component's own hand-rolled focus trap exists to provide
(`aria-modal="true"` is a promise the browser does not keep on its
own). The calendar grid is bespoke civil-date business logic with no
generic headless equivalent.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-react-date-time-picker` → `@lilydesignsystem/react-date-time-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-react-date-time-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-04

Week/day step buttons and a time-zone select (monorepo plan P8-T12;
root contract `spec/date-time-picker/index.md`; ported from the
canonical Svelte helper).

### Breaking

- `DateTimePickerLabels` gains four **required** entries —
  `previousWeek`, `previousDay`, `nextDay`, `nextWeek` — naming the four
  new header buttons. Existing `labels` objects fail to type-check until
  they supply them.

### Added

- Header buttons `.date-time-picker-previous-week`, `-previous-day`,
  `-next-day`, `-next-week`, placed inside the year/month pair, coarse
  to fine around the period label. Unlike year/month (which move the
  grid and carry the cursor), these move the **pending day** by ±7 / ±1
  civil days and page the grid only when the day leaves the shown
  month; a step past `min`/`max` is refused, a step onto a vetoed day
  moves the cursor only, and a step never commits.
- An opt-in time-zone `<select>` (`.date-time-picker-time-zone`,
  `-time-zone-label`, `-time-zone-select`) gated on the new optional
  `labels.timeZone`, listing `Intl.supportedValuesOf("timeZone")` —
  never a bundled table — after an empty no-zone option. New props
  `timeZone` (controlled, matching the existing `value` idiom),
  `timeZones`, `timeZoneLabels`, `onTimeZoneChange`; the zone rides a
  hidden `{name}-time-zone` input and `data-time-zone` on the root. The
  value contract is unchanged.
- Tests §7.56–§7.61, one per new acceptance clause (71 in the package,
  316 in the catalog, all green).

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
actually hit. Test count 58 → 65 (§7.49–§7.55); the §7.29–§7.31
assertions moved from `disabled` to `aria-disabled`.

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
  (React shape: `openDialog` captures the opener in an `openerRef`; the
  focus-request effect's old `"trigger"` target is now `"opener"`.)
- **Paging from the header buttons no longer steals focus into the
  grid.** `shiftMonth` refocuses the cursor only when focus was already
  inside the grid (where the focused cell is about to be unrendered) —
  checked against `document.activeElement` _before_ the state updates
  are queued; a user activating "next month" now stays on "next month"
  and can page repeatedly. Grid `PageUp`/`PageDown` behaviour is
  unchanged.
- **Clicking anything outside the dialog closes it — including the
  component's own text field.** The dialog claims `aria-modal="true"`;
  staying open while the user edits the field behind it told assistive
  technology one thing and did another. (The document click listener now
  tests containment against the dialog and trigger button rather than
  the component root.)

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

### Initial entry — 2026-07-28

#### Added

- Initial release. The fifth helper ported to the React catalog, and the
  first that is a **form control** rather than a page-header preference
  control. A headless date / time / datetime control: a typeable text
  field plus an icon button (📅 U+1F4C5 + U+FE0E) opening a WAI-ARIA APG
  Date Picker Dialog.
- Three modes (`date`, `time`, `datetime`) over an ISO value contract:
  `YYYY-MM-DD`, `HH:MM`, `YYYY-MM-DDTHH:MM` — the same shape
  `<input type="date">` posts.
- Constraint props: `min`, `max`, and an arbitrary `isDateDisabled`
  predicate.
- `shortcuts` — consumer-labelled quick picks by day offset, calendar-month
  offset, or absolute date.
- Optional ISO-8601 week-number column (`showWeekNumbers`), with the
  Thursday rule.
- Typed input: ISO, locale-ordered numerics, and written month names in
  the locale's own vocabulary.
- `formatValue` / `parseInput` escape hatches.
- Exported civil-date arithmetic — `addDays`, `addMonths`, `isoWeek`,
  `monthMatrix`, `parseDateInput` and the rest — for consumers wiring
  `min` / `max` / `shortcuts`, matching the Svelte original's rationale
  for exporting them.
- 58 tests, one per acceptance clause in `spec/index.md` §7 — the same
  count as the canonical Svelte suite.
- Ported from the canonical Svelte helper
  (`lily-design-system-svelte-helpers/lily-design-system-svelte-date-time-picker/`),
  mirroring its spec §-numbering clause for clause. Per `AGENTS/helpers.md`,
  Svelte is canonical; where the two disagree, Svelte wins.

#### React-specific notes

- `value` follows this catalog's controlled-or-uncontrolled convention
  (the same `isControlled` / `internalValue` / `currentValue` shape as
  `ThemePicker` and `LocalePicker`) — the idiomatic React equivalent of
  the Svelte original's `value = $bindable("")`.
- Focus moves in a single unconditional `useEffect` that reads a ref set
  by whichever handler just ran, rather than inline in the handler — the
  target element may not exist in the DOM until the queued state change
  has re-rendered. The Svelte original used `queueMicrotask` for the same
  reason.
- **The one genuine logic change, not just an idiom swap:** `commit()`
  and `applyShortcut()` take explicit date/time overrides for the value
  about to be committed, rather than reading `pendingDate` / `pendingTime`
  state immediately after queuing an update to it. React's `setState`
  does not land until the next render, so a day click or a shortcut that
  both updates the pending selection _and_ commits in the same handler
  needs the fresh value passed in directly, or it would commit the
  _previous_ render's selection. Svelte's `$state` assignment takes
  effect immediately, so the original did not need this. Documented in
  `spec/index.md` §3.1 and `AGENTS.md` so a future edit does not "simplify"
  it back into a one-render-stale bug.
- Ids come from `React.useId()`; the exported `nextDateTimePickerId()`
  ships only for parity with the Svelte helper.
- The day grid uses real focusable `<button>` cells with a roving
  `tabindex`, matching `share-picker`'s pattern rather than the three
  listbox helpers' `aria-activedescendant` pattern — inherited unchanged
  from the canonical spec, since the grid was never a listbox.
- Nothing is persisted. Unlike the three preference helpers, this writes
  no `localStorage`.
- No time zones, no seconds, no ranges, no recurrence. Scope and
  reasoning in `spec/index.md` §2.
- Ports to the remaining catalogs (Vue, Angular, Blazor, Nunjucks, HTML)
  are pending. Svelte is canonical per `AGENTS/helpers.md`.
