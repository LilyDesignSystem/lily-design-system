# AvatarText

The text/initials fallback within an Avatar. Renders a `<span aria-hidden="true">` containing the initials or short text that represents the user when no image is available. Must be used inside an Avatar container — aria-hidden prevents duplicate announcements since the parent Avatar already carries an aria-label.

No attributes beyond the shared class hook.

- Element: `<lily-avatar-text>`

## Usage

From the Storybook story, `components/avatar-text.stories.ts`.

```html
<lily-avatar-text>JD</lily-avatar-text>
```

## References

- `components/avatar-text/index.md` (canonical contract)
