# Lily Design System™ — Themes

`@lilydesignsystem/themes` packages the 63 reference theme stylesheets
that live at the canonical monorepo root
([`themes/`](https://github.com/LilyDesignSystem/lily-design-system/tree/main/themes))
as an installable npm package, so a consumer who wants Lily's default
look does not have to clone the monorepo or hand-copy CSS files.

Each stylesheet targets the Lily headless components' kebab-case class
hooks (see [css-style-sheet-template.css](https://github.com/LilyDesignSystem/lily-design-system/blob/main/css-style-sheet-template.css))
directly — no build step, no CSS framework, no JavaScript runtime.
This package is CSS only: 63 files, one per theme, unmodified from the
canonical source.

## Install

```sh
npm install @lilydesignsystem/themes
```

## Usage

**Static `<link>` (what the `theme-picker` helper does):**

```html
<link
  rel="stylesheet"
  href="/node_modules/@lilydesignsystem/themes/light.css"
  data-lily-theme-picker
/>
```

`theme-picker` swaps this `href` at runtime and sets `data-theme` on
the document root — see
[AGENTS/helpers.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/helpers.md)
and the [`theme-picker` package](https://www.npmjs.com/package/@lilydesignsystem/svelte-theme-picker)
for each framework.

**Bundler CSS import (Vite, webpack, etc.):**

```js
import "@lilydesignsystem/themes/light.css";
```

**Copy into your own static assets** (the pattern every Lily example
app uses, via `bin/sync`):

```sh
cp node_modules/@lilydesignsystem/themes/*.css public/themes/
```

## The 63 themes

Alphabetical, with the UK/US government themes grouped at the end.
(`picker-bar` and the theme picker list them in one list sorted by the
name shown, so "IBM Carbon" is under I.) Each theme has its own page
under [`spec/themes/`](spec/themes/): palette, contrast, shape, upstream
and notes.

abyss, acid, adobe-spectrum, ant-design, aqua, atlassian, autumn, black,
bumblebee, business, cappuccino, caramellatte, cmyk, coffee, corporate,
cupcake, cyberpunk, dark, dim, dracula, emerald, excel, fantasy, fluent,
forest, garden, github-primer, halloween, ibm-carbon, lemonade, light,
linear, lofi, luxury, mozilla-protocol, night, nord, notion, pastel,
retro, salesforce, sap-fiori, silk, sunset, synthwave, valentine,
vercel, winter, wireframe,
united-kingdom-government-digital-service,
united-kingdom-national-health-service-england-for-patients,
united-kingdom-national-health-service-england-for-practitioners,
united-kingdom-national-health-service-scotland-for-patients,
united-kingdom-national-health-service-scotland-for-practitioners,
united-kingdom-national-health-service-wales-for-patients,
united-kingdom-national-health-service-wales-for-practitioners,
united-states-web-design-system.

Each file name is the slug `theme-picker` sets on
`:root[data-theme="{slug}"]`.

## Split entries (smaller imports)

Each theme is also published cut into entries, so a page loads only the rules it uses: a sign-in page with a search
field needs `tokens` and `controls`, not the Record Editor or a data grid. The entries are generated from the full
theme by `bin/generate-theme-entries` and the package build (`entries.js`), never edited by hand, and together hold
every rule of the full theme exactly once.

```css
/* A staff application's shared entry (DHCW Light) */
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/tokens.css";
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/foundations.css";
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/controls.css";
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/forms.css";

/* Only where the workspace needs them */
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/navigation.css";
@import "@lilydesignsystem/themes/united-kingdom-national-health-service-wales-dhcw-design-system/record-editor.css";
```

| Entry           | Needs                                           | Holds                                                                                                                                                       |
| --------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens`        | nothing                                         | The two token layers, the derived `--lily-*` tokens and every custom-property-only rule (writing systems, brand, links, timing, density variables).         |
| `foundations`   | tokens                                          | Page defaults: `html` and `body`, text size and motion preferences, focus not obscured, overflow guards for bare elements, print. Optional.                 |
| `controls`      | tokens                                          | The focus ring, inputs and search fields, buttons and their density, selects, segments, toggles, checkboxes and radios, target-size floors, forced colours. |
| `forms`         | tokens, controls                                | Form, field, fieldset, label, hint, error message and summary, character counter, structured form parts.                                                    |
| `typography`    | tokens                                          | Links, headings and editorial text.                                                                                                                         |
| `layout`        | tokens                                          | Containers, stacks, grids, the grail layout, header and footer, sidebars, scrollers, splitters.                                                             |
| `lists`         | tokens                                          | Content lists: check, do and don't, summary, description, task, step, timeline, collection, sortable.                                                       |
| `navigation`    | tokens, controls                                | Breadcrumb, pagination, contents, tree, nest and rail navigation, navigation menu, tab bar, skip and back links.                                            |
| `menus`         | tokens, controls                                | Menus and menu items, context and dropdown menus, menu groups, action groups.                                                                               |
| `alerts`        | tokens, controls                                | Alerts, banners, callouts, notifications, toasts, the cookie banner.                                                                                        |
| `dialogs`       | tokens, controls                                | Dialogs, drawers, sheets, popovers, popups, tooltips, the lightbox.                                                                                         |
| `tables`        | tokens                                          | Plain, data, calendar, kanban and gantt tables.                                                                                                             |
| `content`       | tokens                                          | Cards, views, badges, progress, media, charts, clinical views and records, and the rest of the catalog.                                                     |
| `helpers`       | tokens, controls, forms, tables, menus, dialogs | The helper packages: data grid, kanban board, gantt chart, calendar, filter, colour picker, editors, page-header pickers.                                   |
| `record-editor` | tokens, controls, forms                         | The Record Editor's fields, control rows, actions and dialog.                                                                                               |

`dist/entries.json` (`@lilydesignsystem/themes/entries.json`) lists the same, with each entry's full prerequisites.

### One cascade order

Load `tokens` first, then the entries in the order of the table. Every theme rule sits in one of four layers:

```css
@layer reset, lily-theme-default, lily-theme-selected, lily, lily-shared, app, keyboard;
```

- `reset`: the page's own reset, if any (declare it before importing a theme).
- `lily-theme-default` and `lily-theme-selected`: the theme's tokens, the selected scheme (`data-theme`) winning.
- `lily`: the component rules, each entry's rules in sub-layers (`lily.controls-1` ...) that `tokens` declares in the
  full theme's source order, so the entries cascade exactly as the full theme whichever loads first.
- `lily-shared`: the theme's shared sections (preferences, target-size floors, forced colours, density), after `lily`
  as they are in the full theme, where they are unlayered.
- `app`: the application's overrides; unlayered application CSS also wins.
- `keyboard`: an application that restyles focus puts it last, so no override hides the ring.

A base rule is never duplicated: each rule is in one entry. Light and Dark (and DHCW Light and Dark) differ only in
`tokens`, so a page that offers both schemes loads both `tokens` entries and one copy of every other entry.

### Opting out

- **Page defaults**: leave out `foundations`. A field inherits the page's font size and line height (`font: inherit`),
  so the page's own text defaults apply; the theme's are in `foundations`.
- **Fonts**: the themes name a font stack and ship no font. To self-host one, declare its `@font-face` in the page's
  CSS and set `--lily-font-body-latin` on `:root`.
- **A full-width form button** (DHCW below 40rem): a form button without `data-variant` fills the width on a narrow
  screen. A secondary action beside a field, such as Today beside a date in a `record-editor-control-row`, opts out
  with `data-variant="secondary"`; the submit button keeps the full width.

### Sizes

<!-- entry-sizes:begin (generated by bin/generate-theme-entries; do not edit) -->

Gzip bytes of each entry alone, and with its prerequisites (each file compressed on its own, as a browser
fetches it). Every theme's figures are in [entry-sizes.tsv](entry-sizes.tsv).

`light` (full theme: 61335 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       3335 |               3335 |
| `foundations`   | tokens                                          |       1916 |               5251 |
| `controls`      | tokens                                          |       5299 |               8634 |
| `forms`         | tokens, controls                                |       1130 |               9764 |
| `typography`    | tokens                                          |       1336 |               4671 |
| `layout`        | tokens                                          |       2008 |               5343 |
| `lists`         | tokens                                          |       1987 |               5322 |
| `navigation`    | tokens, controls                                |       2722 |              11356 |
| `menus`         | tokens, controls                                |       2205 |              10839 |
| `alerts`        | tokens, controls                                |       1899 |              10533 |
| `dialogs`       | tokens, controls                                |       1590 |              10224 |
| `tables`        | tokens                                          |       1371 |               4706 |
| `content`       | tokens                                          |       7147 |              10482 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       4210 |              19140 |
| `record-editor` | tokens, controls, forms                         |       1858 |              11622 |

`dark` (full theme: 61373 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       3365 |               3365 |
| `foundations`   | tokens                                          |       1917 |               5282 |
| `controls`      | tokens                                          |       5301 |               8666 |
| `forms`         | tokens, controls                                |       1131 |               9797 |
| `typography`    | tokens                                          |       1338 |               4703 |
| `layout`        | tokens                                          |       2010 |               5375 |
| `lists`         | tokens                                          |       1989 |               5354 |
| `navigation`    | tokens, controls                                |       2724 |              11390 |
| `menus`         | tokens, controls                                |       2206 |              10872 |
| `alerts`        | tokens, controls                                |       1900 |              10566 |
| `dialogs`       | tokens, controls                                |       1591 |              10257 |
| `tables`        | tokens                                          |       1372 |               4737 |
| `content`       | tokens                                          |       7149 |              10514 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       4211 |              19177 |
| `record-editor` | tokens, controls, forms                         |       1859 |              11656 |

`united-kingdom-national-health-service-wales-dhcw-design-system` (full theme: 75662 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       5489 |               5489 |
| `foundations`   | tokens                                          |       3761 |               9250 |
| `controls`      | tokens                                          |       7681 |              13170 |
| `forms`         | tokens, controls                                |       2967 |              16137 |
| `typography`    | tokens                                          |       3412 |               8901 |
| `layout`        | tokens                                          |       4002 |               9491 |
| `lists`         | tokens                                          |       3843 |               9332 |
| `navigation`    | tokens, controls                                |       4602 |              17772 |
| `menus`         | tokens, controls                                |       4122 |              17292 |
| `alerts`        | tokens, controls                                |       4005 |              17175 |
| `dialogs`       | tokens, controls                                |       3430 |              16600 |
| `tables`        | tokens                                          |       3201 |               8690 |
| `content`       | tokens                                          |       9802 |              15291 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       6113 |              33003 |
| `record-editor` | tokens, controls, forms                         |       3701 |              19838 |

`united-kingdom-national-health-service-wales-dhcw-design-system-dark` (full theme: 73377 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       5108 |               5108 |
| `foundations`   | tokens                                          |       3318 |               8426 |
| `controls`      | tokens                                          |       7225 |              12333 |
| `forms`         | tokens, controls                                |       2513 |              14846 |
| `typography`    | tokens                                          |       2980 |               8088 |
| `layout`        | tokens                                          |       3558 |               8666 |
| `lists`         | tokens                                          |       3382 |               8490 |
| `navigation`    | tokens, controls                                |       4162 |              16495 |
| `menus`         | tokens, controls                                |       3690 |              16023 |
| `alerts`        | tokens, controls                                |       3571 |              15904 |
| `dialogs`       | tokens, controls                                |       2977 |              15310 |
| `tables`        | tokens                                          |       2764 |               7872 |
| `content`       | tokens                                          |       9362 |              14470 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       5662 |              29939 |
| `record-editor` | tokens, controls, forms                         |       3257 |              18103 |

Both DHCW schemes in one application bundle (`combined-sizes.tsv`): both `tokens` entries in one
file, then one copy of each shared entry, the whole compressed as one file. A combined build compresses shared
rules together, so it costs less than the same files fetched one by one.

| Bundle                 |  Gzip | Gzip added | Gzip as separate files |
| ---------------------- | ----: | ---------: | ---------------------: |
| tokens of both schemes |  6988 |       6988 |                  10597 |
| + `controls`           | 13644 |       6656 |                  18278 |
| + `forms`              | 16298 |       2654 |                  21245 |
| + `record-editor`      | 17353 |       1055 |                  24946 |

<!-- entry-sizes:end -->

## Conventions

- Every selector is `:where(...)` or lives under `@layer lily { ... }`
  (zero specificity), so consumer CSS always wins the cascade — see
  [AGENTS/theme.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/theme.md).
  Verified by `bin/check-theme`.
- Every class targeted is a real catalog component slug or a
  documented helper hook (`theme-picker`, `locale-picker`,
  `text-size-picker`, `motion-picker`, `share-picker`,
  `date-time-picker`, `picker-bar`) — no invented hooks.
- Nothing here ships JavaScript, fonts, icons, or imagery.

## License

Free open source, under your choice of MIT, Apache-2.0, GPL-2.0-only,
GPL-3.0-only, BSD-3-Clause, OGL-UK-3.0, CC-BY-SA-4.0, or CECILL-B. See [LICENSE.md](LICENSE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work happens in the canonical
[monorepo](https://github.com/LilyDesignSystem/lily-design-system);
`themes/` there is the single source of truth this package packages.

---

Lily™ and Lily Design System™ are trademarks.
