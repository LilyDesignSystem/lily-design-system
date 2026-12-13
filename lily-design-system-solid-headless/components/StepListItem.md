# StepListItem

One step in a step list. Status is exposed as `data-status`. When `current=true`, `data-current` is set so assistive tech announces the active step.

## Props

- `class` — string, optional. CSS class name.
- `status` — "waiting" | "in-progress" | "finished" | "error", default "waiting".
- `current` — boolean, default false. When true, sets data-current.
- `label` — string, optional. aria-label override.
- `children` — JSX.Element, optional. Step content (typically title + description).
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<StepListItem
  status="in-progress"
  current
>
  <strong>Profile</strong>
  <span>Add your photo</span>
</StepListItem>
```

## Accessibility

- data-current when current=true
- aria-label optional

## Internationalization

- All user-facing strings are consumer-supplied via children/label

## References

- Ant Design Steps: https://ant.design/components/steps
- aria-current: https://www.w3.org/TR/wai-aria-1.2/#aria-current
