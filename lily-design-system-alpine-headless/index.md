# Lily Design System™ - Alpine.js Headless

Headless components for [Alpine.js](https://alpinejs.dev/): annotated, semantic HTML snippets that carry the ARIA, class hooks and Alpine directives, plus one small Alpine plugin that owns state and keyboard behaviour. Zero CSS, zero text, zero icons. Targets WCAG 2.2 AAA.

**Status: the whole catalog is covered**, 674 components: 486 here (398 pure markup, 88 with Alpine behaviour) and the 188 national identifiers in [alpine-headless-identifiers](../lily-design-system-alpine-headless-identifiers/). the The [example app](../lily-design-system-alpine-examples/) and six helpers ([data grid](../lily-design-system-alpine-data-grid/), [kanban board](../lily-design-system-alpine-kanban-board/), [calendar](../lily-design-system-alpine-calendar/), [Gantt chart](../lily-design-system-alpine-gantt-chart/), [Markdown editor](../lily-design-system-alpine-markdown-editor/), [Org editor](../lily-design-system-alpine-org-editor/)) exist; what is left (the other helpers) is in [spec/index.md](spec/index.md).

## How it works

Alpine has no component model, so a Lily component here is a snippet you copy into your page (or include from a template) and a behaviour registered by the plugin:

```html
<script type="module">
  import Alpine from "alpinejs";
  import lily from "@lilydesignsystem/alpine-headless/plugin";
  Alpine.plugin(lily);
  Alpine.start();
</script>

<button
  class="switch-button"
  x-data="lilySwitchButton(false)"
  x-bind="button"
  aria-label="Notifications"
>
  Notifications
</button>
```

The snippet fixes the element, the base class (first, as in every Lily catalog) and the ARIA. The plugin's `Alpine.data()` behaviours expose `x-bind` objects (`button`, `trigger`, `tab('id')`, `panel('id')` …) so you can reuse the contract on your own elements.

## Components

- **Static markup (398):** every html-headless snippet with no behaviour, e.g. `alert`, `badge`, `breadcrumb-nav`, `button`, `card`, `table`. Their tests check the element, base class and ARIA role, not behaviour.
- **With behaviour (88), by family** (the `families/*.mjs` modules, plus the first 12 in the generator):
  - _Toggles and disclosure:_ `toggle-button` (`lilyToggleButton`), `switch-button` (`lilySwitchButton`), `toggle-group` (`lilyToggleGroup`), `collapsible`, `expander`, `government-banner`, `hamburger-menu` (`lilyCollapsible`), `show-more` (`lilyShowMore`), `accordion-nav` (`lilyAccordion`), `accordion-checkbox` (`lilyCheckboxAccordion`), `medical-banner`, `sticky-promo-banner` (`lilyDismissible`), `hover-card` (`lilyHoverCard`), `tooltip` (`lilyTooltip`), `popover`, `contextual-help` (`lilyPopover`), `clipboard-copy-button` (`lilyClipboardCopy`), `tab-bar`, `tab-bar-button`, `tab-panel` (`lilyTabs`).
  - _Overlays:_ `dialog`, `alert-dialog`, `file-dialog` (`lilyDialog`), `drawer`, `slide-out-drawer`, `sheet` (`lilyModalSurface`: a `<dialog>` opened with `showModal()`), `popup`, `overlay-container` (`lilyOverlay`), `popconfirm-dialog` (`lilyConfirm`).
  - _Menus:_ `menu`, `menu-bar` (`lilyMenu`), `dropdown-menu`, `split-button`, `action-group` (`lilyDropdownMenu`), `context-menu` (`lilyContextMenu`).
  - _Selection:_ `listbox` (`lilyListbox`), `segment-group` (`lilySegmentGroup`), `combobox` (`lilyCombobox`), `command` (`lilyCommand`); the five rating and status pickers are native radios and `<select>` bound with `x-model`.
  - _Trees:_ `tree-nav`, `tree-menu`, `file-tree` (`lilyTree`), `tree-select` (`lilyTreeSelect`), `cascader` (`lilyCascader`).
  - _Text and form inputs:_ `character-counter`, `text-area-input-with-character-counter`, `password-input-or-text-input-div`, `pin-input-div`, `tag-input-div`, `currency-input`, `text-input-with-search`, `mentions-input`, `editable`, `inline-edit-form`, `data-filter-form`, `newsletter-signup`, `date-time-now-input`, `time-picker-input`.
  - _Value controls and guided widgets:_ `slider`, `dial`, `color-radio-group`, `splitter`, `resizable`, `scroll-area`, `carousel`, `tour`, `coachmark`, `file-upload`.
  - _Container-only (role and name, no behaviour):_ `calendar-range-picker`, `emoji-character-radio-group`, `image-cropper`, `signature-pad`, `file-manager`, `float-button`, `toast`, `sonner`, `timer`.
  - _Also:_ `angle-slider-range-input`, `autosuggest`, `chat-composer`, `cookie-banner`, `field`, `lightbox-dialog`, `middle-truncation`, `navigation-menu`, `nest-nav`, `page-feedback`, `quantity-input-div`, `quick-exit-link`, `rail-nav`, `range-fieldset`, `scroll-bar`, `search-input`, `slider-button`, `sortable-list`, `tile-map`, `tool-bar`, `tour-list`, `transfer-list`, `tree-list`, `wheel-picker`.

## Develop

```sh
pnpm install
pnpm test      # vitest + jsdom, every snippet mounted under real Alpine
```

`node generate-components.mjs` regenerates the snippets, tests and stories.

Lily™ and Lily Design System™ are trademarks.
