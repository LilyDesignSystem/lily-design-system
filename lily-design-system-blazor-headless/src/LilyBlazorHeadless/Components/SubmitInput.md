# SubmitInput

A button input that submits a form <input type="submit">.

See `components/submit-input/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Value`: string — the button's visible text; no default, so without it the browser shows its own word
- `CssClass`: string — extra CSS classes appended to `submit-input`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<SubmitInput>
    Content
</SubmitInput>
```
