# Affix

A wrapper that pins its content to a viewport position while the page scrolls. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Purely structural; no ARIA semantics.

RESOLVED DEVIATION (was flagged during the 2026-09-06 batch as a candidate third inline-style exception): rather than setting `position`/ `top`/`bottom` directly, this component sets only CSS custom properties (`--affix-offset-top`, `--affix-offset-bottom`) via inline style — a form already pre-sanctioned by AGENTS/headless.md ("CSS custom properties applied as variables"), so it does not need a new named exception the way FloatButton's `position: fixed` and ThemeProvider's `display: contents` did. The actual `position: sticky` declaration belongs in the consumer's own stylesheet, targeting the `.affix` class hook, exactly like every other visual decision in this catalog: .affix { position: sticky; top: var(--affix-offset-top, 0); } `data-offset-top`/`data-offset-bottom` are kept too, for a consumer who prefers reading the raw attribute over the CSS variable.

- Element: `<lily-affix>`

## Usage

From the Storybook story, `components/affix.stories.ts`.

```html
<lily-affix offset-top="0">Pinned content</lily-affix>
```

## Attributes

- `offset-top` — number (px), optional.
- `offset-bottom` — number (px), optional.
- `...rest` — spread onto `this` (the host is the rendered element).

## References

- `components/affix/index.md` (canonical contract)
- MDN position: sticky: https://developer.mozilla.org/docs/Web/CSS/position#sticky
