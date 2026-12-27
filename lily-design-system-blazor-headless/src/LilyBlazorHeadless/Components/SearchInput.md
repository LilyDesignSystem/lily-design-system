# SearchInput

An input for entering a search query <input type="search">.

See `components/search-input/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `CssClass`: string — extra CSS classes appended to `search-input`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<SearchInput Label="...">
    Content
</SearchInput>
```

## Keyboard

Escape clears text that is there, and keeps a dialog or popup around the field open; on an empty field it passes through. The component loads `SearchInput.razor.js` for this, so a bUnit test that renders it sets `JSInterop.Mode = JSRuntimeMode.Loose`, or sets up `SearchInput.ModulePath`.
