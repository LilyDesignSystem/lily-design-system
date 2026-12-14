# Lily Design System™ code audit

14 December 2026 · Working tree based on `2ec7b79907` · Node 26.15.0 on macOS

**Fix the local CI receipt and date picker before the next affected release.** A failed install produced a receipt that passed verification. In the picker, a user can submit an earlier date after typing an invalid replacement, or confirm a date the application has explicitly blocked. These failures are easy to miss because the UI and the underlying data disagree.

## Recommended order

| Priority                                    | Work                                                                                                                                     | Evidence needed to close it                                                                                                    |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| P0 · Before relying on local release checks | Reject failed and incomplete CI runs. Restore a reliable baseline for `bin/test` in parallel.                                            | An interrupted or failed run cannot pass receipt verification. The repository checks pass with local coverage reports present. |
| P0 · Before releasing the picker            | Apply one validity policy to typed input, dialog confirmation and form submission.                                                       | A real form never submits a stale, vetoed or disabled value.                                                                   |
| P1 · Next fixes                             | Correct grid selection, undo, date formatting and time zones. Restore keyboard focus and listbox bounds. Fix the Gantt scheduling error. | Regression tests check actual row IDs, callback payloads, exported values, focus and schedule boundaries.                      |
| P2 · Following iteration                    | Improve locale changes, input handling, stored views, sorting, large datasets and documentation.                                         | Add the cases below to shared tests and representative framework suites. Record timings alongside correctness checks.          |

These are recommended priorities based on impact and reach. The audit covers the current checkout, including changes already in progress. It does not establish which released versions are affected.

## P0 · Release checks and form data

### 1. A failed install produces a passing CI receipt

[bin/ci](../../../bin/ci#L748) returns early if either initial install fails. The [full-run handler](../../../bin/ci#L848) still writes a receipt. The [verifier](../../../bin/ci#L606) checks the steps it finds, so an empty array passes and the missing consumer smoke test goes unnoticed.

**Reproduced in a disposable, clean Git repository.** I copied the unchanged script, used a local stand-in for `pnpm` that failed installation, and ran `bin/ci --full`. It exited 1 and wrote `clean: true` with `steps: []`. Running `bin/ci --verify-receipt` immediately afterward exited 0 and printed “clean and green”. [Swift](../../../bin/publish-swift#L38) and [Kotlin](../../../bin/publish-kotlin#L60) use this check for local publishing. The [headless](../../../bin/publish-headless#L106) and [helper](../../../bin/publish-helpers#L87) publishing scripts restrict real npm and NuGet releases to GitHub Actions. No publish was attempted.

**Fix** by invalidating the prior receipt at startup, recording the overall exit status and both installs, and comparing completed jobs against the expected set for that run. Require matching clean revisions at start and finish. Replace the receipt atomically. Test failed installs, a missing worker result, a missing consumer smoke result, a failed step, and complete cached and uncached runs. Preserve the existing rule for independently verified smoke results.

### 2. Invalid or disabled date fields still submit values

The [Svelte picker](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1469) keeps rejected text on screen and sets `aria-invalid`. The [named hidden fields](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1641) still contain the last committed date and zone. Only the visible field receives `required` and `disabled`.

| Rendered form probe                                                   | Observed result                                                                                                                                          |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start with `when=2026-03-15`, set `required`, type `2026-02-31`, blur | The field shows the rejected date and `aria-invalid="true"`. `form.checkValidity()` returns true. `new FormData(form).get("when")` returns `2026-03-15`. |
| Set `disabled` with the zone selector enabled                         | FormData includes both `when=2026-03-15` and `when-time-zone=Europe/London`.                                                                             |

**Fix** by excluding disabled, rejected and unresolved values from submission. Keep the draft visible for correction. Apply native validity with the consumer's error text and specify how submission is blocked when that text is absent. Clear the error consistently on correction, Escape, reset and dialog commit. Test both normal submission and direct FormData construction, including optional fields and submission while the editor still has focus. Extend the [existing form tests](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.test.ts#L1261).

### 3. Confirm accepts a day that the calendar refuses

[nearestSelectable](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1141) returns its original date after searching 366 days in each direction without a match. [openDialog](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1162) uses it as the selection and [commit](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1239) checks completeness only.

**Reproduced** with an empty value and `isDateDisabled={() => true}`. Opening the dialog and pressing Confirm emitted `onChange("2026-12-14")` and wrote that day to the form. The existing [veto tests](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.test.ts#L464) cover clicking a disabled day.

**Fix** by keeping the keyboard cursor separate from an optional valid selection. Start at the nearest allowed range boundary for distant bounds. Check the current limits and veto again at commit, including after props change. Test all days blocked, a minimum more than a year ahead, a newly blocked selection and time-only mode.

## P1 · Data correctness

### 4. Shift-selection follows an old position after sorting

The [grid contract](../../../lily-design-system-svelte-data-grid/spec/index.md#L223) anchors a range at the last touched row. [Svelte](../../../lily-design-system-svelte-data-grid/DataGrid.svelte#L455) and [React](../../../lily-design-system-react-data-grid/DataGrid.tsx#L900) store its numeric index.

**Reproduced in Svelte** with stable row IDs. Select A in A, B, C, D. Reverse the sort to D, C, B, A and Shift-click C. The callback reports A, D, C. The contiguous range is C, B, A. This can include the wrong records in a [selected-row export](../../../lily-design-system-svelte-data-grid/spec/index.md#L545).

Store the anchor ID and resolve its position in the current filtered order. Define a fresh anchor when the old one disappears. Test sorting, filtering, paging and clearing selection, checking the exported IDs as well as the checkbox state.

### 5. Undo can overwrite a newer value in a read-only column

In [Svelte](../../../lily-design-system-svelte-data-grid/DataGrid.svelte#L745), edit row `r` from Ann to Bea, apply the edit, then replace that row with Cam and set the column's `editable` to false. Ctrl+Z still emitted an edit for the Cam row with `value: "Ann"` and `previous: "Bea"`. A consumer that applies the callback loses Cam. [React](../../../lily-design-system-react-data-grid/DataGrid.tsx#L1153) has the same lookup pattern on inspection.

Before moving the history entry, check current editability, record identity and whether the current value matches the expected side of the edit. Provide a way to invalidate history on dataset replacement. Cover undo and redo with removed rows, changed permissions, rejected edits and concurrent updates. Keep normal controlled updates working.

### 6. Time-zone labels and UTC export disagree on clock-change days

For `00:30` in `Europe/London` on `2026-03-29` with locale `en-GB`, the shared grid formatter displayed **00:30 BST**. The UTC helper returned **00:30** and the same runtime's Intl formatter at that instant returned **GMT**. [zoneLabel](../../../shared/cell-types.ts#L308) samples noon. [zonedMinutes](../../../shared/cell-types.ts#L268) uses the supplied wall time.

Use the same resolved instant for the label, comparison and UTC export. Test both sides of each transition and the first occurrence of a repeated hour. Keep the [open question about skipped times](../../../tasks.md#L3168) separate. Also validate [bare offset fields](../../../shared/cell-types.ts#L211) before arithmetic. Both `+25:00` and `+01:90` passed `isValidTimeZone` and produced plausible clock readings.

### 7. Valid formatter options can throw during grid rendering

Calling `resolveColumn` with `type: "date"` and `dateFormat: { year: "numeric", month: "2-digit" }` threw a TypeError. The [date branch](../../../shared/cell-types.ts#L544) injects `dateStyle` alongside explicit fields. I reproduced the same conflict for a full [partial date](../../../shared/cell-types.ts#L183), [time](../../../shared/cell-types.ts#L578) and [zoned time](../../../shared/cell-types.ts#L601) with explicit hour fields.

Apply the default style only when the options contain neither a style nor explicit date or time fields. Share that decision with the [formula and rollup result formatter](../../../shared/cell-types.ts#L457). Test both forms of options and preserve partial-date precision.

### 8. Gantt marks a movable task as critical

The [backward pass](../../../shared/critical-path.ts#L134) guesses an upper bound from the lag plus a fixed margin, then searches only backward. A long closure can put the latest feasible start beyond that guess.

**Reproduction** with `lagUnit: "working-days"`, `weekends: []` and a closure from 6 through 25 January 2026. A lasts one day on 5 January. B runs from 5 January through 5 February and depends on A with `type: "s2s", lag: -1`. The result gives A zero slack and marks it critical. Moving A to 26 January leaves the finish at 5 February. Moving it to 27 January moves the finish to 26 February.

Bound the search by the project's latest feasible finish and solve the monotone constraint over the actual calendar. Compare the result against an exhaustive search on small generated calendars. Include negative lags, long closures and sparse working weeks. Validate that lag is a finite integer before the [working-day loop](../../../shared/critical-path.ts#L112).

## P1 · Keyboard access and internationalization

### 9. Responsive navigation loses keyboard focus in both directions

**Chromium, Firefox and WebKit** all moved focus to the document body in two cases. I used [the shared controller](../../../shared/overflow-navigation.ts#L76) with three 100px items and a 100px More control.

1. Focus the third link at 440px. Reduce the list to 210px. The link moves into the closed More list, where the controller tries to refocus it.
2. Focus More at 210px. Return to 440px. More disappears with focus still on it.

Move focus to More when the focused link becomes hidden, or open the disclosure and retain the link. When More disappears, focus the first link restored from overflow. Leave focus outside the navigation alone. Add both directions to browser tests alongside the [existing test for a link moving out of an open list](../../../shared/overflow-navigation.test.ts#L146).

### 10. A grid cell reports successful entry while focus stays on the cell

In the same three browsers, I focused a cell containing a disabled button followed by an enabled button and called [enterCell](../../../shared/data-grid-cells.ts#L36). It returned true and marked the cell entered. Focus stayed on the cell. The [widget query](../../../shared/data-grid-cells.ts#L7) takes the first match regardless of whether it can receive focus.

Skip disabled, hidden and inert controls. Verify focus actually moved before declaring success. Test the first control unavailable, all controls unavailable, hidden inputs, and Escape after successful entry.

### 11. A shrinking listbox can activate a missing option or throw

With active-descendant navigation and typeahead enabled, retain active index 2 while reducing the options to `["A"]`. In the [shared listbox machine](../../../shared/listbox-machine.ts#L170), Enter returned `activate: 2` and typing “a” threw `findTypeaheadMatch: from 2 is not -1 or a row of 1`. The [Svelte adapter](../../../lily-design-system-svelte-headless/components/Listbox/Listbox.svelte#L170) forwards that activation to the consumer.

Normalize the cursor against the current option count before dispatch, clear a missing active descendant and suppress activation until an option exists. Test removing the last option, replacing the list, empty results and repopulation. Run the same transitions through the [six adapters receiving this module](../../../bin/sync-shared-modules#L504).

### 12. The date-time picker rejects its own 12-hour display

With `locale="en-US"` and `mode="datetime"`, the picker displayed `Mar 15, 2026 01:30 PM`. Changing only the minutes to 31 and blurring produced an invalid field and left the submitted value at `2026-03-15T13:30`. The [splitter](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1457) passes only the final token, `PM`, as the time. I found the same expression in React, Solid, Vue, Angular, HTML and Web Components.

Parse a complete date prefix and time suffix, retaining spaces and localized day-period words. Share round-trip cases across ports. Cover midnight, noon, non-Latin digits, ISO input and a single edited minute. In the [field key handler](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1510), also guard input method composition. A synthetic Enter with `isComposing=true` and key code 229 was cancelled and committed the draft. Confirm the fix with a real input method.

## P2 · Reliability and performance

| Area                                                                                                                     | Observed behavior                                                                                                                                                                                                                                                                                                   | Recommended change and regression case                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Currency locale changes](../../../lily-design-system-svelte-headless/components/CurrencyInput/CurrencyInput.svelte#L65) | With KWD, value `1.234` and maximum 100, switching from `en-GB` to `de-DE` kept the text `1.234` and triggered the maximum error. The new parser interpreted it as 1234.                                                                                                                                            | Reformat a committed value when locale or currency changes. Preserve an unfinished draft with its original parsing context. Test both while editing and at rest.                                                  |
| [Numeric overflow](../../../shared/amount-text.ts#L106)                                                                  | 310 nines parsed as an amount of `Infinity`. Without a locale, `1e309` did too. [quantityProblem](../../../shared/form-parts.ts#L114) returned no problem for 310 nines with no bounds.                                                                                                                             | Check finiteness after conversion. Add positive and negative overflow to [shared form vectors](../../../shared/vectors/form-parts.json) and run them in Swift, Kotlin and MAUI. Native results remain unverified. |
| [Grid view persistence](../../../lily-design-system-svelte-data-grid/DataGrid.svelte#L1013)                              | With ascending and descending views stored under separate keys, switching the mounted grid from the first to the second overwrote the second sort with `none`. The restore flag is per instance.                                                                                                                    | Restore per key before saving. Test switching both ways and malformed stored data. Validate the [saved fields](../../../shared/data-grid-view-state.ts#L15) before using them.                                    |
| [Secondary sort](../../../shared/data-grid-pipeline.ts#L101)                                                             | Ascending primary values `null` and `undefined` with secondary values 2 and 1 remained in order 2, 1. Returning zero for two missing values ends comparison early.                                                                                                                                                  | Continue to the next key when both are missing. Check both directions and both null placements against the [tie rule](../../../lily-design-system-svelte-data-grid/spec/index.md#L570).                           |
| [Range aggregation](../../../shared/cell-types.ts#L389)                                                                  | `aggregateValues("range", [0, …, 199999])` threw “Maximum call stack size exceeded” because the array is spread into function arguments.                                                                                                                                                                            | Track minimum and maximum in one pass. Expect 199999 for this input and `null` for no finite numbers.                                                                                                             |
| [Time-zone changes on Cancel](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L1857)           | Changing London to Tokyo and pressing Cancel left Tokyo in FormData. The [zone contract](../../../lily-design-system-svelte-date-time-picker/spec/index.md#L603) treats the zone separately and [tests](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.test.ts#L1089) expect immediate updates. | Clarify this exception in the user guide and test Cancel and Escape. If the intended behavior is to discard the whole dialog, stage the zone with the date and document the callback change.                      |

### Measure and remove repeated work in sorting

The [text comparator](../../../shared/cell-types.ts#L486) constructs an `Intl.Collator` on every comparison. The [link](../../../shared/cell-types.ts#L520) and [select](../../../shared/cell-types.ts#L697) branches do the same. Reuse a collator per resolved column, as the person column already does. Preserve the current comparison options.

I ran [sortEntries](../../../shared/data-grid-pipeline.ts#L81) on 10,000 rows with one ascending `en-GB` text column. The value for row `i` was `String((i * 7919) % 10000).padStart(4, "0")`. After one warm-up, the existing comparator took **370.5, 342.8 and 331.8 ms**. Passing an equivalent comparator that reused one collator took **7.0 ms in each run**. All sorted ID sequences matched. This measures the local Node sort only. Add it to the [benchmark suite](../../../shared/benchmarks.bench.ts#L106) and include accented labels and numeric-looking text before changing defaults.

Two further candidates merit measurement. [Filtering](../../../shared/data-grid-pipeline.ts#L40) joins a row's cells again for each query term. Join once per row after the row predicate passes. [Gantt traversal](../../../shared/critical-path.ts#L174) removes the front of an array and searches the completed order once per node. Use a queue cursor and the remaining indegree counts. Benchmark wide dependency graphs as well as chains.

## Repository checks and missing evidence

**The current checkout fails** [bin/test](../../../bin/test#L482) **in three checks.** I reran each failing check separately.

| Check                                      | Diagnosis                                                                                                                                                                                   | Recommended action                                                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bin/generate-bootstrap-migration --check` | Only the [Bootstrap route](../../../lilydesignsystem.github.io/src/routes/migrating/from-bootstrap/+page.svelte) was reported stale. Prettier 3.10.2 also produced a table formatting diff. | Run the [generator](../../../bin/generate-bootstrap-migration#L82) with the intended locked toolchain. Review the generated diff and require a second check to pass.                 |
| `bin/check-worldwide --quiet`              | All 991 hits were under the pre-existing untracked `lily-design-system-svelte-headless/coverage/` directory.                                                                                | Add package coverage output to [ignore rules](../../../.gitignore) and [the scanner's skip list](../../../bin/check-worldwide#L37). Verify a real source violation still fails.      |
| `bin/check-crypto-inventory`               | All three hits were generated coverage HTML for Coachmark, GovernmentBanner and PopconfirmDialog.                                                                                           | Exclude coverage reports from the [source scan](../../../bin/check-crypto-inventory#L29). Keep checks for new source files. Test the checks before and after a default coverage run. |

**Prioritize live interaction tests over more static examples.** The [SvelteKit detail page](../../../lily-design-system-svelte-sveltekit-examples/src/routes/components/[slug]/+page.svelte#L33) inserts demo and variant HTML. A markup check there cannot establish the behavior of a mounted framework component. Start [P52-T2](../../../tasks.md#L2716) with overflow navigation and a mutable listbox. Add form submission and selection scenarios in the helper harnesses. Keep the existing manual [nest and rail screen-reader checks](../../../tasks.md#L3276) open.

**Remove misleading maintenance guidance.** [Example rules](../../../AGENTS/examples.md#L22) say 666 entries while [the catalog](../../../components.tsv) contains 668. [check-counts](../../../bin/check-counts#L31) passes because it misses that phrasing. Use a link to the catalog or extend the matcher. The [picker comment](../../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte#L8) also describes an older Dialog implementation. The current [modal helper](../../../lily-design-system-svelte-headless/components/Dialog/modal.ts#L22) calls `showModal()`. Update the rationale while retaining the documented mount-lifecycle distinction.

## Verification record

| Evidence                                                              | Result                                                                                                                                                                                                            |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bin/check-counts`, `bin/check-lockfiles`, `bin/check-mobile-catalog` | Passed. 668 components, 196 helper packages, 65 themes, 64 label packs and 207 manifest/lockfile pairs.                                                                                                           |
| `pnpm test` in `shared/`                                              | 2,140 passed. Two optional [openEHR and FHIR corpus tests](../../../shared/clinical-format.corpus.test.ts#L429) skipped because the corpus directories were unset.                                                |
| Vitest in the Svelte date-time picker and data grid                   | 91 and 348 passed respectively. Local port tests passed on rerun with loopback access.                                                                                                                            |
| Additional probes                                                     | Temporary Svelte/jsdom tests, direct Node calls, a disposable Git fixture and isolated Playwright pages using the shared modules in Chromium 159, Firefox 159 and WebKit 27.2. Temporary test files were removed. |

This was a targeted audit. The complete CI matrix, every framework port, native device builds, assistive technology sessions and registry contents were outside the verified scope. Findings attributed to other ports by source inspection still need runtime confirmation. For shared fixes, edit the original module, run [bin/sync-shared-modules](../../../bin/sync-shared-modules), verify its `--check` mode and rerun the affected packages. No application code, generated pages or dependency files were changed for this report.
