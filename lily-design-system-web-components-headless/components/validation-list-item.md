# ValidationListItem

ValidationListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). A `<ul>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

- Element: `<lily-validation-list-item>`

## Usage

From the Storybook story, `components/validation-list-item.stories.ts`.

```html
<ul class="validation-list">
  <lily-validation-list-item status="passed">At least 8 characters</lily-validation-list-item>
</ul>
```

## Attributes

- `status` — "pending" | "passed" | "failed", default "pending". Rendered as data-status.
- `label` — optional; sets aria-label (overrides the accessible name computed from the rule text).
- `...rest` — spread onto the `<li>`.

## References

- `components/validation-list-item/index.md` (canonical contract)
- US Web Design System Validation: https://designsystem.digital.gov/components/validation/
- WCAG 1.4.1 Use of Color: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color
