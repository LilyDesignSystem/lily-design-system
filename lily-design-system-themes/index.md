# Lily Design System™ — Themes

`@lilydesignsystem/themes` packages the 74 reference theme stylesheets
that live at the canonical monorepo root
([`themes/`](https://github.com/LilyDesignSystem/lily-design-system/tree/main/themes))
as an installable npm package, so a consumer who wants Lily's default
look does not have to clone the monorepo or hand-copy CSS files.

Each stylesheet targets the Lily headless components' kebab-case class
hooks (see [css-style-sheet-template.css](https://github.com/LilyDesignSystem/lily-design-system/blob/main/css-style-sheet-template.css))
directly — no build step, no CSS framework, no JavaScript runtime.
This package is CSS only: 74 files, one per theme, unmodified from the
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

**Theme-agnostic text-size and motion preferences only** (when themes load dynamically via `theme-picker`, or you bring your own CSS and only want `text-size-picker`'s 10 `data-text-size` steps and `motion-picker`'s `data-motion="reduce"`):

```js
import "@lilydesignsystem/themes/preferences.css";
```

**Copy into your own static assets** (the pattern every Lily example
app uses, via `bin/sync`):

```sh
cp node_modules/@lilydesignsystem/themes/*.css public/themes/
```

## The 74 themes

Alphabetical, with the UK/US government themes grouped at the end.
(`picker-bar` and the theme picker list them in one list sorted by the
name shown, so "IBM Carbon" is under I.) Most themes have their own page
under [`spec/themes/`](spec/themes/): palette, contrast, shape, upstream
and notes.

abyss, acid, adobe-spectrum, ant-design, aqua, argentina-poncho,
atlassian, australia-agriculture-design-system,
australia-health-design-system, australia-new-south-wales-design-system,
australia-queensland-government-design-system, autumn, black,
brazil-padrao-digital-de-governo, bumblebee, business,
canada-government-of-canada-design-system, cappuccino, caramellatte,
cmyk, coffee, corporate, cupcake, cyberpunk, dark, dark-high-contrast,
dim, dracula, emerald, european-union-europa-component-library, excel,
fantasy, fluent, forest, garden, github-primer, halloween, ibm-carbon,
italy-designers-italia, japan-digital-agency-design-system, lemonade,
light, light-high-contrast, linear, lofi, luxury, mozilla-protocol,
night, nord, notion, pastel, retro, salesforce, sap-fiori, silk,
singapore-government-design-system, sunset, synthwave,
united-arab-emirates-aegov-design-system, united-nations, valentine,
vercel, winter, wireframe,
united-kingdom-government-digital-service,
united-kingdom-national-health-service-england-for-patients,
united-kingdom-national-health-service-england-for-practitioners,
united-kingdom-national-health-service-scotland-for-patients,
united-kingdom-national-health-service-scotland-for-practitioners,
united-kingdom-national-health-service-wales-dhcw-design-system,
united-kingdom-national-health-service-wales-dhcw-design-system-dark,
united-kingdom-national-health-service-wales-for-patients,
united-kingdom-national-health-service-wales-for-practitioners,
united-states-web-design-system.

Each file name is the slug `theme-picker` sets on
`:root[data-theme="{slug}"]`.

## One component sheet and small themes

68 of the 74 themes use the same component rules. Load those once, as `components.css`, and each theme is a small file
of its own values:

```html
<link
  rel="stylesheet"
  href="/themes/components.css"
/>
<link
  rel="stylesheet"
  href="/themes/light/theme.css"
  data-lily-theme-picker
/>
```

|                         | Full theme (`light.css`) | `components.css` and `light/theme.css` |
| ----------------------- | -----------------------: | -------------------------------------: |
| First theme, compressed |                  62.3 KB |                                27.6 KB |
| Each further theme      |                  62.3 KB |                                 0.8 KB |

Most themes are 0.8 KB; the largest, NHS Scotland for patients, is 3.6 KB. Part of the first saving is that these files carry no comments.

- The look is the same: a browser test compares every element's computed style in both forms.
- With a theme picker, copy `dist/` to your static files, link `components.css` yourself and set `extension="/theme.css"`. The
  picker then swaps only the small file.
- A section can wear another theme. Load both theme files and put `data-theme="dark"` on the section; it gets that theme's
  colours, text colour and background. Values you set on `:root` yourself, such as `--lily-space-md`, are the theme's again
  inside it, so set them on the section too.
- Six themes have component rules of their own and stay full files: the four NHS Wales themes and the NHS England and NHS
  Scotland practitioner themes. They have no `theme.css`; do not load one beside `components.css`. `sheets.json` lists
  both kinds.
- The full files stay. Use one form or the other on a page, not both.

## Only the components you use

`slice.js` cuts `components.css` to the components you name, in your own build. Five components (button, card, field, text input and
error summary) come to about 8 KB compressed, where the whole sheet is 27 KB.

```js
import { readFileSync, writeFileSync } from "node:fs";
import { sliceCss } from "@lilydesignsystem/themes/slice.js";

const full = readFileSync("node_modules/@lilydesignsystem/themes/dist/components.css", "utf8");
writeFileSync("static/lily.css", sliceCss(full, ["button", "card", "field", "text-input"]));
```

- Load the result with a `theme.css`, as you would `components.css`.
- Name every Lily class your pages use. A name covers its parts, so `table` keeps `table-row`, but not `data-table`.
- A helper is named by its class: `data-grid`, `filter`.
- Rules that belong to no component always stay: the page, writing systems, focus, target size and density.
- In a checkout of the Lily monorepo, `bin/build-css --components button,card --themes light,dark` does the same and adds the themes.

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
- `lily-shared`: the theme's shared sections (preferences, target-size floors, forced colours, density), after `lily`,
  as in the full theme.
- `app`: the application's overrides; unlayered application CSS also wins.
- `keyboard`: an application that restyles focus puts it last, so no override hides the ring.

A base rule is never duplicated: each rule is in one entry. Light and Dark (and DHCW Light and Dark) differ only in
`tokens`, so a page that offers both schemes loads both `tokens` entries and one copy of every other entry.

### Opting out

- **Your own buttons**: a `<button>` with no Lily class gets a smallest size (24px, or 44px under a coarse pointer) and
  nothing else from any entry but `foundations`, so the entries can sit beside another framework. Forced colours and
  higher contrast, which are the reader's own settings, still reach it.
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

`light` (full theme: 63949 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       3407 |               3407 |
| `foundations`   | tokens                                          |       1912 |               5319 |
| `controls`      | tokens                                          |       5528 |               8935 |
| `forms`         | tokens, controls                                |       1630 |              10565 |
| `typography`    | tokens                                          |       1332 |               4739 |
| `layout`        | tokens                                          |       2125 |               5532 |
| `lists`         | tokens                                          |       2017 |               5424 |
| `navigation`    | tokens, controls                                |       2761 |              11696 |
| `menus`         | tokens, controls                                |       2226 |              11161 |
| `alerts`        | tokens, controls                                |       1962 |              10897 |
| `dialogs`       | tokens, controls                                |       1669 |              10604 |
| `tables`        | tokens                                          |       1671 |               5078 |
| `content`       | tokens                                          |       7325 |              10732 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       4486 |              20617 |
| `record-editor` | tokens, controls, forms                         |       2016 |              12581 |

`dark` (full theme: 63981 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       3438 |               3438 |
| `foundations`   | tokens                                          |       1913 |               5351 |
| `controls`      | tokens                                          |       5529 |               8967 |
| `forms`         | tokens, controls                                |       1630 |              10597 |
| `typography`    | tokens                                          |       1334 |               4772 |
| `layout`        | tokens                                          |       2126 |               5564 |
| `lists`         | tokens                                          |       2018 |               5456 |
| `navigation`    | tokens, controls                                |       2763 |              11730 |
| `menus`         | tokens, controls                                |       2228 |              11195 |
| `alerts`        | tokens, controls                                |       1963 |              10930 |
| `dialogs`       | tokens, controls                                |       1671 |              10638 |
| `tables`        | tokens                                          |       1672 |               5110 |
| `content`       | tokens                                          |       7327 |              10765 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       4487 |              20655 |
| `record-editor` | tokens, controls, forms                         |       2018 |              12615 |

`united-kingdom-national-health-service-wales-dhcw-design-system` (full theme: 78293 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       5574 |               5574 |
| `foundations`   | tokens                                          |       3761 |               9335 |
| `controls`      | tokens                                          |       7921 |              13495 |
| `forms`         | tokens, controls                                |       3476 |              16971 |
| `typography`    | tokens                                          |       3412 |               8986 |
| `layout`        | tokens                                          |       4123 |               9697 |
| `lists`         | tokens                                          |       3895 |               9469 |
| `navigation`    | tokens, controls                                |       4645 |              18140 |
| `menus`         | tokens, controls                                |       4146 |              17641 |
| `alerts`        | tokens, controls                                |       4084 |              17579 |
| `dialogs`       | tokens, controls                                |       3530 |              17025 |
| `tables`        | tokens                                          |       3504 |               9078 |
| `content`       | tokens                                          |      10006 |              15580 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       6429 |              34580 |
| `record-editor` | tokens, controls, forms                         |       3867 |              20838 |

`united-kingdom-national-health-service-wales-dhcw-design-system-dark` (full theme: 76003 gzip bytes)

| Entry           | Needs                                           | Gzip alone | With prerequisites |
| --------------- | ----------------------------------------------- | ---------: | -----------------: |
| `tokens`        | nothing                                         |       5195 |               5195 |
| `foundations`   | tokens                                          |       3318 |               8513 |
| `controls`      | tokens                                          |       7462 |              12657 |
| `forms`         | tokens, controls                                |       3030 |              15687 |
| `typography`    | tokens                                          |       2980 |               8175 |
| `layout`        | tokens                                          |       3687 |               8882 |
| `lists`         | tokens                                          |       3440 |               8635 |
| `navigation`    | tokens, controls                                |       4207 |              16864 |
| `menus`         | tokens, controls                                |       3715 |              16372 |
| `alerts`        | tokens, controls                                |       3656 |              16313 |
| `dialogs`       | tokens, controls                                |       3082 |              15739 |
| `tables`        | tokens                                          |       3068 |               8263 |
| `content`       | tokens                                          |       9569 |              14764 |
| `helpers`       | tokens, controls, forms, menus, dialogs, tables |       5978 |              31530 |
| `record-editor` | tokens, controls, forms                         |       3424 |              19111 |

Both DHCW schemes in one application bundle (`combined-sizes.tsv`): both `tokens` entries in one
file, then one copy of each shared entry, the whole compressed as one file. A combined build compresses shared
rules together, so it costs less than the same files fetched one by one.

| Bundle                 |  Gzip | Gzip added | Gzip as separate files |
| ---------------------- | ----: | ---------: | ---------------------: |
| tokens of both schemes |  7074 |       7074 |                  10769 |
| + `controls`           | 13961 |       6887 |                  18690 |
| + `forms`              | 16985 |       3024 |                  22166 |
| + `record-editor`      | 18087 |       1102 |                  26033 |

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
