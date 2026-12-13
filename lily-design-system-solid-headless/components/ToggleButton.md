# ToggleButton

A headless toggle button: a native `<button>` with aria-pressed, the WAI-ARIA toggle button pattern. Supports click and keyboard (Space key) interaction. The pressed state is bindable for two-way data flow. For actions that stay on, such as Bold, Mute or Favourite; for a setting that turns on or off, use SwitchButton (role="switch").

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `pressed` — boolean, default false. Whether the toggle is on. Bindable.
- `disabled` — boolean, default false. Whether the toggle is disabled.
- `children` — JSX.Element, optional. Button content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<ToggleButton
  label="Dark mode"
  pressed={pressed}
  onChange={setPressed}
/>
```

```tsx
<ToggleButton
  label="Mute audio"
  pressed={muted}
  onChange={setMuted}
  disabled={locked}
/>
```

## Keyboard

- Space: toggles between on and off states
- Enter: activates the button (native button behavior)

## Accessibility

- A native `<button>`: no role is needed; a screen reader says "toggle button"
- aria-pressed={pressed} communicates the current state ("pressed" / "not pressed")
- aria-label={label} provides the accessible name

## Internationalization

- The label prop accepts any translated string
- No hardcoded strings

## References

- WAI-ARIA Button Pattern (toggle button): https://www.w3.org/WAI/ARIA/apg/patterns/button/
- aria-pressed: https://www.w3.org/TR/wai-aria-1.2/#aria-pressed
