# DialGroup

A `<div role="group">` that semantically groups a set of Dial components. No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName). Individual dials handle their own keyboard interaction; there is none at the group level.

- Element: `<lily-dial-group>`

## Usage

From the Storybook story, `components/dial-group.stories.ts`.

```html
<lily-dial-group label="Thermostat controls"
  ><span>72°</span><span>Humidity 45%</span></lily-dial-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.

## References

- `components/dial-group/index.md` (canonical contract)
