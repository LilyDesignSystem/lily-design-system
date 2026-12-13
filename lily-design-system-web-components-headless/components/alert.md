# Alert

A live-region `<div>` for status/error/warning/info messages. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

- Element: `<lily-alert>`

## Usage

From the Storybook story, `components/alert.stories.ts`.

```html
<lily-alert
  heading="Error"
  type="error"
  >Something went wrong.</lily-alert
>
```

## Attributes

- `type` — "info" | "success" | "warning" | "error", default "info". Exposed as data-type.
- `heading` — optional; rendered in `<p>``<strong>`.
- `role` — "alert" | "status", default "alert".
- `live` — "assertive" | "polite" | "off"; overrides the role-derived default (assertive for alert, polite for status).

## References

- `components/alert/index.md` (canonical contract)
