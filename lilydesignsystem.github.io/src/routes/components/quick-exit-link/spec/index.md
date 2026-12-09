# QuickExitLink — spec

Added 2026-12-09 at the maintainer's request, from the catalog gap review (GOV.UK's "Exit this page"; the Australian and New Zealand "Quick exit" on family-violence services).

## Decisions

- **A link, not a button.** It goes somewhere, and it must still leave without JavaScript.
- **`location.replace`**, so Back does not return to the page. It cannot clear the rest of the history; the Known limitations say so.
- **No default safe page.** Which site is plausible depends on the country and the audience.
- **Shift three times, on by default**, as GOV.UK does: Shift is a modifier, so typing never sets it off (WCAG 2.1.4 covers character keys). Any other key, a key's repeat, or more than 5 seconds between presses starts the count again.
- **Name**: "quick exit" is the term used outside the United Kingdom too; the visible text is the consumer's.

## Verify

- `shared/quick-exit.test.ts` at 100%; each catalog's test activates the link and presses Shift three times.
