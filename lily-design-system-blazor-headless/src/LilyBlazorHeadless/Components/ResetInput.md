# ResetInput

A button input that resets a form to default values <input type="reset">.

See `components/reset-input/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Value`: string — the button's visible text; no default, so without it the browser shows its own word
- `CssClass`: string — extra CSS classes appended to `reset-input`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<ResetInput>
    Content
</ResetInput>
```
