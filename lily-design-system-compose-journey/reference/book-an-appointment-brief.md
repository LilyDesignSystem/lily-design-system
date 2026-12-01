# Brief: Book an appointment (worked example)

The playbook in [SKILL.md](../SKILL.md) applied to Lily's booking example,
[`/book-an-appointment`](../../lily-design-system-svelte-sveltekit-examples/src/routes/book-an-appointment/+page.svelte),
written 2026-12-01 (tasks.md P60-T1). Pattern: [docs/patterns/book-an-appointment.md](../../docs/patterns/book-an-appointment.md).

## The brief

1. **Goal.** "I want a routine appointment with my GP surgery." Done when they have a reference and know what happens
   next.
2. **Going back.** A wrong reason, a better date, a mistyped email. Every step has Back; check your answers has a
   "Change" link per answer, which returns with the answer kept (BOOK-S2).
3. **Failure and recovery.** A missing or invalid answer: the error summary takes focus and links to the field (BOOK-S1).
   A participant leaves midway: "Start again" behind a confirmation (P57-T1). A service that does not answer and a
   session timeout are not in this example; see `/dialog-flow` for a session timeout (P58-T2).
4. **Words.** English only, written in the page. No label pack covers a booking yet, so every other language is an open
   gap, owned by the adopting service.
5. **What it can confirm.** The example sends nothing and says so; a real service says a confirmation is on its way only
   after its email service accepts it (BOOK-S3, BOOK-S3a).

## States and components

| State                      | Components                                                                                | Focus on entry            |
| -------------------------- | ----------------------------------------------------------------------------------------- | ------------------------- |
| Every step                 | `phase-banner` (prototype notice), `back-link`                                            | —                         |
| Before you start           | `warning-callout`, `inset-text`, `details`, `button`                                      | the step heading          |
| Reason                     | `step-list`, `form`, `radio-group`, `radio-input`, `text-area-input`, `character-counter` | the step heading          |
| Date and time              | `date-input`, `select`, `option`, `hint`                                                  | the step heading          |
| Your details               | `text-input`, `email-input`, `tel-input`, `checkbox-input`                                | the step heading          |
| Any step with an error     | `error-summary`, `error-message`                                                          | the error summary         |
| Check your answers         | `summary-list`, `summary-list-item`, `checkbox-input`                                     | the step heading          |
| Start again (confirmation) | `alert-dialog`                                                                            | the dialog's first button |
| Confirmation               | `success-panel`, `panel`, `status-tag`                                                    | the step heading          |

## Gaps

None needed a new component: every state is a composition of existing ones, so nothing went through the proposal form.
The open gaps are words (no booking label pack) and evidence (BOOK-S4, the screen-reader check).
