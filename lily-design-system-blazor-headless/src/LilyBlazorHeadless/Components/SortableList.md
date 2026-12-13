# SortableList

an ordered list the person can reorder with move up and move down buttons, without dragging

- `sortable-list` renders an `<ol>`; each `sortable-list-item` renders an `<li>` with the consumer's content, then `sortable-list-item-up` and `sortable-list-item-down` buttons
- Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer
- In the framework catalogs the item reports the move and the consumer reorders its own list; focus is kept on the button
- In Web Components, HTML, Nunjucks and Alpine the list moves the `<li>` itself, updates the ends and dispatches `move`

## Props

- `label`: string (required) -- the list's name, such as "Your priorities, most important first"
- `children`: slot (required) -- the `sortable-list-item`s, in order
- `...restProps`: unknown -- additional attributes spread onto the `<ol>`

## Usage

```razor
<SortableList Label="Your priorities, most important first">
    @for (var i = 0; i < items.Count; i++)
    {
        var index = i;
        <SortableListItem @key="items[index].Id" MoveUpLabel="@($"Move {items[index].Name} up")"
                          MoveDownLabel="@($"Move {items[index].Name} down")" First="@(index == 0)"
                          Last="@(index == items.Count - 1)" OnMoveUp="() => Move(items[index], -1)"
                          OnMoveDown="() => Move(items[index], 1)">@items[index].Name</SortableListItem>
    }
</SortableList>
```

Move an item by what it is, finding its index when the handler runs, not by the index of the render the press came from:
each press is a round trip to the server, so a second press can arrive before that render. SortableList.razor.js keeps
focus on the pressed button straight after a render moves the list, and sends a Space press whose click the browser
dropped because the render moved the button mid-press.

## Keyboard

- Tab: move to each item's move-up and move-down buttons
- Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it
