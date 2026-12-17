# Migrating from GOV.UK Frontend to Lily

_Prepared 2026-08-29 (plan P5-T4) against GOV.UK Frontend v6; refreshed 2026-12-17 against
GOV.UK Frontend v6.6.0 (released 15 October 2026) and the
[components list](https://design-system.service.gov.uk/components/), both read 2026-12-17 (see
[spec/theme](../../spec/theme/index.md) for the palette this project
tracks). This is a naming and structure map, not a compatibility
layer — Lily is not a drop-in replacement for `govuk-frontend`; see
[COMPARE.md](../../COMPARE.md)._

## How to read this table

- **govuk-frontend class** is what you're grepping for in your
  templates today.
- **Lily component** is the PascalCase name and kebab-case slug; follow
  the link to its full contract (element, ARIA, keyboard, props).
- Markup is **not** a like-for-like swap. Lily is headless: you keep
  the semantic structure and behaviour, and write the CSS yourself
  (or start from [`themes/united-kingdom-government-digital-service.css`](../../themes/united-kingdom-government-digital-service.css),
  refreshed to the v6.0.0 palette).

## Component mapping

| govuk-frontend                 | Lily component                                                                                  | Notes                                                                                                                                                                     |
| ------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accordion                      | [`AccordionNav`](../../components/accordion-nav/)                                               | Family: `AccordionNav` + `AccordionList` + `AccordionListItem`                                                                                                            |
| Back link                      | [`BackLink`](../../components/back-link/)                                                       |                                                                                                                                                                           |
| Breadcrumbs                    | [`BreadcrumbNav`](../../components/breadcrumb-nav/)                                             | Family: `BreadcrumbNav` + `BreadcrumbList` + `BreadcrumbListItem`                                                                                                         |
| Button                         | [`Button`](../../components/button/)                                                            |                                                                                                                                                                           |
| Character count                | [`TextAreaInputWithCharacterCounter`](../../components/text-area-input-with-character-counter/) | Or [`CharacterCounter`](../../components/character-counter/) beside your own field. Counts characters only: GOV.UK deprecated its `maxwords` word count in v6.6.0         |
| Checkboxes                     | [`CheckboxInput`](../../components/checkbox-input/)                                             |                                                                                                                                                                           |
| Cookie banner                  | [`CookieBanner`](../../components/cookie-banner/)                                               | Accept and reject are equal buttons, then a confirmation. Storing the choice and loading scripts stay yours (headless components own no persistence)                      |
| Date input                     | [`DateInput`](../../components/date-input/)                                                     | For a full date _picker_ (calendar dialog), see the [`date-time-picker` helper](../../AGENTS/helpers.md) instead                                                          |
| Details                        | [`Details`](../../components/details/)                                                          | Native `<details>`; see also [`Expander`](../../components/expander/) if you want a styled, non-native disclosure                                                         |
| Error message                  | [`ErrorMessage`](../../components/error-message/)                                               |                                                                                                                                                                           |
| Error summary                  | [`ErrorSummary`](../../components/error-summary/)                                               |                                                                                                                                                                           |
| Exit this page                 | [`QuickExitLink`](../../components/quick-exit-link/)                                            | Leaves for a safe site on activation or three presses of Shift. Clearing history and the safe-site address are yours. GOV.UK pattern: "Exit a page quickly"               |
| Feedback                       | [`PageFeedback`](../../components/page-feedback/)                                               | A yes or no question, then a thank-you or a follow-up. Sends nothing: recording the answer is yours. GOV.UK added Feedback in v6.5.0, in trial                            |
| Fieldset                       | [`Fieldset`](../../components/fieldset/)                                                        |                                                                                                                                                                           |
| File upload                    | [`FileUpload`](../../components/file-upload/)                                                   |                                                                                                                                                                           |
| Generic header / GOV.UK header | [`Header`](../../components/header/)                                                            | Lily's `Header` is generic; GOV.UK's crown-and-service-name branding is your CSS and markup inside it                                                                     |
| GOV.UK footer                  | [`Footer`](../../components/footer/)                                                            | Generic; branding is yours                                                                                                                                                |
| Inset text                     | [`InsetText`](../../components/inset-text/)                                                     |                                                                                                                                                                           |
| Language navigation            | —                                                                                               | **Gap as a component**: use the [`locale-picker` helper](../../AGENTS/helpers.md), which also sets `lang` and `dir`. GOV.UK added Language navigation in v6.5.0, in trial |
| Notification banner            | [`Notification`](../../components/notification/)                                                |                                                                                                                                                                           |
| Pagination                     | [`PaginationNav`](../../components/pagination-nav/)                                             | Family: `PaginationNav` + `PaginationList` + `PaginationListItem`                                                                                                         |
| Panel                          | [`Panel`](../../components/panel/)                                                              |                                                                                                                                                                           |
| Password input                 | [`PasswordInput`](../../components/password-input/)                                             |                                                                                                                                                                           |
| Phase banner                   | [`PhaseBanner`](../../components/phase-banner/)                                                 |                                                                                                                                                                           |
| Radios                         | [`RadioInput`](../../components/radio-input/)                                                   |                                                                                                                                                                           |
| Select                         | [`Select`](../../components/select/)                                                            |                                                                                                                                                                           |
| Service navigation             | [`NavigationMenu`](../../components/navigation-menu/)                                           |                                                                                                                                                                           |
| Skip link                      | [`SkipLink`](../../components/skip-link/)                                                       |                                                                                                                                                                           |
| Summary list                   | [`SummaryList`](../../components/summary-list/)                                                 | Family: `SummaryList` + `SummaryListItem`                                                                                                                                 |
| Table                          | [`Table`](../../components/table/)                                                              | Family: `Table` + `TableHead` + `TableBody` + `TableFoot` + `TableRow` + `TableTH` + `TableTD`                                                                            |
| Tabs                           | [`TabBar`](../../components/tab-bar/)                                                           |                                                                                                                                                                           |
| Tag                            | [`Tag`](../../components/tag/)                                                                  | See also [`StatusTag`](../../components/status-tag/)                                                                                                                      |
| Task list                      | [`TaskList`](../../components/task-list/)                                                       | Family: `TaskList` + `TaskListItem`                                                                                                                                       |
| Text input                     | [`TextInput`](../../components/text-input/)                                                     |                                                                                                                                                                           |
| Textarea                       | [`TextAreaInput`](../../components/text-area-input/)                                            |                                                                                                                                                                           |
| Warning text                   | [`WarningCallout`](../../components/warning-callout/)                                           |                                                                                                                                                                           |

**36 of 37 map directly (2026-12-17); 1 is a gap**: language navigation is better served by a Lily
_helper_ than a component (`locale-picker`). The five other gaps of the 2026-08-29 table (character count, cookie banner,
exit this page, feedback, textarea) are now in the catalog. GOV.UK lists Generic header and GOV.UK header as two
components; this table maps both to `Header` in one row.

### Changes upstream since the first table

Read 2026-12-17 from the [govuk-frontend releases](https://github.com/alphagov/govuk-frontend/releases):

- v6.3.0 added Generic header; v6.4.0 added the Interruption panel, a variant of Panel (map it to `Panel`), with the
  Interruption pages pattern.
- v6.5.0 added Language navigation and Feedback, both in trial.
- v6.6.0 (15 October 2026) deprecated Character count's `maxwords` option and word counting.
- v6.2.0 renamed the `govuk-drop-zone` class of File upload to `govuk-file-upload-wrapper`; v6.0.0 renamed the tag colours
  `turquoise` to `teal` and `pink` to `magenta` and removed `light-blue`. Lily's `Tag` takes no colour: map the colour
  to your own CSS.

## What Lily has that GOV.UK doesn't

Lily's catalog is 674 components (2026-12-17) against GOV.UK's 37; most
of the difference is scope GOV.UK doesn't attempt — editorial/scrollytelling
primitives, data visualisation, 188 national personal identifier
components, kanban/gantt table families. See
[COMPARE.md](../../COMPARE.md) for the honest positioning
rather than a component-count boast.

---

Lily™ and Lily Design System™ are trademarks. Not affiliated with or
endorsed by GDS or the Government Digital Service.
