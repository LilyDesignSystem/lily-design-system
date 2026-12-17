# FlexStack

## Metadata

- Component: flex-stack
- PascalCase: FlexStack
- Description: a flex layout container for vertical or horizontal stacking with consistent gap
- Purpose: Lines items up in a row or column with an even gap.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .flex-stack
- Interactive: no

## Key Behaviors

- Inline style `display: flex; flex-direction: {direction}; gap: {gap};`
- Optional `align-items` and `justify-content` applied when provided
- `data-direction` attribute mirrors the direction prop for consumer CSS hooks
- No width, sizing, or visual treatment is applied
- With `inlineStyle` false, no `style` attribute at all: the layout is exposed as `data-direction`, `data-gap`, and
  `data-align` / `data-justify` (each only when its prop is set), and the consumer's stylesheet lays it out (see
  "Without a style attribute")

## ARIA

- None — purely structural

## Keyboard

- None — focusable children manage their own keyboard behavior

## Props

- `direction`: "row" | "column" (default: "column") -- flex direction
- `gap`: string (default: "1rem") -- gap CSS value
- `align`: string (optional) -- align-items value
- `justify`: string (optional) -- justify-content value
- `inlineStyle`: boolean (default: true) -- false writes no `style` attribute and exposes the layout as `data-*`
  (`inline-style` in Web Components, `InlineStyle` in Blazor, the `inlineStyle` param in Nunjucks; in HTML and Alpine,
  write the element without `style`)
- `children`: slot -- laid-out content
- `...restProps`: any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <div> element with class="flex-stack"
- [ ] Inline style sets display: flex
- [ ] Inline style sets flex-direction to direction prop
- [ ] Inline style sets gap to gap prop
- [ ] align-items applied when align prop provided
- [ ] justify-content applied when justify prop provided
- [ ] data-direction attribute matches direction prop
- [ ] With inlineStyle false: no style attribute on the server-rendered or client-rendered root, or after a prop change
- [ ] With inlineStyle false: data-gap, and data-align / data-justify when set, mirror their props
- [ ] By default (inlineStyle true) the output is unchanged: the inline style, and no data-gap, data-align or data-justify
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Without a style attribute

A server-rendered `style` attribute is dropped by a Content Security Policy whose `style-src` has no
`'unsafe-inline'` (see `docs/content-security-policy.md`). Pass `inlineStyle={false}` and the component writes the
class hook and the chosen layout as `data-*` attributes, never a `style` attribute, on the first render and after any
prop change. The values are then names for the consumer's stylesheet, not CSS: `gap="sm"` becomes `data-gap="sm"`,
which a rule such as `.flex-stack[data-gap="sm"] { gap: var(--theme-space-sm); }` reads. In this mode the component
sets no `display`, so the stylesheet says `.flex-stack { display: flex; }`. No `!important` is needed: a class and
attribute selector meets no inline style to override. The same rules style any element that carries the hook, such as a
`<ul class="flex-stack">`. Recipe: `recipes/grid/without-style-attribute.html`.

Stack, cluster and inset (tasks.md P96-T11): `recipes/flex-stack/stack-cluster-inset.html` maps named gaps
(`2xs`, `xs`, `sm`, `md`, `lg`) to the theme's `--lily-space-*` tokens, wraps a row of actions in source order with no
spacer (a row with no element left is not drawn), and insets a Container; `recipes/flex-stack/on-a-list-or-form.html`
puts the same classes on a `<form>` and a `<ul>` with no wrapper. Tested in `browser-tests/layout-recipes.browser.ts`.

Status: Svelte (2026-12-17, tested under `style-src 'self'` in Chromium, Firefox and WebKit). React, Vue, Solid, Angular, Blazor (`InlineStyle`) and Nunjucks (the `inlineStyle` param) on 2026-12-17 (tasks.md P96-T28), unit-tested
for no `style` attribute at first render and after a prop change, not yet in a browser under a policy. Web
Components never writes a `style` attribute for `flex-stack`, so `inline-style` is accepted and changes nothing. HTML and
Alpine are markup the consumer writes: their files document the same element without `style`. Swift and Kotlin need none.

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .flex-stack in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/flex-stack.html
- MDN flexbox: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout
