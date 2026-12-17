# Button

A generic clickable button element.

See `components/button/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `DisabledFocusable`: bool (default false) — with the `disabled` attribute, the button stays focusable: `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing (the consumer's `@onclick` is not attached)
- `CssClass`: string — extra CSS classes appended to `button`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Button>
    Content
</Button>
```
