# Character

A single character display element. Renders a `<span>` wrapper around the character content: `role="img"` + `aria-label` for a meaningful character, or `role="presentation"` + `aria-hidden="true"` for a decorative one.

- Element: `<lily-character>`

## Usage

From the Storybook story, `components/character.stories.ts`.

```html
<lily-character label="Check mark">✓</lily-character>
```

## Attributes

- `label` — accessible description of the character; omitted when decorative.
- `decorative` — presence-based boolean, default false. When present, hides the character from assistive technology.

## References

- `components/character/index.md` (canonical contract)
