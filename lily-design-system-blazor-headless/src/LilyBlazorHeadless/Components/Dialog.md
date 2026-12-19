# Dialog

A modal or non-modal dialog window.

See `components/dialog/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Open`: bool (default false) — whether it is shown; two-way bindable with `@bind-Open`
- `Modal`: bool (default true) — open it with `showModal()`
- `Dismissible`: bool (default true) — when false, Escape and the backdrop leave it open
- `InitialFocus`, `ReturnFocus`: `Func<ElementReference?>` (optional) — where focus goes on opening and on closing, instead of the first focusable element and the opener, such as `InitialFocus="() => _cancel"`
- `CloseOnBackdrop`: bool (default false) — a click on the backdrop closes it; a text selection dragged out of it does not
- `CssClass`: string — extra CSS classes appended to `dialog`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Dialog Label="...">
    Content
</Dialog>
```
