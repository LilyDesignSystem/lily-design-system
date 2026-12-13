# InputGroup

A headless wrapper that places optional prefix and suffix addons around an input. Renders `<div role="group">` so the group is announced as a single unit by assistive technologies. The consumer places the actual input as children; the addons are rendered through the prefix and suffix props.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. aria-label for the group.
- `prefix` — JSX.Element, optional. Addon before the input.
- `suffix` — JSX.Element, optional. Addon after the input.
- `children` — JSX.Element, required. The input element(s).
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<InputGroup
  label="Amount"
  prefix={<span>$</span>}
  suffix={<span>USD</span>}
>
  <input type="number" />
</InputGroup>
```

```tsx
<InputGroup
  label="Amount"
  prefix={<span>$</span>}
>
  <input type="number" />
</InputGroup>
```

```tsx
<InputGroup
  label="Search"
  prefix={<SearchIcon />}
  suffix={<button>Clear</button>}
>
  <input type="search" />
</InputGroup>
```

## Keyboard

- None at the group level; children provide their own.

## Accessibility

- role="group" wraps the input + addons as a single semantic group
- aria-label on the group describes what the bundle represents
- Addons rendered as `<span>` with hook classes for consumer CSS

## Internationalization

- label and addon content all consumer-supplied

## References

- WAI-ARIA role="group": https://www.w3.org/TR/wai-aria-1.2/#group
