# Content Security Policy

How to run Lily™ under a strict Content Security Policy (CSP). Lily ships no stylesheet and makes no third-party request, so
most components need nothing from your policy. There are two exceptions. Alpine's standard build, and older releases of the
Blazor helper packages, need `'unsafe-eval'` in `script-src`. Ten components write a `style` attribute, depending on how you
render them.

## A policy to start from

```text
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'
```

The HTML examples app runs its 16 composed pages, its catalog and all 674 component pages under this policy with no violation
(`e2e/csp.spec.ts`). Its demo pages get there by applying `style` values through the CSSOM, so that result does not extend to your
own server-rendered or static markup for the components below.

## Catalogs that need `'unsafe-eval'`

| Catalog                                       | What needs it                                                                     | Without it                                                                                |
| --------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Blazor helper packages older than those below | They run their browser code through `eval`                                        | That part does nothing and reports no error: focus is not moved and a choice is not saved |
| Alpine                                        | The standard `alpinejs` build turns each `x-` expression into code in the browser | The expressions do not run. Use `@alpinejs/csp` (below)                                   |
| Every other catalog                           | Nothing, and nor do Blazor's own components (`LilyDesignSystem.Blazor.Headless`)  |                                                                                           |

`script-src 'self' 'unsafe-eval'` still blocks inline scripts and other origins, but it weakens the policy: a flaw that lets an
attacker's text reach `eval` can then run it.

From these versions, released on 2026-12-31, a Blazor helper needs no exception, since its browser code is in script files that
your app serves from `_content/`: Calendar 0.11.0, ColorPicker 0.3.0, DataGrid 0.13.0, DateTimePicker 0.4.0, Filter 0.5.0,
GanttChart 0.12.0, KanbanBoard 0.11.0, LocalePicker 0.6.0, MarkdownEditor 0.3.0, MotionPicker 0.5.0, OrgEditor 0.3.0,
PickerBar 0.10.0, SearchPicker 0.4.0, SharePicker 0.6.0, TextSizePicker 0.7.0, ThemePicker 0.8.0 and TimeZonePicker 0.3.0.

### Alpine without `'unsafe-eval'`

Use Alpine's build for strict policies, `@alpinejs/csp`, in place of `alpinejs`. It reads expressions with a parser of its own.
Every scripted component snippet and the four helpers (data grid, kanban board, calendar, Gantt chart) come out the same in
Chromium with that build under `script-src 'self'` as with the standard build and no policy
(`e2e/csp.spec.ts` in the Alpine examples app, version 3.17.6).

- **Take the new snippets.** `wheel-picker`, `range-fieldset` and the four helpers changed for this. Paste each snippet again from
  the same release as its plugin, since the new markup calls methods that older plugins do not have:
  `@lilydesignsystem/alpine-headless` 0.12.0, `alpine-data-grid` 0.3.0, and `alpine-calendar`, `alpine-gantt-chart` and
  `alpine-kanban-board` 0.2.0.
- **A helper's options come from the scope around it.** This build cannot read `window.gridOptions`. Register them, then wrap the snippet:

  ```js
  Alpine.data("orders", () => ({ gridOptions: { columns, rows, labels } }));
  ```

  ```html
  <div x-data="orders"><!-- the data grid snippet --></div>
  ```

- **Your own expressions** may use names, calls, comparisons, arithmetic and `a ? b : c`. They may not use template literals, arrow
  functions, spread, `?.`, `??`, `if`, two statements in one attribute, globals such as `String`, or `x-html`. Put that code in
  `Alpine.data`. At least fifteen of the example
  app's composed pages still use such expressions, so they need the standard build.

## Components that write a `style` attribute

These ten are sized by a prop: `affix`, `clamp-text`, `container-with-fixed-width`, `container-with-fluid-width`, `flex-stack`,
`float-button`, `grid`, `masonry`, `sticky-promo-banner`, `theme-provider`.

| Catalog                | What the ten do                                                                  | Under `style-src 'self'`          |
| ---------------------- | -------------------------------------------------------------------------------- | --------------------------------- |
| Svelte, React, Vue     | Write a `style` attribute                                                        | Blocked when rendered on a server |
| HTML, Nunjucks, Alpine | Write a `style` attribute in markup (Alpine has no `sticky-promo-banner` one)    | Blocked                           |
| Angular, Blazor        | Write `data-*` for your CSS, on purpose, except `flex-stack` and `grid`          | Passes, except those two          |
| Web Components         | Set styles through the CSSOM, or write `data-*`; `float-button` has an attribute | Passes, except `float-button`     |

When the attribute is blocked the browser drops it silently: the component renders, but without its size. The console reports a
CSP violation.

This is deliberate: moving to the CSSOM would lose the layout until a script runs, and static markup has no script. You have two ways through:

- **Allow style attributes only.** Add `style-src-attr 'unsafe-inline'`. A `style` attribute then works, and a `<style>` element
  stays blocked by `style-src 'self'`. Checked in Chromium on 2026-11-04. A `nonce` cannot do this: nonces do not apply to style
  attributes.
- **Size them from your stylesheet.** Leave the prop unset and set the value on your own class. `clamp-text` reads
  `--clamp-text-lines`, so a rule on your class is enough.
- **Turn the style attribute off.** `flex-stack` and `grid` take `inlineStyle={false}` in Svelte, React, Vue, Solid and
  Angular, `InlineStyle="false"` in Blazor, `inlineStyle: false` in Nunjucks and `inline-style="false"` in Web Components
  (whose `flex-stack` never writes one). They write no `style` attribute, and expose the layout as `data-*`
  (`data-direction`, `data-gap`, `data-columns`, ...) for your stylesheet, which can then say what the props cannot, such as
  a column limit and container-query breakpoints. In HTML and Alpine, write the element with those `data-*` and no `style`.
  Svelte is tested under `style-src 'self'` at first render and on resize
  (`browser-tests/layout-without-style.browser.ts`); the other catalogs are unit-tested for no `style` attribute (tasks.md
  P96-T28). Recipe `recipes/grid/without-style-attribute.html`.

## The no-flash theme snippet

The snippet that applies a saved theme before first paint is an inline script. Serve it as a file, as the HTML examples app does
with `assets/js/theme-boot.js`, or add its hash to `script-src`.

## Your own markup

- No inline event handlers. `onclick="…"` fails under `script-src 'self'`, and only when it is clicked.
- Setting `element.style` from a script is not blocked. Only the attribute in markup, or `setAttribute("style", …)`, is.

## Sources

- [spec/testing](../spec/testing/index.md#content-security-policy)
- [MDN: Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy)
- [MDN: style-src-attr](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/style-src-attr)

---

Lily™ and Lily Design System™ are trademarks.
