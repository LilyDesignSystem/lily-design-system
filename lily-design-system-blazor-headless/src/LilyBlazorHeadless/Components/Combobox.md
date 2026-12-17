# Combobox

A text input combined with a dropdown list for filtering options.

See `components/combobox/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label` for both the input and the listbox
- `DescribedBy`: string (optional) — ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; `AdditionalAttributes` go to the wrapper and cannot reach the input (tasks.md P96-T17)
- `Invalid`: bool, default `false` — `aria-invalid="true"` on the inner `<input>` while an error is shown
- `StatusDelay`: int (default 500) — milliseconds before the count is announced; 0 announces at once
- `Value`: string, default `""` — current text input value; bindable via `@bind-Value`
- `Open`: bool, default `false` — dropdown visibility state; bindable via `@bind-Open`
- `ChildContent`: RenderFragment (required) — option elements rendered inside the listbox dropdown
- `CssClass`: string — extra CSS classes appended to `combobox`
- `AdditionalAttributes`: catches unmatched HTML attributes, splatted onto the root `<div>`

## Usage

```razor
<Combobox Label="Select a fruit" @bind-Value="value" @bind-Open="open">
    @foreach (var option in filtered)
    {
        <div role="option" tabindex="-1" @onclick="() => { value = option; open = false; }">
            @option
        </div>
    }
</Combobox>
```

## Keys under Blazor Server

The keys are a browser module (`Combobox.razor.js`). A key or a click opens or closes the list in the browser at once, then
reports to C# through `@bind-Open`. Under Blazor Server that report arrives a round trip later, when the user may have
pressed more keys, so the component does not render `aria-expanded` from it or push it back: Escape, Down, Down, Enter
chooses the second option however slow the connection. A change to `Open` that your own code makes is sent to the
browser as before. A key pressed before the module has loaded, in the first moments after the circuit starts, does
nothing.

## Form value (tasks.md P96-T45)

`Name`, `Form`, `InputId` and `@bind-Selected`: the chosen option's `data-value` (else its text), cleared when the person types; a hidden input sends it, never the words in the field, and a form reset puts `Value` and `Selected` back (`wwwroot/form-reset.js`; not under static rendering).
