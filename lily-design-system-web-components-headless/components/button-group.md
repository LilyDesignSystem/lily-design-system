# ButtonGroup

A `<div role="group">` wrapper that groups related buttons together, a purely passive container with no internal state or behaviour. No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName).

- Element: `<lily-button-group>`

## Usage

From the Storybook story, `components/button-group.stories.ts`.

```html
<lily-button-group label="Form actions"
  ><button type="button">Save</button><button type="button">Cancel</button></lily-button-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.

## References

- `components/button-group/index.md` (canonical contract)
