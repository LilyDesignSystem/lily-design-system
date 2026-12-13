# ButtonGroup

A wrapper that groups related buttons together as a single accessible group. Renders a generic container with role="group" and an aria-label so assistive technology announces the group as a unit. The component is purely structural and applies no visual styling — consumers provide all CSS.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, REQUIRED. aria-label for the group.
- `children` — JSX.Element, required. The related buttons.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ButtonGroup label="Document actions">
  <button>Save</button>
  <button>Cancel</button>
</ButtonGroup>
```

```tsx
<ButtonGroup label="Pagination">
  <button>Previous</button>
  <button>Next</button>
</ButtonGroup>
```

## Accessibility

- role="group" identifies the container as a group of related controls
- aria-label provides the accessible name for the group

## Internationalization

- The label prop is consumer-supplied for localized accessible names

## References

- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
- USWDS Button group: https://designsystem.digital.gov/components/button-group/
