# ValidationList

A live-feedback list of ValidationListItem components — input validation rules with pending, passed, and failed states. `aria-live="polite"` so status changes on descendants are announced unobtrusively.

- Element: `<lily-validation-list>`

## Usage

From the Storybook story, `components/validation-list.stories.ts`.

```html
<lily-validation-list label="Password requirements"
  ><li data-status="pending">At least 8 characters</li>
  <li data-status="passed">Contains a number</li>
  <li data-status="failed">Contains a symbol</li></lily-validation-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name naming the field/list, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/validation-list/index.md` (canonical contract)
- US Web Design System Validation: https://designsystem.digital.gov/components/validation/
- WAI-ARIA aria-live: https://www.w3.org/TR/wai-aria-1.2/#aria-live
