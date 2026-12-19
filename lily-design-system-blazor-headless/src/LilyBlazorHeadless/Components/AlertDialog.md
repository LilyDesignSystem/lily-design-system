# AlertDialog

A modal dialog for urgent messages requiring user acknowledgment.

See `components/alert-dialog/index.md` for canonical documentation.

## Parameters

- `Title`: string (required) — the title, which names the dialog
- `Description`: string (optional) — the message, set as its description
- `HeadingLevel`: 1 to 6 (optional) — render the title as that heading instead of a paragraph
- `Open`: bool (default false) — whether it is shown; two-way bindable with `@bind-Open`
- `Dismissible`: bool (default true) — when false, Escape leaves it open
- `InitialFocus`, `ReturnFocus`: `Func<ElementReference?>` (optional) — where focus goes on opening and on closing, instead of the first focusable element and the opener, such as `InitialFocus="() => _cancel"`
- `CssClass`: string — extra CSS classes appended to `alert-dialog`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<AlertDialog Title="..." Description="..." @bind-Open="isOpen">
    Content
</AlertDialog>
```
