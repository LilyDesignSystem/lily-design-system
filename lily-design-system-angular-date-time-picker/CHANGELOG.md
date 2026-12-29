# Changelog — @lilydesignsystem/angular-date-time-picker

All notable changes to this package. Format follows
[Keep a Changelog](https://keepachangelog.com/); versions follow
[Semantic Versioning](https://semver.org/).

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

Fixed: a form reset now restores the initial date (and time zone) in the field, the `value` model and the submitted value,
unless the reset is cancelled. Before, the field and the form's submitted value disagreed after a reset. See `spec/index.md` §5.10.

- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `labels.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `labels.month` and `labels.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `labels.weekNumber(week)`, the accessible name of a week cell (P97-T5). `firstDayOfWeek` documents and tests 7 as Sunday beside 0 (P97-T4).

## 0.2.2 — 2026-11-06

- Depends on `angular-headless` ^0.9.0.

## 0.2.1 — 2026-11-05

- Depends on `angular-headless` ^0.8.0.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** A new
`.date-time-picker-tooltip` element (`role="tooltip"`, `hidden` at rest) follows the
calendar trigger button inside the root and shows the button's existing `label` on
pointer hover (hoverable), on keyboard focus (`:focus-visible`), and is dismissed by
`Escape` or hidden while the dialog is open. No new inputs, no new English
text, not linked by `aria-describedby`. New class hook: `date-time-picker-tooltip`.

**Fixed: tooltip `Escape` works wherever focus is.** While the tooltip is visible a `document` `keydown` listener (added/removed by an `effect()` on `tooltipVisible`, SSR-safe, no leak) dismisses it, so a hover-only tooltip is dismissable without moving the pointer or focus (WCAG 1.4.13). New spec clause §7.68.

## 0.1.2 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/angular-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
angular-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the angular example app's picker e2e tests failed against the published
packages, and confirmed by forcing angular-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.1 — 2026-09-21

**Internal refactor: the trigger button now depends on
`@lilydesignsystem/angular-headless`'s `IconButton` instead of
hand-rolling one.** No change to the public API, rendered markup, or
keyboard contract — the full existing test suite passes unchanged.
The dialog and calendar grid stay self-contained, deliberately:
headless `Dialog` renders the native `<dialog>` tag, not this
component's documented `<div role="dialog">` markup, and sets `open`
as a plain attribute rather than calling `.showModal()` — which HTML
defines as producing a _non-modal_ dialog (no backdrop, no top-layer
promotion, no native focus trap) — so composing it would gain none of
the modal guarantee this component's own hand-rolled focus trap exists
to provide, while requiring `Dialog` to be extended with several more
inputs it doesn't have today (`aria-modal`, `aria-describedby`,
`tabindex`, a keydown output). The calendar grid is bespoke civil-date
business logic with no generic headless equivalent either.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-angular-date-time-picker` → `@lilydesignsystem/angular-date-time-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-angular-date-time-picker`'s last published version (`0.3.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.3.0 — 2026-09-04

Week/day step buttons and a time-zone select (monorepo plan P8-T12;
root contract `spec/date-time-picker/index.md`; ported from the
canonical Svelte helper).

### Breaking

- `DateTimePickerLabels` gains four **required** entries —
  `previousWeek`, `previousDay`, `nextDay`, `nextWeek` — naming the four
  new header buttons.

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
  never a bundled table — after an empty no-zone option. New model
  input `timeZone` (two-way bindable via `[(timeZone)]`, matching
  `value`), `timeZones`, `timeZoneLabels`; the zone rides a hidden
  `{name}-time-zone` input and `data-time-zone` on the root. The value
  contract is unchanged.
- Tests §7.56–§7.61, one per new acceptance clause (73 in the package,
  351 in the catalog, all green).

### Fixed (in the same change, discovered by it)

- The select's own `[value]` binding raced its `@for`-generated
  `<option>` children: Angular's update pass could apply the select's
  value before the dynamically created options had their own `[value]`
  applied, so the browser matched nothing and the select silently
  stayed on its first option. Switched to `[selected]` on each
  `<option>` instead, which is evaluated as part of that option's own
  update rather than the parent select's.

## 0.2.0 — 2026-08-26

Angular 22 support: peer range widens to `>=20.0.0 <23.0.0`; built and
tested on Angular 22.1 (ng-packagr 22.1, TypeScript 6.0, vitest 4).
No behaviour change beyond 0.1.1.

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Accessibility hardening (2026-07-29/30)

Accessibility hardening, ported from the canonical Svelte helper: seven
changes, each fixing something a screen reader or keyboard user would
actually hit. Test count 60 → 67 (§7.49–§7.55); the §7.29–§7.31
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
- **Paging from the header buttons no longer steals focus into the
  grid.** `shiftMonth` refocuses the cursor only when focus was already
  inside the grid (where the focused cell is about to be unrendered);
  a user activating "next month" now stays on "next month" and can page
  repeatedly. Grid `PageUp`/`PageDown` behaviour is unchanged.
- **Clicking anything outside the dialog closes it — including the
  component's own text field.** The dialog claims `aria-modal="true"`;
  staying open while the user edits the field behind it told assistive
  technology one thing and did another.
- **Focus moves that target freshly-paged cells now render synchronously
  first** (`ChangeDetectorRef.detectChanges()` before the focus call).
  Angular renders after the microtask queue drains — zone-based and
  zoneless alike — so the previous `queueMicrotask`'d focus ran against
  the old month's DOM and lost focus to `<body>` on every cross-month
  page. An Angular-specific fix with no Svelte equivalent: Svelte
  flushes the DOM synchronously, which is what the canonical microtask
  pattern silently relied on. Recorded in spec §3.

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

Initial release. The Angular port of the fifth Lily helper, and the first
in this catalog that is a **form control** rather than a page-header
preference control.

#### Added

- `DateTimePicker` — a headless date / time / datetime control: a typeable
  text field plus an icon button (📅 U+1F4C5 + U+FE0E) opening a
  WAI-ARIA APG Date Picker Dialog.
- Three modes (`date`, `time`, `datetime`) over an ISO value contract:
  `YYYY-MM-DD`, `HH:MM`, `YYYY-MM-DDTHH:MM` — the same shape
  `<input type="date">` posts. `value` is a `model<string>()`, bound with
  `[(value)]`.
- Constraint inputs: `min`, `max`, and an arbitrary `isDateDisabled`
  predicate.
- `shortcuts` — consumer-labelled quick picks by day offset, calendar-month
  offset, or absolute date; reported via the `(shortcut)` output.
- Optional ISO-8601 week-number column (`showWeekNumbers`), with the
  Thursday rule, so the week containing 1 January 2021 is week 53.
- Typed input: ISO, locale-ordered numerics, and written month names in the
  locale's own vocabulary.
- `formatValue` / `parseInput` escape hatches.
- A projected `<ng-template>` icon slot, typed by the `DateTimePickerIcon`
  marker directive, replacing the default glyph.
- Exported civil-date arithmetic — `addDays`, `addMonths`, `isoWeek`,
  `monthMatrix`, `parseDateInput` and the rest — because a consumer wiring
  `min` / `max` / `shortcuts` is doing date maths too, and the alternative
  is that they reach for a `Date` and reintroduce the bug below.
- One test per acceptance clause in `spec/index.md` §7.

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

Twelve departures, ported unchanged from the canonical Svelte helper and
full list in `spec/index.md` §9; the four that matter most:

- **No hardcoded English.** DHCW bakes in `MONTHS`, `SHORT_MONTHS`,
  `"Today"`, `"+1 week"`, `"Cancel"`, `"OK"`, `"Previous year"` and
  `"Open calendar for …"`. Here, month and weekday names come from `Intl`
  and every other string is an input. For a _Welsh_ design system this is
  not a technicality: it is the difference between a bilingual service
  and an English one with a Welsh veneer.
- **Monday is not assumed.** DHCW hardcodes a Monday-first grid. First day
  of week comes from `Intl.Locale.getWeekInfo`, overridable by input.
- **The focus trap exists.** DHCW declares `aria-modal="true"` and traps
  nothing, which is worse than not declaring it: the user is told the rest
  of the page is inert while Tab quietly walks into it.
- **Civil dates, not local-midnight `Date`.** DHCW builds every date with
  `new Date(y, m, d)`, which is an _instant_ at local midnight and resolves
  to the previous day in zones whose DST transition falls at midnight. All
  arithmetic here goes through UTC epoch days.

#### Angular-specific deviations from the Svelte original

All noted in `spec/index.md` §3 and this package's `AGENTS.md`:

- `value` is `model<string>("")`, not a Svelte bindable prop.
- `onChange` / `onShortcut` / `onInvalidInput` become the outputs
  `(change)`, `(shortcut)`, `(invalidInput)`; `shortcut` emits one
  `ShortcutEvent` object rather than two positional arguments.
- `class` → `className`; `readonly` → `readOnly` (the DOM's own IDL
  property name, chosen to avoid colliding with the TypeScript `readonly`
  modifier that decorates every input declaration in this catalog).
- The `children` snippet becomes a projected `<ng-template>`, queried via
  `contentChild(TemplateRef)` and typed by the `DateTimePickerIcon` marker
  directive.
- No `...restProps` spread: Angular already forwards unbound attributes
  from the host tag onto the host element with no component code.
- The once-only view/cursor seed runs inside a guarded `effect()` rather
  than synchronously at construction, because Angular signal inputs are
  not bound yet when the constructor runs.

#### Notes

- **Nothing is persisted.** Unlike the three preference helpers, this
  writes no `localStorage`: a date in a form is data, not a preference,
  and restoring a stale appointment date on a later visit would be a
  defect.
- **No time zones, no seconds, no ranges, no recurrence.** Scope and
  reasoning in `spec/index.md` §2.
- Ports to the remaining catalogs are pending. Svelte is canonical per
  `AGENTS/helpers.md`.
