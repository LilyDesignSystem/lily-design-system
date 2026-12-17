# SwitchButton

A toggle switch for turning a setting on or off.

See `components/switch-button/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `CssClass`: string — extra CSS classes appended to `switch-button`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<SwitchButton Label="...">
    Content
</SwitchButton>
```

## Form value (tasks.md P96-T45)

`Name`, `Value` (default `"on"`), `Form` and `Disabled`: a hidden input inside the button sends `Name=Value` while the switch is on, nothing while it is off or `Disabled`, and a form reset puts `@bind-Checked` back to its first value (`wwwroot/form-reset.js`; not under static rendering). A `disabled` attribute now binds to `Disabled`.
