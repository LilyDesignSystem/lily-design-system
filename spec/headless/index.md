# Headless

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily™'s headless layer ships semantic HTML, ARIA, focus management, and keyboard behaviour with zero visual decisions; consumers supply every stylesheet, font, icon, and string.

## Scope

This topic covers the binding rules for the seven headless component libraries (HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks): markup conventions, the accessibility-second principle, behaviour boundaries (what a component owns versus what the consumer owns), the prohibition on shipped CSS/fonts/icons, the one structurally-required inline style, and the `data-*` versus ARIA attribute split.

It does **not** cover: visual theming (see [theme](../theme/index.md)), the full accessibility contract and testing baseline (see [accessibility](../accessibility/index.md)), per-component naming and suffix-to-element mappings (see [components](../components/index.md)), or example-app styling and routes (see [examples](../examples/index.md)).

## Principles and rules

- The headless library ships markup, ARIA, focus management, and keyboard semantics; consumers ship every visual decision.
- Choose the most specific semantic HTML element that fits (`<button>`, `<dialog>`, `<details>`, `<nav>`, `<article>`, `<figure>`) before reaching for `<div>` or `<span>`. The canonical HTML tag for each component is fixed in `components/{slug}/AGENTS.md` under "HTML tag" and is the single source of truth.
- The first attribute on the root element is always the kebab-case base class plus the consumer's optional class hook (`className` / `class` / `CssClass`), so consumer CSS can target any component with one selector. No additional component-defined classes appear on the root unless the canonical spec calls them out.
- Inner sub-classes (e.g. `byline-authors`, `feature-photo-caption`) are kebab-case derivatives of the base class and are stable contracts: do not rename or remove them between versions.
- Spread the framework's "rest props" pattern onto the root element so consumers can pass through arbitrary HTML attributes (`id`, `data-*`, event handlers, ARIA overrides) without the component blocking them.
- Reach for native semantics first; add ARIA only where the canonical AGENTS spec demands it. `role="button"` on a `<div>` is a smell — use `<button>`.
- ARIA attributes that ride along with semantic elements are the responsibility of the component, not the consumer. The component renders them based on its props.
- WCAG 2.2 AAA is the target. Colour contrast and focus-ring visibility are the consumer's CSS concern; semantic structure and keyboard reachability are the component's concern.
- No stylesheets, fonts, images, icon assets, or CSS framework dependencies (Tailwind, DaisyUI, Bootstrap) shipped. The base class is the only contract for consumer CSS.
- **Predictability is a feature.** Names, tags and sub-classes follow the suffix table in [components](../components/index.md), so a component's behaviour is derivable from its slug and its `AGENTS.md`; an exception is documented in that component's `AGENTS.md`, never left implicit. Code that a person or a language model can read and predict is also code either can modify safely.

## Markup contract

The root element of every component carries exactly the base class plus the consumer hook, then any spread rest props.

```html
<!-- byline component: base class "byline" + consumer hook, then rest props -->
<p
  class="byline {consumer class}"
  id="article-byline"
  data-variant="compact"
>
  <span class="byline-authors">…</span>
  <span class="byline-date">…</span>
</p>
```

| Layer             | Owner    | Rule                                                                        |
| ----------------- | -------- | --------------------------------------------------------------------------- |
| Element choice    | Lily     | Most specific semantic element; canonical in `components/{slug}/AGENTS.md`. |
| Base class        | Lily     | Kebab-case, equals the slug; the single selector contract.                  |
| Class hook        | Consumer | `className` / `class` / `CssClass`, merged onto the root.                   |
| Inner sub-classes | Lily     | `{base}-{part}` kebab-case; stable across versions.                         |
| Rest props        | Consumer | Spread onto root: `id`, `data-*`, handlers, ARIA overrides.                 |

The framework-specific rest-props mechanism:

| Framework | Mechanism                          |
| --------- | ---------------------------------- |
| React     | `{...restProps}`                   |
| Svelte    | `{...$$restProps}` / `@attributes` |
| Vue       | `v-bind="$attrs"`                  |
| Angular   | `additional-attributes`            |
| Blazor    | `@attributes`                      |

## Behaviour boundaries

| Component owns                                                                                                          | Consumer owns                |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Focus management inside the component                                                                                   | Data fetching, network state |
| Keyboard navigation between own children                                                                                | Locale-specific formatting   |
| Open/close internal state via bindable props                                                                            | Persistence                  |
| `IntersectionObserver` / scroll listeners that belong to the component (`Visible`, `Scroller*`, `VideoPlayer.autoplay`) | Animation choreography       |
| ARIA, roles, states, properties on its own elements                                                                     | Page-level routing           |

### Unused means free (2026-12-13, tasks.md P82-T2)

A component at rest costs nothing. A closed popup, a hidden tooltip, a collapsed panel or a paused carousel keeps no
timers, no intervals, no observers and no document- or window-level listeners. Each starts when the component is in use
(open, shown, playing) and stops when it is not, or when the component leaves the page. Listeners on the component's own
elements are not counted: they cost nothing until the person reaches them.

- **Audit** (all ten web catalogs): `toast`, `carousel` and `timeout-dialog` keep no timers at all (the consumer drives
  dismissal, slides and the countdown); `dropdown-menu` and `context-menu` listen only on their own elements, with light
  dismiss left to the Popover API; `tooltip`'s shared trigger adds its document `keydown` (Escape) only while shown.
- **Fixed**: `combobox`'s `statusDelay` timer ran while the list was closed, once on mount and again after every change of
  value, only to clear an empty status. In Svelte, React, Solid, Vue, Angular and Web Components it now clears the status at
  once when closed and schedules nothing; the Web Components element also clears it when removed. In Alpine, the
  combobox, tree select, popover and both menus listened for an outside click on the document for as long as they
  existed (`@click.document`); `closeOnOutsideClick` now adds that listener when one opens and removes it when it closes
  or is destroyed.
- **One exception**: a `rail-nav` tooltip's `MutationObserver` watches its own rail's `data-state`, so a tooltip under the
  pointer follows the rail as it folds. It observes one attribute of its own container, never the document.
- **Tested** in nine catalogs (Svelte, React, Solid, Vue, Angular, Web Components, Alpine, Nunjucks and HTML):
  each catalog's `unused-means-free` test renders every audited component at rest with the timers faked and
  `document.addEventListener` and `window.addEventListener` watched, and finds nothing outstanding. A framework's own
  shared listeners (Svelte's event delegation and form-reset listener, React DOM's dispatchers) are not the component's
  and are left out by name. HTML's test runs in Chrome under WebdriverIO: it puts the watch on, then writes the page
  again from the shipped file with `document.open()`, which drops the first run's listeners and runs the scripts again,
  watched.
- **Blazor**, whose bUnit tests cannot run its script modules, is covered by what they share and by reading the rest: its
  `Combobox.razor.js` and `Tooltip.razor.js` are generated by `bin/sync-shared-modules` from the same source as Nunjucks'
  `combobox.js` and `tooltip-trigger.js`, which the Nunjucks test runs; `Popover.razor.js` listens only on its own
  elements; and the C# combobox sets an empty status at once, starting its `Task.Delay` only when there are words to say.

## Render errors

Lily catches nothing (tasks.md P50-T24). A headless component renders no fallback of its own and wraps no child in an error
boundary: an error thrown while rendering a child of a Lily component, or the component itself, reaches the consumer's error
handling unchanged. What a framework then shows is the consumer's choice, as any error is:

| Framework                              | Where the error goes                                                                                     | Tested                                                                |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| React                                  | the nearest error boundary (`getDerivedStateFromError`, `componentDidCatch`); with none, `render` throws | `lily-design-system-react-headless/components/render-errors.test.tsx` |
| Vue                                    | the nearest `onErrorCaptured`, then `app.config.errorHandler`                                            | `lily-design-system-vue-headless/components/render-errors.test.ts`    |
| Svelte                                 | the nearest `<svelte:boundary>`; with none, `mount` throws                                               | `lily-design-system-svelte-headless/components/render-errors.test.ts` |
| Solid                                  | the nearest `<Errored>` (Solid 2's error boundary)                                                       | `lily-design-system-solid-headless/components/render-errors.test.tsx` |
| Angular                                | the application's `ErrorHandler`                                                                         | not tested                                                            |
| Blazor                                 | the nearest `<ErrorBoundary>`; with none, the circuit's error UI                                         | not tested                                                            |
| HTML, Web Components, Alpine, Nunjucks | the consumer's own code that renders or upgrades the markup                                              | not applicable                                                        |

So a page that must keep working when one part fails puts its own boundary round that part; Lily never hides a failure
behind a partly rendered control.

## Visual decisions and the one allowed inline style

- No stylesheets shipped; no inline `style="..."` attributes **except** where structurally required — e.g. `display: contents` on `ThemeProvider`, or CSS custom properties applied as variables.
- No bundled fonts, images, or icon assets. Components that visualise something (chart, QR code, signature pad, mockup device frame) accept the visual content as `children` / a slot; the consumer supplies SVG, canvas, image, or library output.

```html
<!-- ThemeProvider: the only structurally-required inline style -->
<div
  class="theme-provider"
  style="display: contents"
  data-theme="dark"
>
  …
</div>
```

## data-* versus ARIA

- `data-*` attributes are for state the consumer's CSS or JS may want to observe — `data-visible`, `data-active`, `data-step-index`, `data-currency-code`, `data-width`, `data-remaining-seconds`.
- ARIA attributes are for assistive technology.
- Use `data-*` rather than inventing new ARIA attributes when a state is for the consumer, not assistive technology.

## Acceptance criteria

- [x] Each component's root element renders the kebab-case base class plus the consumer class hook as its first class contract, with rest props spread onto the root.
- [ ] Each component uses the most specific semantic HTML element, matching the canonical "HTML tag" in `components/{slug}/AGENTS.md`. Real defect found 2026-09-06: `components/red-amber-green-radio-group/AGENTS.md` and `components/red-orange-yellow-green-blue-radio-group/AGENTS.md` are internally self-contradictory (state "HTML tag: `<div>`" while also describing a rendered `<select>`), and the seven headless catalogs disagree with each other — svelte/react/vue implement it as a native `<select>`, angular/blazor/nunjucks as `<div role="radiogroup">`. Needs a canonical-shape decision before either the docs or the 3-of-7 minority catalogs can be brought in line; see the related, still-open `internationalization` topic item (the `<select>` catalogs also hardcode English option text).
- [x] Inner sub-classes follow `{base}-{part}` kebab-case and are stable across versions.
- [ ] No component ships a stylesheet, font, icon asset, or CSS framework dependency; no inline `style` except the structurally-required cases (e.g. `display: contents` on `ThemeProvider`).
- [x] No component performs data fetching, network state, locale formatting, persistence, animation choreography, or page-level routing.
- [x] Consumer-observable state uses `data-*`; assistive-technology state uses ARIA.
- [ ] Per-framework CSS class-name audit: 583 / 608 components in every headless subproject reference their canonical kebab-case base class (spec §11.4).

## Modal stack (2026-12-17, tasks.md P96-T31, P96-T35)

Every catalog with script has one modal stack (`Dialog/modal.ts` in Svelte, `modal-stack.ts` in the others, and the HTML
drawer, sheet and slide-out drawer). Its globals are `Symbol.for` keys, so modals from several Lily catalogs on one page
share one stack.

- Modals under the top one are made `inert`, and each gets its own `inert` value back when it is on top again. Native
  modality should do this, but WebKit lets Shift+Tab leave the top modal and reach the one opened before it. A lower
  modal that contains the top one in the DOM (an alert inside a dialog) is left alone, since making it inert would make
  the top one inert too.
- Without `showModal()` (jsdom, very old browsers), the stack makes every element beside the path from `<body>` to an
  open modal `inert` and `aria-hidden="true"`. It records each element's own values once, and gives them back only
  after the last fallback modal closes, whatever order the modals close in. A modal inside a shadow root is P96-T54.
- Focus return: Escape in a `dropdown-menu` returns focus to its trigger in every catalog with the code.
- `disabledFocusable` on `button` sets `aria-disabled="true"` and refuses the click, instead of native `disabled`, so a
  busy button keeps focus (the unsaved-changes composition). HTML and Alpine buttons are markup and write it themselves.

## Related topics

- [accessibility](../accessibility/index.md) — the WCAG 2.2 AAA and WAI-ARIA contract the headless layer implements
- [components](../components/index.md) — canonical catalog, suffix-to-element mapping, naming patterns
- [theme](../theme/index.md) — where colour, spacing, and typography actually live
- [examples](../examples/index.md) — the styled reference apps that consume the headless layer
- [frameworks](../frameworks/index.md) — the seven headless libraries and their rest-props mechanisms

## Sources

- [AGENTS/headless.md](../../AGENTS/headless.md)
- [AGENTS/accessibility.md](../../AGENTS/accessibility.md)
- [spec/index.md](../index.md) §4.1 (Headless), §11.4 (per-framework class-name audit)

---

Lily™ and Lily Design System™ are trademarks.
