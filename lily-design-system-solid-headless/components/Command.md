# Command

A headless command palette providing a searchable list of actions or items. It renders a search region containing a text input and a listbox for results. The search value is bindable, allowing consumers to implement their own filtering logic and dynamically update the listbox content. Commonly used for Ctrl+K quick-access command palettes, searchable menus, and action launchers.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the search region and input.
- `placeholder` — string, default undefined. Placeholder text for the search input.
- `value` — string, default "". Current search text; bindable via value + onChange.
- `children` — JSX.Element, required. Listbox content, typically option or command items.
- `...restProps` — additional HTML attributes spread onto the outer `<div>`.

## Usage

```tsx
<Command
  label="Command palette"
  placeholder="Search..."
  value={query}
  onChange={setQuery}
>
  <div role="option">Action</div>
</Command>
```

```tsx
<Command
  label="Command palette"
  placeholder="Search commands..."
  value={query}
  onChange={setQuery}
>
  {filteredCommands.map((cmd) => (
    <div role="option">{cmd.name}</div>
  ))}
</Command>
```

## Keyboard

- Tab: Move focus into and out of the search input
- Additional keyboard navigation within the listbox should be implemented by the consumer

## Accessibility

- role="search" identifies the outer container as a search landmark
- aria-label provides accessible names for the search region, input, and listbox
- role="listbox" identifies the results container for selectable options
- autocomplete="off" prevents browser autocomplete from interfering

## Internationalization

- The label and placeholder props provide all text; no hardcoded strings
- All command content is provided by consumers through the children prop

## References

- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
