# Changelog — DateTimePicker (Vue)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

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

Fixed: a form reset now restores the initial date (and time zone) in the field, the model and the submitted value,
unless the reset is cancelled. Before, the field and the form's submitted value disagreed after a reset. See `spec/index.md` §5.10.

- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `labels.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `labels.month` and `labels.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `labels.weekNumber(week)`, the accessible name of a week cell (P97-T5). `firstDayOfWeek` documents and tests 7 as Sunday beside 0 (P97-T4).

## 0.2.2 — 2026-11-06

- Depends on `vue-headless` ^0.8.0.

## 0.2.1 — 2026-11-05

- Depends on `vue-headless` ^0.7.0.

## 0.2.0 — 2026-10-04

**Added: hover/keyboard-focus tooltip (minor, additive).** A new
`<div class="date-time-picker-tooltip" role="tooltip">` sits right after the calendar trigger button, always in the DOM and `hidden` at rest, holding the button's existing `label` text (no new props, no new English text). It is shown while the pointer is over the button or the tooltip (hoverable), or while the button has keyboard focus (`:focus-visible`); `Escape` on the button dismisses it without moving focus; it is never shown while the dialog is open. Not linked with `aria-describedby` (it would duplicate the `aria-label`). New class hook `.date-time-picker-tooltip`; styling is the theme CSS's. Spec clauses §7.62–§7.67.

**Fixed: tooltip `Escape` now works wherever focus is (WCAG 1.4.13).** While the tooltip is visible a document `keydown` listener dismisses it on `Escape`, so a hover-only tooltip (focus elsewhere) is dismissable too; added only while visible, removed on hide/unmount. Spec clause §7.68.

## 0.1.2 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/vue-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
vue-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the vue example app's picker e2e tests failed against the published
packages, and confirmed by forcing vue-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.1 — 2026-09-21

**Internal refactor: the trigger button now depends on
`@lilydesignsystem/vue-headless`'s `IconButton` instead of hand-rolling
one.** No change to the public API, rendered markup, or keyboard
contract — the full existing test suite passes unchanged. The dialog and calendar grid stay self-contained, deliberately: headless `Dialog` renders `v-if="open"<dialog ...>`, unmounting the element on close, which would invalidate `dialogEl` and every ref this component keeps across opens and would change the documented markup contract (`:hidden="open ? undefined : true"`, element always present) to "absent when closed." It also brings no real modal guarantee — `Dialog` sets the `open` attribute declaratively rather than calling `.showModal()`, so composing it would not actually trap focus or render to the top layer, the two things this component's own hand-rolled focus trap exists to provide. The calendar grid is bespoke civil-date business logic with no generic headless equivalent.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-vue-date-time-picker` → `@lilydesignsystem/vue-date-time-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-vue-date-time-picker`'s last published version (`0.2.0`);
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
  never a bundled table — after an empty no-zone option. New prop
  `timeZone` (two-way bindable via `v-model:timeZone`, same
  internal-source-of-truth idiom as `value`), `timeZones`,
  `timeZoneLabels`; the zone rides a hidden `{name}-time-zone` input
  and `data-time-zone` on the root. The value contract is unchanged.
- Tests §7.56–§7.61, one per new acceptance clause (73 in the package,
  315 in the catalog, all green).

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

Accessibility hardening ported from the Svelte canonical: seven changes,
each fixing something a screen reader or keyboard user would actually
hit. Test count 60 → 67 (§7.49–§7.55); the §7.29–§7.31 assertions moved
from `disabled` to `aria-disabled`.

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
  technology one thing and did another. (The outside-click listener now
  tests against the dialog and the trigger button, not the whole root.)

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

Initial release. A direct port of the canonical
[`@lilydesignsystem/svelte-date-time-picker`](../lily-design-system-svelte-date-time-picker/)
0.1.0, the fifth Lily helper and the first form-value helper in this
catalog — the three `*-picker` siblings own a preference lifecycle and
`share-picker` owns an action; this one owns a form value, and, like
`share-picker`, applies nothing to the document and persists nothing.

#### Added

- Headless Vue 3 control for collecting a **date**, a **time**, or
  **both**: a typeable text field plus an icon button (📅 U+1F4C5 +
  U+FE0E) that opens a WAI-ARIA APG Date Picker Dialog with a full
  keyboard contract.
- Locale-correct by construction: month names, weekday names, first day
  of week, numeric field order, 12- vs 24-hour clock, and AM/PM names all
  come from `Intl`, overridable by prop, never from a baked-in table.
- Civil-date arithmetic through UTC epoch days — never local-midnight
  `Date` construction — exported alongside the component for consumers
  wiring `min`, `max`, `shortcuts`, or `isDateDisabled`.
- `min` / `max` / `isDateDisabled` constrain selection; a blocked day
  renders `disabled` but the keyboard cursor can still cross it.
- `shortcuts` for quick-pick buttons, using calendar-month arithmetic
  (`addMonths`), not a fixed day count.
- Typed input resolves ISO → locale-ordered numerics → written month
  names, with `parseInput` to override; unparseable or out-of-range text
  is marked `aria-invalid` and emits `invalidInput` rather than being
  silently snapped to a nearby legal date.
- A real focus trap inside the dialog — `aria-modal="true"` is a promise
  the browser does not enforce on its own.
- Fixed six-row month grid, so the footer's Confirm button never moves
  vertically as the user pages.
- `mode="time"` and `mode="datetime"`, with `minuteStep` and `hour12`.
- `showWeekNumbers` for a real ISO-8601 week column.
- `value` is two-way bindable via `v-model:value`, matching `theme-picker`
  and `locale-picker` — an internal `current` ref keeps the control
  working both controlled and uncontrolled.
- The Svelte canonical's `onChange` / `onShortcut` / `onInvalidInput`
  callback props are `change` / `shortcut` / `invalidInput` emitted
  events here (`@invalid-input` in templates).
- The default scoped slot replaces the trigger's glyph and receives
  `SlotArgs` (aliased as `ChildArgs`, matching `theme-picker` and
  `text-size-picker`'s naming).
- `DateTimePicker.test.ts` — vitest cases under jsdom + `@vue/test-utils`,
  one or more per numbered `spec/index.md` §7 clause (48 clauses,
  §7.1–§7.48 with some gaps, mirroring the Svelte suite's numbering), plus
  two Vue-idiom cases for `v-model:value` round-tripping and the scoped
  slot.
- `docs/accessibility.md`, `examples/basic.vue`, `examples/nhs-booking.vue`,
  and this file.

#### Framework deviations from the Svelte canonical

All idiomatic rather than behavioural — the contract in `spec/index.md`
§5–§9 is identical to the Svelte side.

- `bind:value` becomes `v-model:value` (prop `value` + `update:value`
  event), matching `locale-picker` / `theme-picker` rather than
  `share-picker` (which has no bindable value, being an action helper).
- `onChange` / `onShortcut` / `onInvalidInput` callback props become
  `change` / `shortcut` / `invalidInput` emitted events.
- The `children` snippet becomes the **default scoped slot**; `ChildArgs`
  is exported as an alias of the primary type `SlotArgs`.
- `$bindable` + `$state` + `$derived` become `ref` + `computed` +
  `withDefaults(defineProps<Props>(), {...})`.
- `$effect` (the one-shot "seed today, then anchor the view" effect)
  becomes `onMounted`.
- `queueMicrotask(() => focusX())` becomes `await nextTick(); focusX();`
  inside async functions, called from the template through small
  synchronous void-safe wrapper functions (`onTriggerClick`,
  `onPreviousMonthClick`, `onShortcutClick`, …) rather than inline in
  `@click` — an async handler returning a promise from a template
  expression is a floating promise under a strict lint config.
- `...restProps` spread becomes Vue's automatic `$attrs` fall-through onto
  the single root element — no explicit spread needed.
- Explicit `'true'` / `'false'` string ternaries for `aria-expanded` /
  `aria-selected`, and `:hidden="open ? undefined : true"` for the
  dialog's `hidden` attribute — the same convention as every sibling
  helper in this catalog.

#### Not undone from the Svelte canonical

- Civil dates via epoch-day arithmetic, never local-midnight `Date`
  construction.
- The real focus trap.
- Pending state kept separate from the committed value.
- `el?.focus?.()` / `el?.scrollIntoView?.()` guarding the method, not only
  the element — jsdom implements neither, and an unguarded call throws
  inside a keydown handler where a green suite never sees it.
- The six required label keys (`previousYear`, `previousMonth`,
  `nextMonth`, `nextYear`, `confirm`, `cancel`) with no English default.
- The fixed six-row grid.
- No persistence: unlike the three preference helpers, nothing is written
  to `localStorage`.

---

Lily™ and Lily Design System™ are trademarks.
