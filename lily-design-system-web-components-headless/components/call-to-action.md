# CallToAction

A prominent prompt encouraging user action. Renders as an `<a>` when `href` is provided (navigation CTAs), or a `<button type="button">` otherwise (action CTAs) — dual-mode, for correct semantic HTML.

Deviation from the canonical AGENTS.md "HTML tag" metadata field (which says `<div>`): svelte-headless and react-headless both confirm the dual-mode `<a>`/`<button>` rendering with no wrapping div; html-headless's minimal demo (a bare aria-labelled div) is the outlier here. Followed the 2-of-3 majority and headless.md's "most specific semantic element" rule.

- Element: `<lily-call-to-action>`

## Usage

From the Storybook story, `components/call-to-action.stories.ts`.

```html
<lily-call-to-action href="/signup">Sign Up Now</lily-call-to-action>
```

## Attributes

- `href` — optional. If present, renders as a link.
- `label` — optional. aria-label override.
- `disabled` — presence-based boolean; button mode only (links cannot be natively disabled).

## Keyboard

Tab to focus; Enter activates either mode; Space activates button mode only (native behaviour, no JS needed).

## References

- `components/call-to-action/index.md` (canonical contract)
