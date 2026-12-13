# StepList

An ordered list of step items showing progress through a multi-step process. Renders an `<ol>` with optional `aria-label` and `data-current` hooks. Children are typically `StepListItem` components.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. aria-label for the list.
- `current` — number, optional. Index of the current step (0-based) for `data-current`.
- `children` — JSX.Element, required. step-list-item children.
- `...restProps` — additional HTML attributes spread onto the `<ol>`.

## Usage

```tsx
<StepList
  label="Sign up"
  current={1}
>
  <StepListItem status="finished">Account</StepListItem>
  <StepListItem
    status="in-progress"
    current
  >
    Profile
  </StepListItem>
  <StepListItem status="waiting">Confirm</StepListItem>
</StepList>
```

## Accessibility

- `<ol>` provides list semantics
- aria-label is optional

## Internationalization

- label is consumer-supplied

## References

- Ant Design Steps: https://ant.design/components/steps
