# Migrating from GOV.UK Frontend to Lily

_Prepared 2026-08-29 (plan P5-T4) and updated 2026-12-17 against GOV.UK Frontend v6 (see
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

| govuk-frontend                 | Lily component                                                                                  | Notes                                                                                                                                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accordion                      | [`AccordionNav`](../../components/accordion-nav/)                                               | Family: `AccordionNav` + `AccordionList` + `AccordionListItem`                                                                                                                                                   |
| Back link                      | [`BackLink`](../../components/back-link/)                                                       |                                                                                                                                                                                                                  |
| Breadcrumbs                    | [`BreadcrumbNav`](../../components/breadcrumb-nav/)                                             | Family: `BreadcrumbNav` + `BreadcrumbList` + `BreadcrumbListItem`                                                                                                                                                |
| Button                         | [`Button`](../../components/button/)                                                            |                                                                                                                                                                                                                  |
| Character count                | [`TextAreaInputWithCharacterCounter`](../../components/text-area-input-with-character-counter/) | The count is announced once typing pauses, as GOV.UK does; the limit and the counter wording are yours. See also [`CharacterCounter`](../../components/character-counter/) to pair with your own `TextAreaInput` |
| Checkboxes                     | [`CheckboxInput`](../../components/checkbox-input/)                                             |                                                                                                                                                                                                                  |
| Cookie banner                  | [`CookieBanner`](../../components/cookie-banner/)                                               | Accept and reject buttons of equal weight, then a focused confirmation. It stores nothing and sets no cookie: saving the choice and loading scripts are yours ([AGENTS/headless.md](../../AGENTS/headless.md))   |
| Date input                     | [`DateInput`](../../components/date-input/)                                                     | For a full date _picker_ (calendar dialog), see the [`date-time-picker` helper](../../AGENTS/helpers.md) instead                                                                                                 |
| Details                        | [`Details`](../../components/details/)                                                          | Native `<details>`; see also [`Expander`](../../components/expander/) if you want a styled, non-native disclosure                                                                                                |
| Error message                  | [`ErrorMessage`](../../components/error-message/)                                               |                                                                                                                                                                                                                  |
| Error summary                  | [`ErrorSummary`](../../components/error-summary/)                                               |                                                                                                                                                                                                                  |
| Exit this page                 | [`QuickExitLink`](../../components/quick-exit-link/)                                            | A native link that replaces the history entry with your safe page, with a three-Shift shortcut on by default. Clearing drafts in `onExit` is yours                                                               |
| Feedback                       | [`PageFeedback`](../../components/page-feedback/)                                               | Yes and no buttons, then a focused response. It sends nothing: recording the answer and any follow-up form are yours                                                                                             |
| Fieldset                       | [`Fieldset`](../../components/fieldset/)                                                        |                                                                                                                                                                                                                  |
| File upload                    | [`FileUpload`](../../components/file-upload/)                                                   |                                                                                                                                                                                                                  |
| Generic header / GOV.UK header | [`Header`](../../components/header/)                                                            | Lily's `Header` is generic; GOV.UK's crown-and-service-name branding is your CSS and markup inside it                                                                                                            |
| GOV.UK footer                  | [`Footer`](../../components/footer/)                                                            | Generic; branding is yours                                                                                                                                                                                       |
| Inset text                     | [`InsetText`](../../components/inset-text/)                                                     |                                                                                                                                                                                                                  |
| Language navigation            | —                                                                                               | **Gap as a component** — use the [`locale-picker` helper](../../AGENTS/helpers.md) instead, which owns the full `lang`/`dir` application GOV.UK's pattern only markup-sketches                                   |
| Notification banner            | [`Notification`](../../components/notification/)                                                |                                                                                                                                                                                                                  |
| Pagination                     | [`PaginationNav`](../../components/pagination-nav/)                                             | Family: `PaginationNav` + `PaginationList` + `PaginationListItem`                                                                                                                                                |
| Panel                          | [`Panel`](../../components/panel/)                                                              |                                                                                                                                                                                                                  |
| Password input                 | [`PasswordInput`](../../components/password-input/)                                             |                                                                                                                                                                                                                  |
| Phase banner                   | [`PhaseBanner`](../../components/phase-banner/)                                                 |                                                                                                                                                                                                                  |
| Radios                         | [`RadioInput`](../../components/radio-input/)                                                   |                                                                                                                                                                                                                  |
| Select                         | [`Select`](../../components/select/)                                                            |                                                                                                                                                                                                                  |
| Service navigation             | [`NavigationMenu`](../../components/navigation-menu/)                                           |                                                                                                                                                                                                                  |
| Skip link                      | [`SkipLink`](../../components/skip-link/)                                                       |                                                                                                                                                                                                                  |
| Summary list                   | [`SummaryList`](../../components/summary-list/)                                                 | Family: `SummaryList` + `SummaryListItem`                                                                                                                                                                        |
| Table                          | [`Table`](../../components/table/)                                                              | Family: `Table` + `TableHead` + `TableBody` + `TableFoot` + `TableRow` + `TableTH` + `TableTD`                                                                                                                   |
| Tabs                           | [`TabBar`](../../components/tab-bar/)                                                           |                                                                                                                                                                                                                  |
| Tag                            | [`Tag`](../../components/tag/)                                                                  | See also [`StatusTag`](../../components/status-tag/)                                                                                                                                                             |
| Task list                      | [`TaskList`](../../components/task-list/)                                                       | Family: `TaskList` + `TaskListItem`                                                                                                                                                                              |
| Text input                     | [`TextInput`](../../components/text-input/)                                                     |                                                                                                                                                                                                                  |
| Textarea                       | [`TextAreaInput`](../../components/text-area-input/)                                            | A native `textarea`                                                                                                                                                                                              |
| Warning text                   | [`WarningCallout`](../../components/warning-callout/)                                           |                                                                                                                                                                                                                  |

**36 of 37 map to a component.** The one exception, language navigation, is better served by
a Lily _helper_ than a component: the `locale-picker` helper owns the full `lang` and `dir`
application that GOV.UK's pattern only sketches in markup.

## What Lily has that GOV.UK doesn't

Lily's catalog is 674 components against GOV.UK's 37; most of the
difference is scope GOV.UK doesn't attempt — editorial/scrollytelling
primitives, data visualisation, 92 national personal identifier
components, kanban/gantt table families. See
[COMPARE.md](../../COMPARE.md) for the honest positioning
rather than a component-count boast.

---

Lily™ and Lily Design System™ are trademarks. Not affiliated with or
endorsed by GDS or the Government Digital Service.
