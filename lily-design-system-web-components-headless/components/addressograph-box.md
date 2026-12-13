# AddressographBox

A box that shows a person's identification details (name, tracking information, salient notations). A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-addressograph-box>`

## Usage

From the Storybook story, `components/addressograph-box.stories.ts`.

```html
<lily-addressograph-box label="Patient identification"
  >Jane Doe · NHS 123 456 7890 · Ward 4B</lily-addressograph-box
>
```

## Attributes

- `label` — optional. Accessible name via aria-label.
- `...rest` — spread onto `this` (the host is the rendered element).

## References

- `components/addressograph-box/index.md` (canonical contract)
