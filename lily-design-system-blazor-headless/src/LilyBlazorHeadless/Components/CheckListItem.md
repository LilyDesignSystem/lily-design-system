# CheckListItem

One check list item component with a checkbox.

See `components/check-list-item/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Checked` (bool?), `Disabled`: when `Checked` is set, the item is a label holding a checkbox and the children
- `CheckedChanged`: `EventCallback<bool?>` — raised on a tick, so `@bind-Checked` is two-way (the Svelte `bind:checked`, tasks.md P96-T43)
- `Name`, `Value`: string (optional) — the checkbox's form name and value, sent when ticked
- `Description`: RenderFragment (optional) — text after the label, outside it, in `.check-list-item-description`, linked to the checkbox with `aria-describedby`
- `CssClass`: string — extra CSS classes appended to `check-list-item`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<CheckListItem>
    Content
</CheckListItem>

<CheckListItem @bind-Checked="done" Name="roadmap" Value="rm-102">
    <ChildContent>Cardiac care</ChildContent>
    <Description>Owned by the heart team</Description>
</CheckListItem>

@code {
    private bool? done = false;
}
```
