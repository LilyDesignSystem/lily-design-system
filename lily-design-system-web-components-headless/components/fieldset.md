# Fieldset

A native `<fieldset>` with a `<legend>` child for semantic form grouping. No custom ARIA is needed — the native elements provide group semantics and labelling on their own, and the native `disabled` attribute propagates to every descendant control for free.

- Element: `<lily-fieldset>`

## Usage

From the Storybook story, `components/fieldset.stories.ts`.

```html
<lily-fieldset legend="Contact details"
  ><label>Name <input type="text" /></label
></lily-fieldset>
```

## Attributes

- `legend` — REQUIRED. Text for the `<legend>` element.
- `disabled` — presence-based boolean.

## References

- `components/fieldset/index.md` (canonical contract)
