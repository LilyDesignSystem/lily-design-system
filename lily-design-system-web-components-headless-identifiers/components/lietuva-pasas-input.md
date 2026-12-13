# LietuvaPasasInput

A headless input for entering Lithuania's Pasas (passport).

- Element: `<lily-lietuva-pasas-input>`

## Usage

From the Storybook story, `components/lietuva-pasas-input.stories.ts`.

```html
<lily-lietuva-pasas-input label="Pasas (Passport Number)"></lily-lietuva-pasas-input>
```

## Format

8-digit passport or identity card number.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/lietuva-pasas-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Lithuanian_passport
