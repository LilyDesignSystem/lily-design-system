# ToggleButton

A button that toggles between pressed and unpressed states, reporting state via the WAI-ARIA toggle button pattern (a native button with aria-pressed) rather than aria-pressed, matching every other framework's port.

- Element: `<lily-toggle-button>`

## Usage

From the Storybook story, `components/toggle-button.stories.ts`.

```html
<lily-toggle-button label="Notifications"></lily-toggle-button>
```

## Attributes

- `label` — REQUIRED. Accessible name, rendered as aria-label.
- `pressed` — presence-based boolean; toggled on click. Reflected back onto the host attribute so `el.hasAttribute("pressed")` and `el.toggleAttribute("pressed")` both work as an external API.
- `disabled` — presence-based boolean.

Fires a bubbling, composed "lily-change" CustomEvent<{ pressed: boolean }> whenever the state changes by user interaction.

## Keyboard

Space toggles (native `<button>` click synthesis); Enter activates (native). No custom keydown handling is needed — unlike a framework port that must call preventDefault() to stop the page scrolling on Space, a real `<button>` already suppresses that natively.

## Accessibility

- A native `<button>`: no role; announced as a toggle button.
- aria-pressed communicates pressed / not pressed.
- aria-label is the entire accessible name.

## References

- `components/toggle-button/index.md` (canonical contract)
- WAI-ARIA Button Pattern (toggle button): https://www.w3.org/WAI/ARIA/apg/patterns/button/
