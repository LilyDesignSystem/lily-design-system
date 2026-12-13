# SortableListItem

SortableListItem — one item in a sortable list, with move up and move down buttons.

`<lily-sortable-list-item move-up-label="Move Milk up" move-down-label="Move Milk down">`Milk`</lily-sortable-list-item>` replaces itself with an `<li class="sortable-list-item">` holding its content and a .sortable-list-item-up and a .sortable-list-item-down button, with a .sortable-list-item-first before them and a .sortable-list-item-last after them when move-first-label and move-last-label are given. The enclosing `<lily-sortable-list>` moves it and marks the ends aria-disabled.

- Element: `<lily-sortable-list-item>`

## Usage

From the Storybook story, `components/sortable-list-item.stories.ts`.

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
