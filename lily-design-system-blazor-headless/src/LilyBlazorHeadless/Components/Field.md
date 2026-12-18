# Field

A form field wrapper with label, input, and error message.

See `components/field/index.md` for canonical documentation.

Give the control the same id as `InputId`, so the label names it.

## Parameters

- `Label`: string (required) — the visible label
- `Description`, `Error`: string; `Required`: bool (sets `data-required`; there is no asterisk)
- `RequiredText`, `OptionalText`: string — your words after the label, read with it
- `ErrorPrefix`: string — words read before the error; `ErrorPosition`: "after" (default) or "before" the control
- `DescribedBy`: string — more ids that describe the control, after the description's and the error's
- `As`: "div" (default) or "fieldset" for a group of controls, with the label as its legend
- `InputId`: string — the id of the control inside
- `ChildContent`, `CssClass`, `AdditionalAttributes`

## Usage

```razor
<Field Label="Email" InputId="email" Error="@error">
    <EmailInput id="email" Label="Email" @bind-Value="email" />
</Field>
```

## Linking the field's words (tasks.md P96-T46)

Give the control the field's `InputId`; Field puts `{InputId}-desc` and `{InputId}-error` first in its `aria-describedby`, keeping yours, and `aria-invalid="true"` while an error is shown (`Field.razor.js` with `shared/field-control.ts`; not under static rendering, where you write them yourself).

The error is static text, not `role="alert"`: the control names it, and on submit the error-summary takes focus (P86-T3).
