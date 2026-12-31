# Changelog — @lilydesignsystem/themes

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/) and the package follows
[Semantic Versioning](https://semver.org/). Each entry names the components, hooks and tokens whose rules changed, and marks
anything that can change how an existing page lays out. The monorepo's root
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) has the reasoning behind each change.

## Unreleased

- **Checked:** no entry but `foundations` gives a `<button>` without a Lily class more than a smallest size, so a theme's entries can
  be loaded beside another framework (tasks.md P93-T2).
- **Fixed (looks, can change layout):** about 90 hooks (`segment-group-item`, `call-to-action`, `sortable-list-item-*`, the
  `*-trigger` buttons, the colour and date-time pickers' fields and others) now have the theme's focus ring in place of the
  browser's own, and so have date and time fields in Safari. The table sort buttons' ring takes `--lily-focus-ring` in place of the
  accent colour. A focused table cell draws its ring inside, where the grid's edge cut it off. The data grid, kanban board, Gantt chart
  and calendar view have 0.25rem of padding, so the ring of a control at their edge is whole (tasks.md P90-T3).
- **Changed (can change how a page looks):** every rule of every theme is now in a cascade layer. About 170 blocks of each theme
  (reflow guards, target sizes, density, writing systems, text size and motion, forced colours, print) were in no layer, and are now
  in `lily-shared`, after `lily`. A page without layers of its own looks the same. In a page with them, a layer you name after
  Lily's, or that first appears after the theme, now beats those rules too, so a Tailwind utility works on a theme loaded by a
  `<link>`. If your order names only the first three layers, add `lily-shared` after `lily`: otherwise it comes after all your
  layers. Check that your later layers do not shrink targets or undo the reduced motion rules (tasks.md P90-T1).
- **Added:** `slice.js`: `sliceCss(css, components)` cuts `components.css` to the components you name, about 8 KB compressed for five
  of them in place of 27 KB (tasks.md P22-T14).
- **Added:** `components.css`, the component rules once, and `{theme}/theme.css`, a small file of a theme's own values, for
  68 of the 74 themes; `sheets.json` lists them. Changing theme then downloads about 0.8 KB in place of 62 KB (compressed), and
  `data-theme` works on a section of a page as well as on the page. The full theme files are unchanged (tasks.md P22-T13).

- **Fixed:** the sort arrows and the breadcrumb slash carry empty alternative text (`content: "…" / ""`), so they are not part of a control's name.

- **Fixed (looks):** the filled stars of `five-star-rating-view` are a darker gold on a light theme, and a paler one on a dark theme, in all 74 themes: the warning colour mixed toward the reading colour, as error text is. Plain gold was 1.49:1 on the NHS England theme's page (tasks.md P108-T9).

- **Added:** styles for the table header sort buttons (`*-table-th-sort-button`), as the data grid has.

- **Added:** `@lilydesignsystem/themes/preferences.css`, the text size and motion preferences alone.
- **Fixed:** a hero's link rules no longer apply to link-styled buttons.

- **Changed:** `progress-circle` is a 4rem ring with its content in a clear centre on the base surface, in place of a 2rem disc with the content on the fill (all themes).

- **Fixed (looks, can change layout):** the data grid's column resize handle (`.data-grid-resize-handle`) was 0px wide in all 74 themes, so a pointer could not grab it. It is now a 24px target (44px under a coarse pointer) with a visible line and the focus ring, which makes a resizable column's header wider (tasks.md P105-T1).

## 0.18.1 — 2026-12-29

- The code is unchanged from 0.18.0. Released straight to npm `latest`.

## 0.18.0 — 2026-12-27

- **Fixed (looks, can change layout):** the themes drew the turning ring on the `loading` and `progress-spinner` box itself, 1.5rem square, so the words inside, which the docs ask for, were squeezed into it and turned with it, in all 74 themes. The element is now `inline-flex` and draws the ring as `::before`, the same size as before; an `aria-hidden="true"` child replaces the ring. If you restyled the ring through `.loading` or `.progress-spinner` (its `width`, `border` or `animation`), target `::before` instead (tasks.md P92-T3c).
- **Fixed (looks):** a pressed button (`aria-pressed="true"` on `toggle-button`, `button`, `icon-button` or any `*-button`) has a bar along its lower edge in all 74 themes, as the pressed button of a joined set already had. Its fill alone showed the state, and in 15 themes that was under 3:1 from an unpressed button's (1.16:1 in `retro`), so the state rested on colour alone (WCAG 1.4.1). The bar is a `background-image` in the text colour: set `background-image: none` to remove it (tasks.md P92-T5).

## 0.17.0 — 2026-12-24

- **Fixed (looks):** a search input marked `data-lily-own-clear` hides the browser's own clear icon in WebKit on Linux too, in all 74 themes. That browser draws it whatever `appearance` says, so the field had two clear buttons (tasks.md P99-T3).
- **Fixed (looks):** a folded `rail-nav`'s label (`rail-link-tooltip`, `rail-nav-tooltip`) stays level with its link in all 74 themes. When focus jumped to a link out of sight, or at the edge of the screen, the label was drawn a whole label too high, beside the link above (tasks.md P85-T36).
- **Fixed (looks, barely visible):** the exceptional button in the NHS Wales patients and practitioners themes is DHCW 1.9.0's `#f5bb6b`, not `#f5bb66`; its text stays 8.4:1 (tasks.md P96-T29).
- **Fixed (looks, layout):** `date-field` in all 74 themes. Its day, month and year boxes look like the theme's other text fields (they showed the browser's own), with the theme's hover, disabled, invalid and focus styles; each label sits above its box, the boxes share one row, and the hint and error take the rows below (tasks.md P86-T6).
- **Fixed:** a focused `error-summary` or `record-editor-error-summary` draws the theme's focus ring, not the browser's own, and a record editor's stands clear of its first field, in all 74 themes (tasks.md P86-T6).
- **Fixed:** a focused `<summary>` (`details`, `tool-call`, `thinking`, a record editor's section) draws the theme's focus ring in all 74 themes. The shared rule did not name it, so it showed the browser's own thin ring.
- **Added (looks):** `record-editor-section`, `record-editor-section-legend` and `record-editor-section-fields`, a record editor's sections, in all 74 themes (tasks.md P86-T6).
- **Fixed (right-to-left pages):** all 74 themes mirror. A `select`'s arrow sat where the text starts; the corners and the seam of `password-input-or-text-input-div` and `input-group`, the bar of `care-card`, the line of `timeline-list-item` and, in the NHS Wales themes, the padding of `inset-text` and `details` and the closed `details` triangle stayed on their left-to-right sides; `slider` filled from the wrong end. The rules now use logical properties, so your own rule for one of these wins only if it sets the same side: `border-left` still overrides `border-inline-start`. Left-to-right pages are unchanged (P95-T12).
- **Added (looks):** a `date-time-picker` step button at its limit (`aria-disabled`) is dimmed, and the limit's message (`.date-time-picker-limit`) has no margin, in all 74 themes (P97-T1). Its optional month and year selects match the time-zone select (P97-T6).
- **Fixed:** `date-time-picker`'s dialog was 476px wide with 44px touch targets, off the side of a phone, and 326px with a mouse, too wide for 320px (WCAG 1.4.10). Below 40rem its header stacks (the steps back, the month, the steps on) and its padding tightens, so it is no wider than its grid: 318px with 44px targets (P97-T6). It is also centred on the page, just under its field, so a field near the far side of a phone no longer puts it off the screen (P97-T9).
- **Changed (looks):** `data-variant="secondary"` and `data-variant="warning"` on a button are drawn by all 74 themes, from each theme's own surface, border and error colours. Only the four NHS Wales themes had them; in the rest both looked the same as the primary button (P96-T71).
- **Added, changed (looks):** `--lily-success-text` in all 74 themes, used for a passed `validation-list-item` and the ticks of `check-list` and `do-list`, which had used the success fill's colour (1.96:1 in `light`) (P96-T71).
- **Fixed (NHS Wales and DHCW themes):** a pressed (`aria-pressed="true"`) secondary, warning or exceptional button looks pressed (P96-T71).
- **Changed (looks):** a `step-list`'s states no longer rest on colour alone (WCAG 1.4.1), in all 74 themes: a finished step's number is drawn as a tick, a failed one's as an exclamation mark, and the step with `data-current` is bold (P96-T70).
- **Fixed (looks, the Roadmaps tracker):** the record editor's `select` and `textarea` (`.record-editor-select`, `.record-editor-textarea`) take each theme's own select and text area look in all 74 themes, with its hover, disabled, invalid and focus states. They had drawn as the browser's own controls: 13px text, a 24px select, no theme surface. The rules are in the `record-editor` entry (P96-T69).
- **Fixed (looks):** a disabled or invalid `.select` looks it, as a text input does: the muted surface, or the error border (P96-T69).

## 0.16.0 — 2026-12-18

- **Changed (looks, forced colours only):** the shared "Forced colours" section outlines status chips (`status-tag`, `badge`, `flair`, `tag`, `ai-label`, `red-amber-green-view`) and draws a `status-light`'s dot in the text colour. With colours forced, their fills had become the page colour, so the dot vanished and the chips lost their shape. Tested in Chromium, Firefox and WebKit (tasks.md P96-T56).
- **Added:** a shared "Print status colours" section in all 74 themes: under `@media print`, status fills (`status-tag`, `badge`, `flair`, `tag`, `ai-label`, `red-amber-green-view`, `status-light`, progress and meter bars, `color-radio-input`, and the pressed button of a joined set) are `print-color-adjust: exact`. Printed without background graphics, their white text had printed white on white and a status light's dot not at all. Tested in Chromium, Firefox and WebKit under print emulation (tasks.md P96-T56).
- **Fixed (DHCW, the Roadmaps tracker):** with both DHCW stylesheets, or both DHCW `tokens` entries, loaded, the tag
  colours, success text, statistic and details summary colours followed the last one imported, whichever scheme
  `data-theme` selected (23 of 25 roles wrong). The "Colour scheme roles" now also match `:root[data-theme="{slug}"]`, so
  the selected scheme wins in either import order; a theme loaded alone is unchanged (P96-T62).
- **Added (the Roadmaps tracker):** a shared "Joined buttons" section in all 74 themes: a `.button-group` whose buttons
  carry `aria-pressed` is drawn as one joined control, with the pressed button in the primary pair and a bar inside its
  lower edge, and the focused button raised so its ring is never covered (P96-T66). Changes how such a group looks.
- **Added (the Roadmaps tracker):** `combined-sizes.tsv` and a table in the package index: both DHCW schemes' `tokens`
  in one bundle, then one copy of `controls`, `forms` and `record-editor`, with the gzip bytes each step adds and the
  same files fetched one by one (P96-T65).

## 0.15.0 — 2026-12-17

- **Added:** seven themes, 74 in all: government design systems from more countries and the UNDP Design System (United Nations) (P95).
- **Added (the Roadmaps tracker):** spacing density and target size are two attributes. `data-density` has seven levels, densest first: `highest` (24px targets; gives up the 44px coarse-pointer floor, never on public pages), `higher`, `high` (the staff editor), `normal`, `low`, `lower` and `lowest` (56px targets, 1rem between them and WCAG 1.4.12 text spacing). `data-target-size="minimum"` gives 24px (WCAG 2.5.8) and `"enhanced"` 44px (2.5.5). `data-density="compact"` and `"touch"` still work until 1.0 as aliases of `high` and `data-target-size="enhanced"`; **`comfortable` is renamed `low`, with no alias** (P96-T34). The `lowest` level lets a word too long for its line wrap (`overflow-wrap: break-word`).
- **Added:** shared "Staff density" (only through the `--lily-button-*` variables) and "Component motion" sections: motion tokens, and running fades, spinners and skeletons stop under `prefers-reduced-motion` or `data-motion="reduce"` (P96-T6, P96-T7).
- **Added:** the user-chosen text sizes `tiny` (75%), `tinier` (62.5%) and `tiniest` (50%), and a clinical value floor: `<data>`, `<time>`, the clinical views, the record list items and every national identifier view never render below 0.75 of the browser's own text size, whichever size is chosen (P96-T40). The author never sets text below 1rem.
- **Added:** a shared "Navigation hooks" section that styles menus from the roles and states the components render (items, group heading, separator, icons, a check mark on `aria-checked`, current, expanded with a chevron that flips in right-to-left, disabled); a 2px edge on a drawer; a 24px splitter hit area, 44px under a coarse pointer (P96-T24). Changes how menus look.
- **Fixed:** a long tooltip stays inside a 320px screen (its padding counts in its maximum width); `.expander-trigger` is drawn as a text disclosure, not a grey button (P96-T24).
- **Added (the Roadmaps tracker):** alert layout and checkbox sizes in every theme (P96-T8, P96-T9); a checked segment is marked in every theme.
- **Fixed (DHCW):** colour parity with DHCW 1.9.0 and a versioned DHCW-to-role mapping, `themes/dhcw-role-mapping.tsv` (P96-T4, P96-T20). The two DHCW themes now share every rule after a "Colour scheme roles" block (P96-T5), and their header links keep the header's colours when visited and current (they were 1.1:1 and 1.2:1). Below 40rem a `data-variant` form button keeps its own width while the others go full width (P96-T10).
- **Added (the Roadmaps tracker):** every theme is also published cut into fifteen entries, `{theme}/{entry}.css`: `tokens`, `foundations`, `controls`, `forms`, `typography`, `layout`, `lists`, `navigation`, `menus`, `alerts`, `dialogs`, `tables`, `content`, `helpers` and `record-editor`, generated from the full theme, with `entries.json` (each entry's prerequisites and the cascade layers) and `entry-sizes.tsv` (gzip bytes alone and with prerequisites). A search field needs `tokens` and `controls`, never the Record Editor or a data grid. Loaded in any order, the entries cascade as the full theme does (P96-T3, P96-T10). The full sheets are unchanged.

## 0.14.0 — 2026-12-16

- **Fixed:** the skip link is placed at the inline start, the right in right-to-left; it used a physical `left` (P93-T7). Can move the focused skip link in a right-to-left page.
- **Added:** a search input marked `data-lily-own-clear` hides the browser's own clear icon (`::-webkit-search-cancel-button`), for a consumer's own clear button (P93-T6).
- **Fixed (the Roadmaps tracker):** `.dropdown-menu-popup` (and `.dropdown-menu[role="menu"]`) opens under its button through CSS anchor positioning, flipping when there is no room, at least the button's width and never wider than the viewport; a `.dropdown-menu` wrapper is `inline-block` (P87-T15). Changes where an open dropdown menu is drawn.
- **Fixed (the Roadmaps tracker):** a focused busy or `aria-disabled` button is drawn at full opacity while it has keyboard focus, so its focus ring keeps 3:1 (P87-T15).
- **Added (the Roadmaps tracker):** the record editor and its dialog are styled: `.record-editor-fields`, `.record-editor-field` (with `[data-invalid]`), `.record-editor-option`, `.record-editor-fixed`, `.record-editor-actions`, `.record-editor-dialog` (centred, or docked with `data-placement="side"`), its header, close button, body and actions (P87-T15).
- **Fixed (the Roadmaps tracker):** a focused link keeps its focus colours while hovered.

## 0.13.0 — 2026-12-16

- **Fixed (the Roadmaps tracker, 2026-12-16):** in an inverse header, a link kept the page's hover, pressed and visited colours (1.32:1 and 1.11:1 on the DHCW Light navy band); `--lily-header-link-color` now colours all four states. The NHS Wales themes' link-state tokens are `--lily-theme-link-hover`, `-active` and `-visited`; `--lily-link-hover`, `-active` and `-visited` are derived from them in every theme, falling back to `--lily-link`.
- **Added (the Roadmaps audit, 2026-12-16):** an inverse header through `--lily-header-background`, `--lily-header-color` and `--lily-header-link-color` (a new shared "Header colours" section).
- **Changed:** the phase banner is neutral, no longer drawn as a warning.
- **Added (the Roadmaps audit, 2026-12-16):** button density variables, `--lily-button-min-height`, `--lily-button-padding-block`, `--lily-button-padding-inline` and `--lily-button-font-size`, read by the shared button rule with each theme's own value as the fallback (`bin/check-theme` rule 27).
- **Fixed:** `MenuGroup`'s heading showed twice: the themes style `.menu-group-heading` and draw `::before` only for a group without it.
- **Fixed:** a hover that skips `:disabled` skips `[aria-disabled="true"]` too, so a focusable disabled button keeps its colour (rule 26).
- **Added:** `.field-label`, `.field-description`, `.field-error` and the record editor's label, hint, error and error prefix are styled with `.label`, `.hint` and `.error-message`.
- **Added:** every theme hides `.field-error-prefix` visually, as it does `.screen-reader-span`: `Field`'s error prefix is read, not shown (P86-T10).

- **Added:** `united-kingdom-national-health-service-wales-dhcw-design-system.css`, "NHS Wales DHCW Light": the DHCW Design System (dhcw-design-system 1.8.0) token for token, with warning #FFEB3B on #FFF9C4, focus text #212B32, info #004281, primary hover #32598A, and Roboto. DHCW's placeholder dark palette is not adopted.
- **Added:** `united-kingdom-national-health-service-wales-dhcw-design-system-dark.css`, "NHS Wales DHCW Dark": the dark theme of DHCW's roadmaps app (commit 2ced396), which DHCW built from its own colours because the design system has none. Page #0E1B2F, cards #13233C, text #F0F4F5, links #8AB8E6, the tag palette inverted, the same yellow focus. The primary is #4970A3, DHCW's #32598A lightened so a filled control is 3:1 on the page. 67 themes.
- **Added:** a shared "Whole-item link" section in all 67 themes: a link marked `data-lily-item-link` in a list item makes the whole `<li>` its target; other links, buttons and fields in the item stay above it, and the item draws the focus ring. Recipe `recipes/collection-list/whole-item-link.html` (tasks.md P83-T1).
- Includes everything listed under 0.12.0, which was not published on its own.

## 0.12.0 — 2026-12-10 (published under `next`)

- **Fixed:** a field's border was below the 3:1 that WCAG 1.4.11 asks of a control's boundary in 60 of the 65 themes (2.37:1 in `light`). `--lily-border-strong` is now the content colour at 60%, not 40%, in every theme; `bin/check-theme --contrast --gate` checks it for `light` and `dark` (tasks.md P76-T1). Every bordered field looks a little darker.
- New styles for the components added since 0.11.0: `nest-nav`, `rail-nav`, `quick-exit-link`, `cookie-banner`, `lightbox-dialog`, `sortable-list`, `page-feedback`, and the clinical section and provenance rows.
- **Fixed:** `clamp-text`'s `lines` clamps; selects count their padding inside their width; a picker's list stays clear of its button and on a phone's screen; component pages no longer scroll sideways at 320px.

## 0.11.0 — 2026-11-25 (published under `next`)

- **Changed (layout):** from 48rem, a table data cell keeps whole words and numbers (`overflow-wrap: break-word`), so a price is not
  split across lines. Links and code in a cell still wrap anywhere, and so does every cell on a narrower screen. **Watch for:** a column
  holding a long unbroken value that is neither can be as wide as that value from 48rem. Components: `table`, `data-table`.

## 0.10.0 — 2026-11-25

- **Fixed:** a `summary-list` whose items have no action showed values beside the wrong labels, in every theme and at every
  width: the grid has three columns, an item with no action has two cells, and the next label filled the empty one. Each item now
  starts its own row. Components: `summary-list`, `summary-list-item`.

- **Fixed (layout):** a `<time>`, a `<data>` or a clinical view component (`observation-view`, `medication-view`, `age-view`,
  `duration-view`, `early-warning-score-view`) in a table data cell keeps its words and numbers whole, and inside a
  `horizontal-scroller` every data cell does: 09:00 was shown as "09:0" over "0". **Watch for:** such a column is now at least as wide
  as its longest word, so a table holding one can need a `horizontal-scroller` on a narrow screen. Components: `table`, `data-table`.

## 0.9.0 — 2026-11-23

- **Added:** `light-high-contrast` and `dark-high-contrast`, accessible themes meeting WCAG 2.2 AAA (7:1 text and a heavy focus ring), 65 themes in all.

## 0.8.0 — 2026-11-22

- **Fixed:** a link inside `.hero` takes the hero's text colour (`color: inherit`, underlined), and so do the headings, so it is
  never the banner's own fill on the banner. `.hero` children with a `max-inline-size` are centred (`margin-inline: auto`).
  Components: `hero`.
- **Added:** `--lily-link`, a link colour with at least 4.5:1 against the page and the card surface in every theme, checked by
  `bin/check-theme`; use it for links in your own CSS instead of `--color-primary`, which is a fill. Tokens: `--lily-link`.

## 0.7.0 — 2026-11-21

- **Changed (layout):** table header cells, and links and code inside them, use `overflow-wrap: break-word` instead of `anywhere`,
  so a one-word header is no longer split mid-word ("Patie/nt"). A column is now at least as wide as its header's longest word,
  which raises the minimum content width of a `table`, `data-table` and anything that holds one. **Watch for:** a page whose layout
  is a single `1fr` grid column holding a table can grow wider than a 320px screen (a 47px sideways scroll was seen); the page needs both: write
  the column as `minmax(0, 1fr)` (a bare `1fr` track will not shrink below its content) and put the table in a labelled
  `horizontal-scroller` (measured at 320px; either alone still widens the page). Data cells keep `anywhere`. Components: `table`,
  `data-table`, `calendar-table`, `kanban-table`.
- **Added:** a shared "Whole-card link" section: a link marked `data-lily-card-link` in a card's heading makes the whole `card` its
  target, keeps other controls above it, and draws the focus ring round the card. Components: `card`.

## 0.6.2 — 2026-11-06 and earlier

See the root [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md). Versions 0.6.0
(2026-10-24), 0.6.1 (2026-11-05) and 0.6.2 (2026-11-06) were published without an entry here.
