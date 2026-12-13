# StepList

An ordered list of StepListItem components showing progress through a multi-step process.

- Element: `<lily-step-list>`

## Usage

From the Storybook story, `components/step-list.stories.ts`.

```html
<lily-step-list
  label="Checkout"
  current="1"
  ><li data-status="finished">Cart</li>
  <li
    data-status="in-progress"
    aria-current="step"
  >
    Shipping
  </li>
  <li data-status="waiting">Payment</li></lily-step-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `current` — optional, 0-based index. A data hook for the active step, exposed as data-current for consumer styling — not itself an ARIA attribute (aria-current="step" belongs to the individual item).
- `...rest` — spread onto the `<ol>`.

## References

- `components/step-list/index.md` (canonical contract)
- Ant Design Steps: https://ant.design/components/steps
