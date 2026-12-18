# A worked hazard log

Seven hazards of an assembled clinical screen, worked through, so a clinical safety lead can see where Lily's part ends. It is an
**example to adapt, not a safety case**: no clinician has reviewed it, nothing here scores a likelihood or severity, and every
owner is for your organisation to name. The people and records are invented.

Lily is a component library. In England, NHS guidance separates the manufacturer's clinical risk management from the deploying
organisation's
([clinical risk management standards](https://digital.nhs.uk/services/clinical-safety/clinical-risk-management-standards)), and
shows how a hazard is passed to an adopting team
([an example](https://digital.nhs.uk/services/booking-and-referral-standard/clinical-safety)). Other countries have their own
rules: check yours.

The ids are in the [requirements register](../../spec/healthcare-ui/requirements.md). Its `tested` means a test cites the id; read
the test, and check that it ran against the package version you install.

## 1. An action is taken on the wrong patient

| Part                | Content                                                                                                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hazardous situation | Two people with similar names are open, and the clinician acts on the one they did not mean.                                                                                                         |
| Lily control        | The patient banner pattern: two identifiers, nothing truncated at 320 pixels, allergies never blank (HC-B1, HC-B2, HC-B3). An age is refused for a partial birth date (HC-F16).                      |
| Host dependency     | The banner is on every screen that acts, is the record the action is sent to, and changes with it. A draft stays with its patient. The service checks the patient again when it receives the action. |
| Evidence            | The banner's browser tests; `/handover` in the SvelteKit examples, where a draft stays with its patient. No session with a clinician has been run.                                                   |
| Residual risk       | A person can read the banner and still act on habit. Limiting how many records are open has not been shown to help (HC-X2).                                                                          |
| Owner               | Named by the deploying organisation                                                                                                                                                                  |

### Evidence record: choosing a patient from a search

One recorded run of the part of hazard 1 where a person is picked from a list, two with the same name and date of birth
included. It is evidence about an **example application**, not about your service or about a published package.

| Field         | Record                                                                                                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Journey       | `/find-patient`, search, open a result, reload, go back; then `/patient-summary`, in the SvelteKit examples                                                                                     |
| Control       | Each result's link names the person and their NHS number and carries an opaque key; the summary resolves the key before it shows anything, and a key that names no one shows no patient         |
| Commit        | The control: `5c5cd7d4d` (2026-11-26). The run: `58eb47f4b`                                                                                                                                     |
| Test          | `lily-design-system-svelte-sveltekit-examples/e2e/clinic-pages.spec.ts`, "find a patient": one test for each result row; with the switching and late-answer tests in `healthcare-pages.spec.ts` |
| Date          | 2026-12-05                                                                                                                                                                                      |
| Browsers      | Playwright 1.65.1: Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2, on macOS 27.2.1                                                                                                           |
| Locale        | Playwright's default, `en-US`; the pages are in English                                                                                                                                         |
| Result        | Passed in all three                                                                                                                                                                             |
| Planted fault | The summary made to open the first patient whatever the key: six of the seven result tests failed in Chromium on the NHS number (the seventh is the first patient)                              |
| Not covered   | Other example applications, other locales and right-to-left, a real record system, and any action taken after the record is open                                                                |

**By hand, recorded separately.**

| Who                                                     | Observation      |
| ------------------------------------------------------- | ---------------- |
| A registrar telling two people with one name apart      | Not yet observed |
| A screen-reader user choosing between the same two rows | Not yet observed |

## 2. A withdrawn result is read as current

| Part                | Content                                                                                                                                                                                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hazardous situation | A laboratory withdraws a result, and the screen still shows its value or flag as if it stood.                                                                                                                                                                                                                                        |
| Lily control        | `observation-view` shows only the words for an `entered-in-error` result, and drops its flag, range and meter (HC-C13); a result with no words for its status shows no value (HC-C14); a masked one leaves no flag (HC-C12).                                                                                                         |
| Host dependency     | The status reaches the screen, promptly; the words are translated; `showWithdrawn` is used only in a history view; a restricted value is withheld before it is sent. Who follows up is decided by the service.                                                                                                                       |
| Evidence            | The tests the register cites, in eight web runtimes, Swift and Kotlin, transitions included. The spoken order has not been confirmed with a screen-reader user. The [transitions](../../spec/healthcare-ui/transitions.md) HC-T1 to HC-T4, from one mounted component, run in Svelte, React, Vue, Solid, Angular and Web Components. |
| Residual risk       | A value already copied, printed or remembered is not recalled. An older package version shows the value: check yours.                                                                                                                                                                                                                |
| Owner               | Named by the deploying organisation                                                                                                                                                                                                                                                                                                  |

## 3. A handover is believed delivered when it was not

| Part                | Content                                                                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hazardous situation | The screen says a handover was sent; nobody received it, and nobody acts.                                                                                                                                          |
| Lily control        | None over delivery: Lily sends nothing. The example is a labelled rehearsal that cannot submit, and lists the states a delivering service must tell apart.                                                         |
| Host dependency     | Pending, delivered, failed, unknown and accepted are different states with a named destination; the draft is kept until delivery is confirmed; a retry says it may arrive twice; there is a fallback by telephone. |
| Evidence            | `/handover` and its browser tests: nothing is announced as sent, and no field value reaches a URL, with and without its script.                                                                                    |
| Residual risk       | Delivered is not read, and read is not acted on.                                                                                                                                                                   |
| Owner               | Named by the deploying organisation                                                                                                                                                                                |

## 4. A record list says "none known" beside an entry

| Part                | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hazardous situation | The status of an allergy, medicine or problem list is wrong or stale, the screen reads "none known", and an entry in it is missed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Lily control        | The entry stays, your words for the conflict replace the status words, and the list is marked `conflict` (HC-C17).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Host dependency     | Pass `conflictLabel`, translated; in Svelte, React, Vue, Solid and Angular pass `entryCount` too, so server HTML and a print say the conflict; find out why the status and the entries disagree.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Evidence            | The tests the register cites. Before the script runs, server HTML meets the rule in Svelte, React, Vue, Solid and Angular only when `entryCount` is passed, as their server tests show; without it the status is shown as given. Web Components write the status words from their script. Blazor's lists count their own items in a static server render too; until 2026-12-18 its `InternationalPatientSummarySection` did not, and printed "none known" above the list. The decision to show both has not been confirmed by a clinical safety lead. The [transitions](../../spec/healthcare-ui/transitions.md) HC-T6 and HC-T7: an entry then none known, and another patient with none known, from one mounted component, run in Svelte, React, Vue, Solid, Angular and Web Components. |
| Residual risk       | A reader sees the contradiction and still trusts the status, or reads the server HTML.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Affected releases   | Svelte, React, Vue and Nunjucks 0.9.0 to the fix, Angular and Web Components 0.10.0 on, Solid 0.1.0 on. Fixed in the releases below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Owner               | Named by the deploying organisation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## 5. An override reason is recorded against another alert

| Part                | Content                                                                                                                                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hazardous situation | A clinician chooses a reason, the alert is replaced, and the reason is submitted for the new one.                                                                                                                                                                    |
| Lily control        | `decision-support-card` never submits the reason chosen for another alert; `cardId` names the alert (HC-C15).                                                                                                                                                        |
| Host dependency     | Give each alert its own `cardId`; check on the server that the reason is one that alert offers.                                                                                                                                                                      |
| Evidence            | The tests the register cites. The [transitions](../../spec/healthcare-ui/transitions.md) HC-T8 to HC-T10: a new card, a reason no longer offered, and the same card again, from one mounted component, run in Svelte, React, Vue, Solid, Angular and Web Components. |
| Residual risk       | A wrong but offered reason, chosen by habit.                                                                                                                                                                                                                         |
| Affected releases   | The same starting versions as hazard 4, Nunjucks apart.                                                                                                                                                                                                              |
| Owner               | Named by the deploying organisation                                                                                                                                                                                                                                  |

## 6. A blank label hides that a result is preliminary

| Part                | Content                                                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hazardous situation | A status label of spaces is treated as words, and a preliminary result shows with no warning.                                                                                                                                  |
| Lily control        | A label with no letter or number is not words, and the value is not shown (HC-C14).                                                                                                                                            |
| Host dependency     | Supply real, translated words for every status.                                                                                                                                                                                |
| Evidence            | The tests the register cites. The [transitions](../../spec/healthcare-ui/transitions.md) HC-T5: words gone blank four ways and back, from one mounted component, run in Svelte, React, Vue, Solid, Angular and Web Components. |
| Residual risk       | Words that are there but wrong or misleading.                                                                                                                                                                                  |
| Affected releases   | The same starting versions as hazard 4.                                                                                                                                                                                        |
| Owner               | Named by the deploying organisation                                                                                                                                                                                            |

## 7. A partial date is shown as another month or year

| Part                | Content                                                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hazardous situation | In a locale with another calendar, "January 2026" is converted and read as a month that does not match the record.                                                                                                              |
| Lily control        | `formatPartialDate` keeps the Gregorian calendar and names the era where a year or month falls in two of the locale's (HC-F9).                                                                                                  |
| Host dependency     | Do not convert a partial date yourself; say which calendar a full date is in where it matters.                                                                                                                                  |
| Evidence            | The tests the register cites; and from the published packages on 2026-12-05, `formatPartialDate("2026-01", "fa-IR")` gave the Persian month Dey 1404 in Svelte 0.13.1 and Solid 0.4.1, and January 2026 CE in 0.14.0 and 0.5.0. |
| Residual risk       | A reader who expects their own calendar misreads the era.                                                                                                                                                                       |
| Affected releases   | Svelte, React and Vue from 0.11.0, Angular from 0.12.0, Solid from 0.1.0.                                                                                                                                                       |
| Owner               | Named by the deploying organisation                                                                                                                                                                                             |

### Which releases hold the fixes for hazards 4 to 7

First fixed: Svelte, React and Vue 0.14.0, Angular and Web Components 0.16.0, Nunjucks 0.13.0, Solid 0.5.0, and
`LilyDesignSystem.Blazor.Headless` 0.12.0. On 2026-12-05 the published npm and NuGet packages were read: the fixed versions
carry the new names (`conflictLabel`, `cardId`, the word test) and the versions before do not. Nunjucks has no `cardId`.
That is a reading of the files, not a run, except for the date example above. React 0.13.1 and Web Components 0.15.1 were run
with the faults on 2026-11-25. Alpine was not checked, and which Blazor version first had each fault was not established.

**On 2026-12-05 npm's `latest` tag still named the affected versions** (Svelte, React and Vue 0.13.1, Angular and Web
Components 0.15.1, Nunjucks 0.12.0, Solid 0.4.1), with the fixes under `next`. **Read again on 2026-12-18, `latest` names
fixed versions**: Svelte 0.23.0, React and Vue 0.17.0, Angular and Web Components 0.19.0, Nunjucks 0.15.0, Solid 0.8.0. An
application that pinned an older version keeps it until you change the pin: check the version you install.

Svelte's `entryCount` (hazard 4, before the script runs) is in 0.23.0 for `AllergyRecordList` and `MedicationRecordList`.
For the other five record lists and `InternationalPatientSummarySection`, and for all eight in React, Vue, Solid and Angular, it
is written and not yet released; nor is the Blazor section's fix.

## Where each hazard stands for Svelte 1.0

Read on 2026-12-18 for tasks.md P87-T7. "Closed" means Lily's own part is written and tested; it never means the hazard is gone
from your service. The reasons for accepting what is left are **proposed, not accepted**: that is for the maintainer, with a
clinical safety lead, and neither has signed it.

| Hazard                        | Lily's part in Svelte               | What is left                                                                                                        | Proposed reason to accept it for 1.0                                                                     |
| ----------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1. Wrong patient              | Closed in the pattern and its tests | No session with a clinician                                                                                         | The banner is a composition the application assembles; only its own users can show it works              |
| 2. Withdrawn result           | Closed                              | The spoken order is not confirmed with a screen-reader user                                                         | None proposed: P87-T9 does this first                                                                    |
| 3. Handover not delivered     | None: Lily sends nothing            | All of it                                                                                                           | Delivery belongs to the service                                                                          |
| 4. "None known" with an entry | Closed when `entryCount` is passed  | Without `entryCount`, server HTML says the status as given; showing both is not confirmed by a clinical safety lead | The list cannot count its entries on the server, so the application must; the guide and the types say so |
| 5. Override reason            | Closed                              | A wrong but offered reason                                                                                          | The choice is the clinician's; the server checks it was offered                                          |
| 6. Blank label                | Closed                              | Misleading words                                                                                                    | The words are the application's                                                                          |
| 7. Partial date               | Closed                              | A reader expects another calendar                                                                                   | The era is named where two could apply                                                                   |

---

Lily™ and Lily Design System™ are trademarks.
