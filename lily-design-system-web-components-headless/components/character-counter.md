# CharacterCounter

A counter showing remaining or used characters in a text field. Renders a `<span>` whose data attributes, visible count and delayed status are derived from the `count` and `max` attributes.

- Element: `<lily-character-counter>`

## Usage

From the Storybook story, `components/character-counter.stories.ts`.

```html
<lily-character-counter
  count="42"
  max="140"
  label="Characters remaining"
></lily-character-counter>
```

## Attributes

- `count` — number, default 0. Current character count.
- `max` — number, optional. Maximum allowed characters; when provided, enables remaining/over-limit tracking.
- `announce-delay` — number, default 1000. Milliseconds of quiet before the status takes the new count.
- `label` — optional. Accessible label via aria-label.

## References

- `components/character-counter/index.md` (canonical contract)
