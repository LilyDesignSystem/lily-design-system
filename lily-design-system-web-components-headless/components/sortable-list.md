# SortableList

SortableList — an ordered list the person can reorder with move up and move down buttons, without dragging.

The host `<lily-sortable-list label="…">` renders an `<ol class="sortable-list">` and moves its children into it; each `<lily-sortable-list-item>` becomes an `<li>` with move-up and move-down buttons. The list moves an item itself (lib/sortable-list.ts, shared with the HTML, Nunjucks and Alpine catalogs): a move button moves its `<li>` one place, keeps focus, marks the ends aria-disabled and dispatches `move` (detail: {from, to}).

- Element: `<lily-sortable-list>`

## Usage

From the Storybook story, `components/sortable-list.stories.ts`.

```html
<lily-sortable-list label="Your priorities, most important first"
  ><lily-sortable-list-item
    move-up-label="Move Milk up"
    move-down-label="Move Milk down"
    >Milk</lily-sortable-list-item
  ><lily-sortable-list-item
    move-up-label="Move Eggs up"
    move-down-label="Move Eggs down"
    >Eggs</lily-sortable-list-item
  ></lily-sortable-list
>
```

## Properties

onMove — optional, called with {from, to}.
