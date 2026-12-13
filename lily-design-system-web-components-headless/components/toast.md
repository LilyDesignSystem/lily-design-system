# Toast

A brief auto-dismissing notification message. Renders a `<div>` live region; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Uses `role="status"` + `aria-live="polite"` by default, or `role="alert"` + `aria-live="assertive"` when `urgent`.

- Element: `<lily-toast>`

## Usage

From the Storybook story, `components/toast.stories.ts`.

```html
<lily-toast label="Success">Your changes have been saved.</lily-toast>
```

## Attributes

- `label` — optional; aria-label for the toast region.
- `urgent` — presence-based boolean. When present, uses role="alert" and aria-live="assertive" instead of role="status" and aria-live="polite".

## References

- `components/toast/index.md` (canonical contract)
- WAI-ARIA Alert Role: https://www.w3.org/TR/wai-aria-1.2/#alert
- WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status
