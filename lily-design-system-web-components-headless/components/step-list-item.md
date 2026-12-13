# StepListItem

StepListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). An `<ol>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

- Element: `<lily-step-list-item>`

## Usage

From the Storybook story, `components/step-list-item.stories.ts`.

```html
<ol class="step-list">
  <lily-step-list-item
    status="in-progress"
    current
    label="Step 2: Shipping"
    >Shipping</lily-step-list-item
  >
</ol>
```

## Attributes

- `status` — "waiting" | "in-progress" | "finished" | "error", default "waiting". Rendered as data-status.
- `current` — presence-based boolean; sets data-current.
- `label` — optional; sets aria-label (overrides the default accessible name from the contained title text).
- `...rest` — spread onto the `<li>`.

## References

- `components/step-list-item/index.md` (canonical contract)
- WAI-ARIA aria-current: https://www.w3.org/TR/wai-aria-1.2/#aria-current
- Ant Design Steps: https://ant.design/components/steps
