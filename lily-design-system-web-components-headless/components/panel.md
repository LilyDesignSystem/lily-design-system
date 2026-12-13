# Panel

A generic content panel: a `<div role="group">` named by its required label (the contract's `<div>`; an unnamed `<section>` adds nothing, and a group keeps a page of panels out of the landmark list).

- Element: `<lily-panel>`

## Usage

From the Storybook story, `components/panel.stories.ts`.

```html
<lily-panel label="Settings"><p>Adjust your preferences below.</p></lily-panel>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<div>`.

## References

- `components/panel/index.md` (canonical contract)
- ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
