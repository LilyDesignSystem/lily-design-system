# CookieBanner — spec

Added 2026-12-09 at the maintainer's request, from the catalog gap review (GOV.UK and NHS cookie banners).

## Decisions

- **A `<section>` with a name**, a region landmark, not a dialog: the page stays usable before a choice.
- **Accept and reject are the same element** with the same weight. The UK ICO and the European Data Protection Board treat a harder "reject" as no consent.
- **Two confirmations**, `accepted` and `rejected`, so every catalog can show the right words without a function prop. The shown one takes focus, as GOV.UK's does, so it is read without a live region.
- **No storage.** Saving the choice, reading it on the next visit (and not rendering the banner), and loading scripts are the service's.

## Verify

- Each catalog's tests: both choices, an outside `decision`, and hide.
