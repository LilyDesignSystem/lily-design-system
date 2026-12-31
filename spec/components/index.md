# Components

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily™ defines a canonical catalog of 674 components in a single tab-separated file (`components.tsv`), each named and shaped by deterministic suffix-to-HTML-element and compound-name rules, composed via stable parent/child patterns, and documented per component through a fixed fourteen-section contract.

## Scope

This topic is the single reference for the Lily component catalog and its naming, composition, and documentation rules. It covers:

- The canonical catalog (`components.tsv`) and how to query it.
- The suffix → HTML element mapping that fixes each component's root tag.
- The compound component name patterns (`*Bar`/`*BarButton`, `*List`/`*ListItem`, etc.).
- The composition patterns that snap components together (Form, Grail layout, Navigation, Table).
- The per-component documentation contract: required files and the fourteen-section `index.md` order, quality standards, and the example-app demo strategy.

Out of scope here: the headless implementation contract ([headless](../headless/index.md)), accessibility rules ([accessibility](../accessibility/index.md)), i18n rules ([internationalization](../internationalization/index.md)), theming ([theme](../theme/index.md)), example apps ([examples](../examples/index.md)), and the helper composition templates ([helpers](../helpers/index.md)).

## Principles and rules

- **One canonical source.** `components.tsv` is authoritative. `AGENTS/components.md` and `index.md` mirror it; the per-framework implementations and per-component docs derive from it. Never maintain a second copy of the catalog.
- **Deterministic markup.** A component's root HTML element is fixed by its slug suffix (see the mapping table). The canonical HTML tag for each component is also recorded in `components/{slug}/AGENTS.md` under "HTML tag" as the single source of truth.
- **Semantic HTML first.** Choose the most specific element (`<button>`, `<dialog>`, `<nav>`, `<figure>`, `<table>`, …) before reaching for `<div>` or `<span>`. ARIA augments only where native semantics fall short.
- **Stable contracts.** Slugs, PascalCase names, base classes, and inner sub-classes are stable across versions. Consumers rely on them; do not rename or remove between versions.
- **Consistent voice.** All 608 component docs follow the same fourteen-section order and the same headless, framework-agnostic, i18n-clean voice.
- **Count is exact.** The catalog holds exactly 674 components. Any change to the count is a catalog change that must propagate across all 8 headless libraries, the 7 example apps and the generated registries.

## The canonical catalog

The catalog lives in [`components.tsv`](../../components.tsv) at the repo root: 583 tab-separated rows, three columns per row:

```
slug    PascalCaseName    description
```

For example:

```
accordion-checkbox    AccordionCheckbox    a checkbox option that reveals an accordion panel when checked
accordion-link        AccordionLink        an accordion link
accordion-list        AccordionList        an accordion ordered list of list item components
```

- **slug** — kebab-case identifier (e.g., `breadcrumb-list-item`), used for directory names, CSS class hooks, and route paths.
- **name** — PascalCase identifier (e.g., `BreadcrumbListItem`), used for component symbols in every framework.
- **description** — one-sentence summary; the same sentence opens each component's `index.md`.

**Mirrors.** [`AGENTS/components.md`](../../AGENTS/components.md) carries the naming/mapping/composition rules (but points to the TSV for the listing); [`docs/catalog.md`](../../docs/catalog.md), written by `bin/generate-registries`, links every entry. What each library ships, and what it leaves out, is in [spec/frameworks](../frameworks/index.md).

**Querying the catalog.** Use the `bin/` tools rather than re-parsing the TSV by hand:

- [`bin/list-components-as-kebab-case`](../../bin/list-components-as-kebab-case) — one slug per line.
- [`bin/list-components-as-pascal-case`](../../bin/list-components-as-pascal-case) — one PascalCase name per line.

See the [tooling](../tooling/index.md) topic for the full script inventory.

**Category overview.** The catalog spans ~60 functional groups: accordion, action, alert/dialog, avatar, banner/callout, breadcrumb, button, calendar, card, chart, chat, code, color, container/layout, contents, data table, date/time, description/summary lists, drawer/sheet/panel, editorial, emoji, email/tel, error/validation, feature flags, file, footer/header, form, gantt, go-to, grail layout, government, healthcare identifiers, hero/mockup/pictogram, interactive controls, kanban, list patterns, measurement, media, menu, notification/toast, overlay, pagination, password/PIN, picker/rating, progress, radio/checkbox, scroll/resize, search/combobox, section navigation, semantic entities, special text, statistic, step/tour/task list, table, tabs, theme, timer, toolbar/taskbar, tree, editable, currency/number/URL, and miscellaneous. The TSV is authoritative for exact membership and counts.

The most recent batches (May 2026) added national personal identifier components (now 92 components / 46 identifier types × `-input` + `-view` across 30+ countries, grown from the initial 80/40 shipped with 0.2.0) plus five discourse/medical components (`question`, `answer`, `addressograph-box`, `barcode-image`, `draft`); `qr-code` was renamed `qr-code-image`. See [national-identifiers](../national-identifiers/index.md) for the identifier set.

## Suffix → HTML element mapping

The slug suffix fixes the root HTML element. This is the canonical mapping:

| Suffix        | Element      | Example                                                      |
| ------------- | ------------ | ------------------------------------------------------------ |
| `article`     | `<article>`  |                                                              |
| `aside`       | `<aside>`    | GrailLayoutLeftAside, GrailLayoutRightAside                  |
| `button`      | `<button>`   | Button, ToggleButton, SwitchButton                           |
| `dialog`      | `<dialog>`   | Dialog, AlertDialog, FileDialog                              |
| `div`         | `<div>`      | PinInputDiv, PasswordInputOrTextInputDiv                     |
| `fieldset`    | `<fieldset>` | Fieldset                                                     |
| `figure`      | `<figure>`   | Figure                                                       |
| `footer`      | `<footer>`   | Footer                                                       |
| `header`      | `<header>`   | Header                                                       |
| `input`       | `<input>`    | TextInput, DateInput, EmailInput                             |
| `kbd`         | `<kbd>`      | Kbd                                                          |
| `mark`        | `<mark>`     | Mark                                                         |
| `list`        | `<ol>`       | CheckList, TaskList (DoList/DontList use `<ul>`)             |
| `list-item`   | `<li>`       | CheckListItem, TaskListItem                                  |
| `main`        | `<main>`     | GrailLayoutCenterMain                                        |
| `meter`       | `<meter>`    | Meter                                                        |
| `nav`         | `<nav>`      | BreadcrumbNav, TreeNav                                       |
| `option`      | `<option>`   | Option, ThemeSelectOption                                    |
| `picker`      | `<div>`      | ColorRadioGroup, FiveStarRatingRadioGroup                    |
| `picture`     | `<picture>`  | Picture                                                      |
| `progress`    | `<progress>` | Progress                                                     |
| `select`      | `<select>`   | Select, ThemeSelect                                          |
| `span`        | `<span>`     | Flair, Character                                             |
| `table`       | `<table>`    | Table, DataTable, CalendarTable                              |
| `table-head`  | `<thead>`    | TableHead, DataTableHead, CalendarTableHead, KanbanTableHead |
| `table-body`  | `<tbody>`    | TableBody, DataTableBody, CalendarTableBody, KanbanTableBody |
| `table-foot`  | `<tfoot>`    | TableFoot, DataTableFoot, CalendarTableFoot, KanbanTableFoot |
| `table-row`   | `<tr>`       | TableRow, DataTableRow, CalendarTableRow, KanbanTableRow     |
| `table-th`    | `<th>`       | TableTH, DataTableTH                                         |
| `table-td`    | `<td>`       | TableTD, DataTableTD                                         |
| `table-thead` | `<thead>`    | GanttTableThead (gantt-table only)                           |
| `table-tbody` | `<tbody>`    | GanttTableTbody (gantt-table only)                           |
| `table-tfoot` | `<tfoot>`    | GanttTableTfoot (gantt-table only)                           |
| `table-tr`    | `<tr>`       | GanttTableTr (gantt-table only)                              |

Note the two table dialects: most table families use the `-head`/`-body`/`-foot`/`-row`/`-th`/`-td` suffixes, while the Gantt family uses HTML-name suffixes (`-thead`/`-tbody`/`-tfoot`/`-tr`) directly.

## Component name patterns

Compound components follow stable name patterns. The PascalCase prefix is shared; the suffix marks the part.

- **`*Bar` + `*BarButton`** — ActionBar/ActionBarButton, MenuBar/MenuBarButton, TabBar/TabBarButton, TaskBar/TaskBarButton, ToolBar/ToolBarButton.
- **`*Group` + `*GroupItem`** — SegmentGroup/SegmentGroupItem.
- **`*Guide`-style tour** — Tour/TourList/TourListItem.
- **`*List` + `*ListItem`** — CheckList, CollectionList, ContentsList, DescriptionList, DocumentList, DoList, DontList, IconList, PaginationList, SectionList, StepList, SummaryList, ValidationList (each with its `*ListItem`).
- **`*Nav` + `*List` + `*ListItem`** — AccordionNav, BreadcrumbNav, ChatNav, ContentsNav, PaginationNav, SectionNav, TreeNav (each with its `*List` and `*ListItem`).
- **`*Select` + `*SelectOption`** — ThemeSelect/ThemeSelectOption.
- **`*Menu` + `*MenuItem`** — Menu/MenuItem, ContextMenu/ContextMenuItem.
- **`*Input` + `*Link`** — TelInput/TelLink, EmailInput/EmailLink.
- **`*Input` + `*View`** — PostalCodeInput/PostalCodeView, MeasurementInstanceInput/MeasurementInstanceView, and the national-identifier `*-input`/`*-view` pairs.
- **`*Picker` + `*PickerButton`** — ColorRadioGroup, FiveFaceRatingRadioGroup, FiveStarRatingRadioGroup, NetPromoterScoreRadioGroup, RedAmberGreenRadioGroup, RedOrangeYellowGreenBlueRadioGroup, ThemeSelect (each with its `*PickerButton`).
- **`ContainerWith*`** — ContainerWithFixedWidth, ContainerWithFluidWidth.
- **Table sub-elements** (`*TableHead`/`*TableBody`/`*TableFoot`/`*TableRow`/`*TableTH`/`*TableTD`) — Table, CalendarTable, DataTable, KanbanTable.
- **Gantt sub-elements** (HTML names directly: `*TableThead`/`*TableTbody`/`*TableTfoot`/`*TableTr`/`*TableTH`/`*TableTD`) — GanttTable.

## Composition patterns

Small components snap into larger patterns. Canonical templates also live in [`AGENTS/components-helpers/`](../../AGENTS/components-helpers/) for Avatar, CalendarTable, DataTable, GanttTable, GrailLayout, and KanbanTable; see the [helpers](../helpers/index.md) topic.

### Form: Form → Field → Input

```tsx
<Form
  label="Contact"
  onSubmit={handleSubmit}
>
  <Field
    label="Name"
    required
    error={errors.name}
  >
    <TextInput
      label="Name"
      value={name}
      onChange={setName}
    />
  </Field>
  <ErrorSummary title="Errors">
    <ul>...</ul>
  </ErrorSummary>
  <Button type="submit">Submit</Button>
</Form>
```

### Grail layout: five-region page shell

```tsx
<GrailLayout>
  <GrailLayoutTopHeader>...</GrailLayoutTopHeader>
  <GrailLayoutLeftAside>...</GrailLayoutLeftAside>
  <GrailLayoutCenterMain>...</GrailLayoutCenterMain>
  <GrailLayoutRightAside>...</GrailLayoutRightAside>
  <GrailLayoutBottomFooter>...</GrailLayoutBottomFooter>
</GrailLayout>
```

### Navigation: Nav → List → ListItem

```tsx
<BreadcrumbNav label="Breadcrumb">
  <BreadcrumbList>
    <BreadcrumbListItem>
      <a href="/">Home</a>
    </BreadcrumbListItem>
    <BreadcrumbListItem current>Page</BreadcrumbListItem>
  </BreadcrumbList>
</BreadcrumbNav>
```

This shape applies to breadcrumbs, contents, pagination, sections, tree, chat, and accordion navigation.

### Table: Table → Head/Body → Row → TH/TD

```tsx
<DataTable label="Users">
  <DataTableHead>
    <DataTableRow>
      <DataTableTH>Name</DataTableTH>
    </DataTableRow>
  </DataTableHead>
  <DataTableBody>
    <DataTableRow>
      <DataTableTD>Item</DataTableTD>
    </DataTableRow>
  </DataTableBody>
</DataTable>
```

## Per-component documentation

### Required files per component directory

Each `components/{slug}/` directory carries:

- `index.md` — human-readable component documentation (fourteen-section order below).
- `README.md` — symlink to `index.md`.
- `AGENTS.md` — canonical machine-readable metadata (HTML tag, ARIA, keyboard contract, props).
- `spec/index.md` — spec-driven per-component plan + tasks (replaces the older split `plan.md` / `tasks.md`).

`bin/test` verifies that every component directory and every subproject has its required files. See [testing](../testing/index.md).

### Fourteen-section `index.md` order

Each `components/{slug}/index.md` includes these sections, in this order
(corrected 2026-09-06 — this list previously described a nine-section order
that none of the 491 files ever actually followed; verified against a
sample across the catalog):

1. **Title** — PascalCase name (the `# ` heading; the one-sentence
   description matching the `components.tsv` row is the opening paragraph,
   not its own heading).
2. **Implementation Notes** — format, algorithm, or behavioural detail that
   doesn't fit elsewhere.
3. **Props** — name, type, required, description.
4. **Usage** — realistic code example using semantic HTML with proper ARIA;
   concrete English demo strings flow through the same prop names a
   consumer would localise.
5. **Keyboard Interactions** — table of key + action.
6. **ARIA** — roles, states, properties used.
7. **When to Use** — 3–5 positive-guidance bullets (right choice, user need
   served, fitting contexts).
8. **When Not to Use** — 2–4 bullets that name a specific Lily alternative,
   plus anti-patterns and contexts where it does not belong.
9. **Headless** — what the component does and does not decide visually.
10. **Styles** — pointers to the class hooks a consumer targets.
11. **Testing** — how the component's contract is verified.
12. **Advice** — practical guidance beyond the When-to/When-Not bullets.
13. **Related components** — cross-links to composed or adjacent components.
14. **References** — links to WAI-ARIA APG, NHS UK, MDN, etc.

### Quality standards

- Lily is headless: guidance is framework-agnostic.
- NHS research informs but does not dictate: adapt for the headless context.
- "When Not to Use" always names specific Lily alternatives.
- Code examples use semantic HTML with proper ARIA.
- No hardcoded user-facing strings in examples — use realistic placeholder content.
- Consistent voice across all 674 components.

### Example-app demo strategy

Every `/components/{slug}` page in an example app renders a live demo, extra rendered
variants and a real usage example. The contract, the data sources and the generators are
specified once, in [examples § Demonstration pages](../examples/index.md#demonstration-pages).
Demo HTML is curated per slug in the canonical `component-demos.ts`; the earlier
suffix-pattern table that lived here (seeding rules such as "`*-picker` → radiogroup") was
retired on 2026-10-06 because the curated demos no longer follow it.

### Card images

Every component has a card image, `assets/images/components/{slug}/{slug}@600x400.svg`, shown on the docs site's
[components page](https://lilydesignsystem.com/components/) (2026-12-10, tasks.md Phase 78).

- **Abstract and wordless.** A light gray canvas, white surfaces with a soft shadow, gray bars standing for text, and one
  accent colour on the part that shows what the component is for. No text is drawn, so an image needs no translation.
- **Drawn by a script, not by hand.** `bin/generate-component-images` writes all of them from one recipe per core
  component (`bin/component-images/recipes-*.mjs`) and a shared drawing kit (`draw.mjs`), then copies the tree to the docs
  site. A family shares a layout: a list shows its rows alike, its list item brings one row forward, its nav marks the
  current row; a table part is outlined on its table.
- **Unique.** No two core components have the same image; `--check`, in `bin/test`, fails on a duplicate, a missing recipe
  or a stale file. The 188 national identifiers share one image for now.
- **Light and dark.** The colours are classes with a `prefers-color-scheme: dark` form. In an `<img>` that media query
  follows the page's `color-scheme` in Chromium and Firefox, so there an image follows the theme the reader picks. WebKit
  does not: in an `<img>` it follows the system's light or dark setting and ignores the page's `color-scheme`, so in
  Safari a dark theme picked on a light system shows light images (Playwright 2026-12-13, all four combinations of system
  and page scheme, P78-T6; Playwright's WebKit build, not Safari itself). Known gap, not fixed: inlining the SVG or
  styling the image from the page would follow the theme in every engine.
- **Usable outside this repo.** `--out DIR` (repeatable) and `--pattern` (`{slug}`, `{pascal}`) choose where the files
  go; `--catalog`, `--categories` and `--recipes DIR` let another project draw its own list with its own recipes beside
  Lily's; `--only`, `--stdout`, `--allow-missing`, `--sheet` and `--quiet` help while drawing. `--help` prints the
  script's header, which documents every option with examples (2026-12-11, P78-T8).
- **Decoration on the card.** The card's link is the component's name; the image has an empty `alt`, and the link's
  `::after` covers the card so the whole card is one target.

The form follows DaisyUI's component images (abstract shapes on gray). DHCW's previews are screenshots of one theme, which
Lily cannot use: it is headless, and a screenshot would show one of 74 themes and English text.

## Acceptance criteria

- [x] `components.tsv` holds exactly 674 rows of `slug\tPascalCase\tdescription`. Verified 2026-12-17: `wc -l < components.tsv` = 674.
- [ ] Every component's root HTML element matches the suffix → element mapping and its `components/{slug}/AGENTS.md` "HTML tag" field. Spot-checked 2026-09-06 (`breadcrumb-nav`→`<nav>`, `data-table-td`→`<td>`, `alert-dialog`→`<dialog>`, `theme-select-option`→`<option>`, all correct), but this has never been exhaustively audited across the whole catalog and every headless implementation — no `bin/` script checks it. Leaving open pending a real audit rather than checking on a 4-sample spot check.
- [x] Every compound component follows the documented name patterns; no orphan parts. Confirmed by root `spec/index.md` §11.4: "Cross-subproject name consistency: TabGroup removed, `medical-record-red-box` renamed; no orphans remain."
- [x] Every `components/{slug}/` has `index.md`, `README.md` (symlink), `AGENTS.md`, and `spec/index.md`. Confirmed by root `spec/index.md` §11.1 and a clean `bin/test` run (2026-09-06, exit 0), which checks required-file presence per component.
- [x] Every `index.md` follows the fourteen-section order with separate "When to Use" and "When Not to Use" sections. Fixed 2026-09-06: this item and the surrounding doc previously described a nine-section order that none of the 491 files ever actually followed (a doc/doc contradiction between this file's own "Nine-section" heading, root `spec/index.md` §8, and the real, consistently-implemented structure) — corrected both docs to the real, verified fourteen-section order (see "Fourteen-section `index.md` order" above); no component files were changed, since every one of the 491 already agreed with each other and with reality.
- [x] Every "When Not to Use" section names a specific Lily alternative. Confirmed by root `spec/index.md` §11.1 and spot checks (e.g. `united-states-social-security-number-input`: "use `UnitedStatesSocialSecurityNumberView` instead").
- [x] `bin/list-components-as-kebab-case` and `-as-pascal-case` enumerate all 608 entries. Verified 2026-10-29: both commands output exactly 583 lines.
- [x] `bin/test` passes for the catalog, all components, and all subprojects. Verified 2026-09-06: `bin/test` exit code 0.
- [x] Each example app's `/components/{slug}` page renders a suffix-appropriate live demo for every component. Fixed 2026-09-06: 44 of the 49 national-identifier `-view` demo entries (plus, found in the same pass, `date-time-view`) rendered the wrong element in the canonical `lily-design-system-svelte-sveltekit-examples/src/lib/data/component-demos.ts` (`<div>` for the 44 identifier views, real component is `<span>`; `<div>` for `date-time-view`, real component is `<time>`) — the doc's own suffix table also overstated the rule (claimed `role="img"` for every `*-view`, which only two rating-view components actually use; corrected). Fixed the canonical file and re-ran `bin/generate-registries`, which propagated the fix into all 7 example apps at once (verified via diff on the Blazor and HTML CSS/JS apps' generated registries, not just the 4 that copy the TS file directly). `split-view` was checked and correctly left as `<div>` (a real layout container, not a text display).

## Contracts settled 2026-10-06

- **`DateRange`** is a `<fieldset class="date-range" aria-label>` holding two
  `<input class="date-input" type="date" aria-label>` in all eight libraries (it had been a `<span>`, `<div>` and
  `<fieldset>` depending on the library). Props: `label`, `startLabel`, `endLabel`, bindable `start` / `end`
  (Nunjucks: macro params; Blazor: `@bind-Start` / `@bind-End`).
- **`ReviewDate`** is a `<time class="review-date" aria-label datetime>` whose content is the human-readable date,
  in all eight libraries. A "next review" date is a second `ReviewDate`.
- The catalog description of `date-range` is "paired start and end date inputs".

## Contracts introduced 2026-10

Short contracts for the components added in October 2026; each component's own
`components/{slug}/spec/index.md` is the authority.

- **Charts (`area`, `bar`, `column`, `line`, `scatter`, `gauge`, `heatmap`, `radar`, `sankey`, `pie`, `ring`, `funnel`, `candlestick`, `composed`, `choropleth`, `sunburst`).**
  `<figure class="{chart}">` holds `<div class="{chart}-graphic" role="img" aria-label>` (the
  consumer's inline svg) and, only when supplied, a **sibling** `<div class="{chart}-data-table">`.
  `role="img"` makes descendants presentational, so a table inside it would be invisible to assistive
  technology — hence the sibling. `label` is optional. Breaking change from the earlier
  `<figure role="img">` shape (2026-10-05). The framework spelling of the data-table slot: Svelte
  snippet `dataTable`, React prop, Vue named slot, Angular projected `[dataTable]` element (the
  wrapper is always rendered), Blazor `DataTable` fragment, Nunjucks `params.dataTable`, Web
  Components `slot="data-table"`.
- **`tool-call`** (`<details>`, closed by default; `status` pending | running | done | error →
  `data-status`, `aria-busy` only while running) with inner parts `tool-call-name`,
  `tool-call-status` (the status as a **visible word**, never colour alone), `tool-call-input` and
  `tool-call-output` (named groups when `label` is given) and `tool-call-error` (`role="alert"`;
  open the call on error, since an alert inside a closed `<details>` is not announced).
- **`streaming-text`** — `role="status"`, `aria-live="polite"`, `aria-atomic="true"`; `streaming`
  adds `aria-busy="true"` + `data-streaming="true"` so assistive technology waits, then announces the
  finished text once. No timing, splitting or animation.
- **`chat-composer`** — a `<form>` with a growing `<textarea>` and ONE button that is send or stop
  (`data-state`). Enter sends, Shift+Enter inserts a line break, Enter during IME composition does
  nothing; the send button is disabled, never hidden, when empty. Blazor cannot prevent the browser
  default per key without JS interop, so plain Enter inserts a line break there (send by the button
  or Ctrl/Cmd+Enter); Nunjucks and HTML are markup-only (correct initial state, no live behaviour).
- **`mark`** — the native `<mark class="mark">`, like `kbd` and `code`.
- **`picture`** (2026-10-28) — the native `<picture class="picture">`; the `<source>` and `<img>` children (and the `<img>`'s `alt`, `width` and `height`) are the consumer's. No ARIA, state or strings. Planned in `spec/stephcraft-lessons`.
- **`warning-text`** (2026-10-29) — `<div class="warning-text">` holding an optional consumer-supplied icon in `<span class="warning-text-icon" aria-hidden="true">` and a `<strong class="warning-text-text">` line. The visually hidden prefix (such as "Warning") is the consumer's content, never a prop or default. No role or live region. The suffix table has no `-text` row; the `<div>` decision is recorded in its `AGENTS.md`. From GOV.UK and DHCW (`spec/dhcw-design-system-lessons`, tasks.md P18-T4).
- **Smaller additions** — `one-time-password-input` (one real `<input autocomplete="one-time-code">`,
  not segmented boxes), `multi-select` (+ `-with-extras`), `empty-state`, `show-more`,
  `kbd-shortcut`, `thinking` (`<details>`, `streaming`), `file-tree` (APG tree keyboard on the
  root), and the structural `calendar-year/month/week/day-table` views (they reuse the
  `calendar-table-*` sub-elements).

## Prominence scales

Components that compete for attention are a suite, each at a known volume. Lily ships no `data-prominence` prop and no
loudness token: how loud a component looks is the consumer's CSS. What Lily records is the order, so a new notice or action
takes a volume that is not already taken, and an adopter knows which of two components on one page will win. The test, from
Tom Osborne's "visual loudness": if the page were read aloud, which part would be louder? For a notice the answer is also the
screen reader's experience, through its live region. Added 2026-11-23 from
[Smashing Magazine's "Design Systems"](../lessons/smashing-magazine-design-systems/index.md) (item 2).

### Notices, loudest first

| Rank | Component                                                                                                                                            | For                                                       | Live region                                   | Rule                                                          |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| 1    | [`super-banner`](../../components/super-banner/index.md)                                                                                             | A state that affects the whole service                    | `role="alert"`, `assertive`                   | One at a time                                                 |
| 2    | [`alert`](../../components/alert/index.md)                                                                                                           | Feedback the user must hear now, about what they just did | `role="alert"` (or `status`), `assertive`     | Few at once; the first one the user can act on moves focus    |
| 3    | [`notification`](../../components/notification/index.md), [`toast`](../../components/toast/index.md)                                                 | An event or update that can wait for a pause in speech    | `role="status"`, `polite` (`alert` if urgent) | A toast never carries the only copy of an error or a deadline |
| 4    | [`banner`](../../components/banner/index.md), [`announcement-banner`](../../components/announcement-banner/index.md)                                 | Something for everyone on the site, for days              | a region (`polite`, or `live`)                | One site-wide banner at a time                                |
| 5    | [`phase-banner`](../../components/phase-banner/index.md), [`government-banner`](../../components/government-banner/index.md)                         | A standing fact about the service or its owner            | none (a group, or an `<aside>`)               | One of each, at the top of the page                           |
| 6    | [`warning-text`](../../components/warning-text/index.md), [`medical-banner-box-for-danger`](../../components/medical-banner-box-for-danger/index.md) | A consequence the reader must not miss in the text        | none (static content)                         | Few per page; if everything warns, nothing does               |
| 7    | [`inset-text`](../../components/inset-text/index.md), [`medical-banner-box-for-advice`](../../components/medical-banner-box-for-advice/index.md)     | Supplementary text set apart                              | none (`role="note"`)                          | No limit, and never the only place a requirement is stated    |

Promotion is a separate suite, ranked by how hard it pulls: [`hero`](../../components/hero/index.md) (the page's own opening),
[`sticky-promo-banner`](../../components/sticky-promo-banner/index.md) (fixed to the viewport, so it must be dismissable and must
not hide a focused control: WCAG 2.2.1, 2.4.11), then [`call-to-action`](../../components/call-to-action/index.md). A page does
not carry a `super-banner`, a `sticky-promo-banner` and a `hero` at once: they compete.

### Actions, quietest first

| Rank | Component                                                    | For                                          | Rule                                                                |
| ---- | ------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------- |
| 1    | a plain `<a>` in text                                        | Going somewhere, inside a sentence           | The default for navigation                                          |
| 2    | [`action-link`](../../components/action-link/index.md)       | Starting a task by navigating                | A link: it has no disabled state                                    |
| 3    | [`button`](../../components/button/index.md)                 | Doing something on this page                 | Native `<button>`; the themes' secondary and tertiary looks         |
| 4    | [`call-to-action`](../../components/call-to-action/index.md) | The one thing this view wants the user to do | **One primary action per view**; `<a>` with `href`, else `<button>` |

A component's "When to Use" names its place on its scale, so the order is read where the component is chosen.

## Maturity

Every catalog entry carries a maturity status — a `- Status:` bullet in
its `components/{slug}/AGENTS.md` metadata (enforced by `bin/test`),
surfaced in the component's `index.md` and as a badge on the site
catalog (the registry generator reads it from the canonical metadata,
so the site can never drift from it).

The rubric is evidence-based and deliberately mechanical, so the labels
mean something checkable rather than expressing optimism:

| Status         | Meaning                                                                                                                           | Assignment evidence                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `stable`       | Exercised in composed page flows under e2e and axe, beyond the generated per-component checks                                     | Used by the canonical app's composed routes (at the 2026-08-28 assignment, 151 components)                                |
| `beta`         | Implemented and unit-tested in all seven frameworks, story-covered, axe-clean demo page — but not yet exercised in composed flows | The catalog default (332)                                                                                                 |
| `experimental` | Recent addition with the least accumulated depth; the contract may still move                                                     | The 0.4.0 batch (question, answer, comment, addressograph-box, barcode-image, draft, qr-code-image) and image-cropper (8) |
| `discouraged`  | Works, and is kept for existing users, but research or accessibility guidance argues against it                                   | `- Alternative:`, `- Reason:` and `- Evidence:` bullets, with a cited source                                              |
| `deprecated`   | Superseded and going away                                                                                                         | `- Replacement:` and `- Removal:` (version) bullets                                                                       |

Promotion is by evidence, not time served: a component moves to
`stable` when a composed flow exercises it, and to `beta` from
`experimental` once its contract has survived unchanged across a
release. Screen-reader evidence and production-use reports
([CONTRIBUTING.md](../../CONTRIBUTING.md)) accelerate promotion;
neither is currently required for `stable`, and the
[accessibility statement](../../docs/accessibility-statement.md) is
explicit about that boundary.

### Per-status checklist

`bin/check-lifecycle` (in `bin/test`) checks the last two rows, and that `index.md` agrees with `AGENTS.md`.

- **`experimental`:** implemented in every headless library, with tests.
- **`beta`:** its contract survived a release unchanged; story-covered; an axe-clean demo page.
- **`stable`:** a composed flow exercises it under e2e and axe.
- **`discouraged`:** a cited reason, and an alternative in the catalog. Do not mark anything on opinion.
- **`deprecated`:** a replacement in the catalog, a removal version, a CHANGELOG note, and `warnDeprecated` in the component. The notice
  period is in [MAINTAINERS.md](../../MAINTAINERS.md) and is still proposed, for the maintainer to confirm.

Real use is recorded in [docs/adopters.md](../../docs/adopters.md), a public opt-in list, and is not required for any status, because no
adopters are recorded yet. Lily does not gate on a count of organisations.

### Audit, 2026-11-03

| Component            | Result        | Why                                                                                                                                                                                                                                                                                                                  |
| -------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `carousel`           | `discouraged` | [Queensland's design system](https://designsystem.qld.gov.au/about/exploring-our-decisions/carousels) declines to offer one, on accessibility and user-need grounds. Read through a search result: the page refuses a direct fetch.                                                                                  |
| `toast`              | stays `beta`  | [Adrian Roselli](https://adrianroselli.com/2020/01/defining-toast-messages.html) advises against the animated timed kind. Lily's component has no timer, so the docs now say not to add one.                                                                                                                         |
| `accordion-checkbox` | stays `beta`  | [GOV.UK's research](https://accessibility.blog.gov.uk/2021/09/21/an-update-on-the-accessibility-of-conditionally-revealed-questions/) found reveals work when kept simple. The docs now say so. An audit there flagged the expanded state failing WCAG 4.1.2 on some assistive technology; check this on the matrix. |

## Form contracts (2026-12-17, tasks.md P96-T45, T46, T47, T58)

A user report found three places where the examples wired forms by hand. The contracts below replace that wiring.

- **SwitchButton sends a value.** With `name`, a hidden input inside the button carries `name=value` while the switch is on,
  and nothing while it is off or disabled, as a checkbox does. `value` defaults to `"on"`, and `form` names an outside form.
  A form reset restores the first `checked`.
- **Combobox sends the choice, not the words.** `selected` (bindable) is the chosen option's `data-value`, else its text;
  typing clears it. With `name`, a hidden input sends `selected`. A form reset restores the text and the selection.
- **Field links its words to its control.** `shared/field-control.ts` (one source, copied by `bin/sync-shared-modules`)
  finds the control whose id the label points at, puts the description's and error's ids first in its `aria-describedby`
  (keeping the consumer's own ids after them), and sets `aria-invalid="true"` while an error shows. A MutationObserver
  keeps the link when the control is swapped. It runs in the browser after hydration, so server-rendered HTML that must
  have the ids before any script runs also spreads them by hand.
- **Angular forms.** `LilyFormControl` (`components/form-control.ts`) is a `ControlValueAccessor` that matches
  `formControlName`, `[formControl]` and `ngModel` on 54 controls with no attribute of its own. Each control provides
  `LILY_FORM_VALUE` (`form-value.ts`) to name its model (`value`, `checked` or `pressed`). Touched fires when focus
  leaves the whole control. Disabled reaches every native control inside it. `reset()` writes `""`, `[]` or `false`
  to match the model's type, never null. `@angular/forms` is a peer dependency. Example: `/angular-forms`.
- **State.** SwitchButton, Combobox and Field: Svelte and React done; the other catalogs are P96-T45 and T46. Vue `v-model`,
  Web Components form association (`ElementInternals`) and Blazor `InputBase<T>` are P96-T58.

## Related topics

- [overview](../overview/index.md) — the design system at a glance.
- [headless](../headless/index.md) — the unstyled implementation contract these components follow.
- [helpers](../helpers/index.md) — canonical composition templates for compound components.
- [accessibility](../accessibility/index.md) — ARIA and keyboard rules the catalog enforces.
- [internationalization](../internationalization/index.md) — text-prop naming used in component APIs.
- [theme](../theme/index.md) — how themes style the class hooks these components expose.
- [examples](../examples/index.md) — the demo pages that render each catalog entry.
- [frameworks](../frameworks/index.md) — per-framework implementation notes.
- [national-identifiers](../national-identifiers/index.md) — the 80 `-input`/`-view` identifier components.
- [tooling](../tooling/index.md) — `bin/` scripts that list and scaffold catalog entries.
- [testing](../testing/index.md) — how `bin/test` and per-framework suites verify the catalog.
- [scrollspy](scrollspy.md) — research for a possible new component (not built).

## Sources

- [`components.tsv`](../../components.tsv) — canonical 583-row catalog.
- [`AGENTS/components.md`](../../AGENTS/components.md) — suffix mapping, name patterns, composition patterns.
- [`AGENTS/components-helpers/`](../../AGENTS/components-helpers/) — composition templates (avatar, calendar-table, data-table, gantt-table, grail-layout, kanban-table).
- [`spec/index.md`](../index.md) — §5 catalog, §6 naming, §7 composition, §8 per-component documentation.
- [`bin/list-components-as-kebab-case`](../../bin/list-components-as-kebab-case), [`bin/list-components-as-pascal-case`](../../bin/list-components-as-pascal-case) — catalog query tools.

---

Lily™ and Lily Design System™ are trademarks.
