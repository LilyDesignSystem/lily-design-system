# MentionsInput

A text input with at-mention autocomplete suggestions.

See `components/mentions-input/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `OnQuery`: EventCallback<string> — the text after the trigger character as it is typed; filter the options from it
- `CssClass`: string — extra CSS classes appended to `mentions-input`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<MentionsInput Label="...">
    Content
</MentionsInput>
```
