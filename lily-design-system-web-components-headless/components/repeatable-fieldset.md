# RepeatableFieldset

`<lily-repeatable-fieldset>`: the "add another" pattern (tasks.md P29-T10). Builds a light-DOM `<fieldset class="repeatable-fieldset">` holding one `<fieldset class="repeatable-fieldset-item">` per item, each a clone of the element's `<template>` child, with a legend and a remove button, and an add button. Words come from templates in which "{n}" is the item's number, so no English is built.

- Element: `<lily-repeatable-fieldset>`

## Usage

From the Storybook story, `components/repeatable-fieldset.stories.ts`.

```html
<lily-repeatable-fieldset
  legend="Medicines"
  item-legend="Medicine {n}"
  add-label="Add another medicine"
  remove-label="Remove medicine {n}"
  added-label="Medicine {n} added"
  removed-label="Medicine {n} removed"
  ><template
    ><label>Name <input name="medicine[]" /></label></template
></lily-repeatable-fieldset>
```

## Attributes

legend, item-legend ("Medicine {n}"), add-label, remove-label ("Remove medicine {n}"), added-label and removed-label (optional, announced politely), count (the starting number of items, default 1), min (default 0), max.

## Events

"add" and "remove", with detail { index }. Property: count.
