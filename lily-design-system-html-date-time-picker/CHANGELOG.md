# Changelog

All notable changes to `@lilydesignsystem/html-date-time-picker` are
documented here. The format follows [Keep a Changelog](https://keepachangelog.com/),
and this package uses [semantic versioning](https://semver.org/).

## Unreleased

## 0.2.5 — 2026-12-29

- The code is unchanged from 0.2.4. Released straight to npm `latest`.

## 0.2.4 — 2026-12-27

- **Fixed:** Keyboard navigation now leaves browser shortcuts and input method composition alone. Alt+Down still opens the picker from the field.
- **Fixed:** Changing `inputId` updates the focused field in place. Controls from a previous render can no longer change the selection.

## 0.2.3 — 2026-12-25

- **Fixed:** Recheck pending dates when validation rules change. Closing a picker that becomes read-only or disabled prevents an open dialog from committing changes.
- **Fixed:** A cancelled form reset no longer erases an earlier accepted reset.

## 0.2.2 — 2026-12-24

- **Fixed:** a form that skips native validation (`novalidate`), or a `FormData` built by script, sent the last committed date while the field showed a refused one, and the old date while a new one was being typed. The hidden inputs now follow the field, and send nothing while its text is refused (tasks.md P98-T2).
- **Fixed:** Confirm committed today when every day was blocked, or when the first allowed day was more than a year away, and a day blocked after it was chosen. It is now `aria-disabled` and commits nothing; a distant limit is the day offered (tasks.md P98-T3).
- **Fixed:** Enter and Escape pressed while an input method composes (Japanese, Chinese, Korean) no longer commit or discard the text (tasks.md P98-T12).

## 0.2.1 — 2026-12-10

Fixed: a form reset now restores the initial date (and time zone) in the field, the element and the submitted value,
unless the reset is cancelled. Before, the field and the form's submitted value disagreed after a reset. See `spec/index.md` §5.10.

- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** a press on the calendar icon opened the dialog and closed it again at once, because opening redraws the icon and the pressed one then looked like a press outside. Only a press on the button's edge, or the keyboard, opened it (tasks.md P97-T11).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `labels.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `labels.month` and `labels.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `labels.weekNumber(week)`, the accessible name of a week cell (P97-T5). `first-day-of-week` takes 7 as Sunday beside 0 (P97-T4).

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The button now has a purely visual `<div class="date-time-picker-tooltip" role="tooltip" hidden>` sibling holding its `label` text, shown on pointer hover (hoverable, WCAG 1.4.13) or keyboard focus, dismissible with `Escape`, never shown while the dialog is open, and deliberately not linked with `aria-describedby`. New `.date-time-picker-tooltip` class hook; no new attributes or text. Spec clauses 62-67.

**Fixed: tooltip `Escape` now works wherever focus is (WCAG 1.4.13).** The `Escape` handler was on the button only, so a tooltip shown by pointer hover alone could not be dismissed. While visible, the tooltip now listens for `Escape` on the document (no `preventDefault`, no focus move); the listener is added only while visible and removed on hide, re-render and disconnect. Spec clause 68.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-html-date-time-picker` → `@lilydesignsystem/html-date-time-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-html-date-time-picker`'s last published version (`0.2.0`);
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
  never a bundled table — after an empty no-zone option. New attribute-
  mirrored property `time-zone`/`timeZone` (matching `value`), and
  property-only `timeZones`, `timeZoneLabels`, `onTimeZoneChange`
  (paired with a new `timezonechange` `CustomEvent`); the zone rides a
  hidden `{name}-time-zone` input and `data-time-zone` on the root. The
  value contract is unchanged.
- Tests §7.56–§7.61, one per new acceptance clause (87 in the package,
  352 in the catalog, all green).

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

Accessibility hardening, ported from the canonical Svelte helper's seven
changes: each fixes something a screen reader or keyboard user would
actually hit. Test count 74 → 81 (§7.49–§7.55); the §7.29–§7.31
assertions moved from `disabled` to `aria-disabled`.

#### Changed

- **Vetoed days render `aria-disabled="true"` + `data-disabled` instead
  of the `disabled` attribute.** A `disabled` button refuses focus, so
  arrowing the roving cursor across a blocked week went silent for a
  screen reader while the visible focus stayed behind on the last legal
  day — and the "exactly one tabbable day" invariant broke whenever the
  cursor sat on a vetoed day. Days stay focusable and announce as
  unavailable; activation is still refused in `#selectDay`. **CSS
  note:** `:disabled` selectors on `.date-time-picker-day` stop
  matching — target `[data-disabled]` or `[aria-disabled="true"]`.
- **Closing the dialog returns focus to the element that opened it** —
  the text field after `Alt`+`ArrowDown`, the trigger button after a
  click. It previously always went to the button, stranding keyboard
  users one Tab stop past where they were. This is the APG dialog rule.
- **Paging from the header buttons no longer steals focus into the
  grid.** `#shiftMonth` refocuses the cursor only when focus was already
  inside the grid (where the focused cell is about to be unrendered);
  a user activating "next month" now stays on "next month" and can page
  repeatedly. Grid `PageUp`/`PageDown` behaviour is unchanged.
- **Clicking anything outside the dialog closes it — including the
  component's own text field.** The dialog claims `aria-modal="true"`;
  staying open while the user edits the field behind it told assistive
  technology one thing and did another. (Previously only clicks outside
  the whole custom element closed it.)

#### Added

- **`labels.invalid`** (optional): a `role="status"` live region — class
  hook `date-time-picker-status`, present-but-empty while valid — that
  fills with the message when typed text is refused, wired to the field
  via `aria-errormessage` and appended to `aria-describedby`. Previously
  `aria-invalid` flipped with no announcement at all, so a user who had
  already blurred the field never learned their date was rejected.
- **`labels.instructions`** (optional): keyboard help rendered first
  inside the dialog — class hook `date-time-picker-instructions` — and
  referenced by the dialog's `aria-describedby`, so screen readers speak
  it once on open. The APG date-picker example ships exactly this
  affordance.
- **`Escape` in the text field discards a pending edit**, restoring the
  committed display and clearing `aria-invalid`, mirroring the dialog's
  Escape contract. The keystroke does not propagate; with no pending
  edit the key is untouched.

### Initial entry — 2026-07-28

First release. Port of the canonical Svelte helper
`@lilydesignsystem/svelte-date-time-picker` to a vanilla custom
element, following this catalog's established `<share-picker>` /
`<theme-picker>` idiom.

#### Added

- `<date-time-picker>` custom element: a text field plus an icon button
  (📅, U+1F4C5 + U+FE0E) that opens a WAI-ARIA APG Date Picker Dialog —
  a fixed six-row month grid with a full keyboard contract, optional
  time selects, optional quick-pick shortcuts, and a Confirm/Cancel/
  Clear footer.
- Observed attributes `label`, `mode`, `value`, `locale`, `min`, `max`,
  `first-day-of-week`, `minute-step`, `hour12`, `show-week-numbers`,
  `confirm-on-select`, `name`, `input-id`, `described-by`,
  `placeholder`, `disabled`, `readonly`, `required`, `class`, each with
  a mirrored camelCase property. `hour12` and `confirm-on-select` are
  tri-state (`"true"` / `"false"` / absent-means-auto), unlike this
  catalog's usual presence-based boolean convention, because their
  defaults depend on `locale` / `mode`.
- Property-only `labels`, `shortcuts`, `isDateDisabled`, `formatValue`,
  `parseInput`, `onChange`, `onShortcut`, `onInvalidInput`. Each
  callback is paired with a bubbling, composed `CustomEvent`:
  `datetimechange`, `shortcut`, `invalidinput`.
- Public methods `openDialog()`, `closeDialog(refocus?)`, and the
  overridable `renderButtonContent()` hook standing in for the `children`
  snippet the Svelte original exposes (light DOM has no `<slot>`).
- Read-only getters `open`, `dialogId`, `fieldId`.
- Civil-date arithmetic exported for consumer reuse: `pad`,
  `daysInMonth`, `formatIsoDate`, `parseIsoDate`, `toEpochDay`,
  `fromEpochDay`, `addDays`, `addMonths`, `weekdayOf`, `isoWeek`,
  `parseIsoTime`, `formatIsoTime`, `splitValue`, `joinValue`,
  `withinRange`, `firstDayOfWeekFor`, `monthMatrix`, `monthNames`,
  `numericFieldOrder`, `parseDateInput`, `parseTimeInput`,
  `nextDateTimePickerId`, and the `CALENDAR` glyph constant.
- The `#render()` / `#syncState()` split: a fixed 42-button grid built
  once and updated in place across month navigation, so paging never
  destroys the roving-tabindex focus.
- 74 vitest + jsdom cases mapped onto the spec's §7 acceptance clauses
  (§7.1–§7.48, ported clause-for-clause from the Svelte suite), plus
  coverage of the catalog idiom (attribute/property mirroring, tri-state
  boolean resolution, property-only members and their defensive copies,
  the render/sync split preserving focus and dialog state, event
  detail shapes, listener cleanup, and SSR import safety).

#### Notes

- No persistence: unlike the three preference helpers, nothing is
  written to `localStorage`. A date in a form is data, not a preference
  — the same rule `share-picker` follows for its own action.
- Civil-date arithmetic only. All date math goes through UTC epoch days,
  never a local-midnight `Date`, for the reasons in `spec/index.md` §3.
- Two deviations from the cross-framework Svelte prop table, both
  forced by the vanilla custom-element model and documented in
  `spec/index.md` §4.1 and §4.3: `hour12` / `confirmOnSelect` are
  tri-state attributes rather than plain booleans, and `labels` /
  `shortcuts` are property-only alongside the function-valued members,
  rather than JSON-encoded attributes.

---

Lily™ and Lily Design System™ are trademarks.
