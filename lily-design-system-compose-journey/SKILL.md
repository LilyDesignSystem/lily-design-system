---
name: lily-design-system-compose-journey
description: Composes a service journey (a multi-step flow such as booking, registering or applying) from existing Lily components, starting from a written brief of the user's goal, going back, failure and recovery, who supplies the words in each language, and what the service can truthfully confirm. Use when someone asks to design, prototype, plan or build a multi-page or multi-step service flow with Lily.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Compose a service journey

A playbook for turning a service idea into a flow built from Lily's catalog. It writes the brief first, maps every state
to components that already exist, and only then builds. Worked example:
[reference/book-an-appointment-brief.md](reference/book-an-appointment-brief.md). Synthetic data only, throughout.

## 1. Write the brief

Answer each question in a few plain sentences, in a file the team keeps beside the flow. Do not start building until
every answer has an owner.

1. **The user's goal**, in their words, and how they know they are done.
2. **Why they might go back**: a wrong answer, a changed mind, a question they could not answer yet. Every step needs a way
   back that keeps what they entered.
3. **Failure and recovery states**: each validation error, a service that does not answer, a session that ends, a
   participant who abandons. For each: what they see, where focus goes, and how they continue.
4. **Who supplies the words** in each locale: the service, a label pack in `shared/label-packs/`, or nobody yet. Lily
   components ship no text; an unowned string is a gap in the brief, not a default to fill in.
5. **What the service can truthfully confirm**. A confirmation says only what has happened: "Your request has been
   received", not "We have sent you an email", unless the email service has accepted the message.

## 2. Map every state to the catalog

Make a table: state, components, and where focus goes on entry.

- Find components with `bin/list-components-as-kebab-case` and `components.tsv`; read each one's `components/{slug}/AGENTS.md`
  for its contract, keyboard and "When not to use".
- Prefer composition: the patterns in `AGENTS/components.md` (form, field and input; error summary; summary card;
  conditional question; patient banner) are not components and need none.
- Steps: `step-list`. Errors: `error-summary` with each link's `href` the `id` of its field, plus `error-message`.
  Review: `summary-list` with a "Change" link per answer. Outcome: `success-panel` or `panel`, in honest words.
- A research prototype says so: `phase-banner`, asking for made-up details, and a way to start again behind a confirmation
  (`alert-dialog`).

## 3. A gap goes through the proposal form

If a state needs something no component or pattern covers, do not invent a one-off. Write it up with
`.github/ISSUE_TEMPLATE/component-proposal.yml` (slug, purpose, the user behaviour, what you considered) and ask the
maintainer before opening the issue; filing is public. Most "gaps" turn out to be a composition.

## 4. Build and prove it

1. Build in the SvelteKit example app first (`lily-design-system-svelte-sveltekit-examples/src/routes/`), then port.
2. Give each scenario in the brief a stable name and a Playwright test whose title carries it, as `[BOOK-S1]` does in
   `e2e/book-an-appointment.spec.ts`. Show each test fails with its behaviour removed, then passes.
3. Record what a test cannot show: a screen-reader listening check (`docs/screen-reader-session.md`), and anything only
   the adopting service can evidence. See "Scenarios and their evidence" in `docs/patterns/book-an-appointment.md`.
4. Check the validation, change-answer and confirmation states by keyboard, at 320px, and with axe.

## Rules

- Binding: `AGENTS/accessibility.md`, `AGENTS/internationalization.md`, `AGENTS/components.md`, `AGENTS/examples.md`.
- No real personal data, ever, in a brief, fixture or test.
- Persistence, routing and hosting are the service's; a single-route example says what a real service needs instead
  (`docs/patterns/book-an-appointment.md`, "Why one route, not five").
