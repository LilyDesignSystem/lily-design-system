# RecordListItem

One record in a record list, with its status and last update around the consumer's content.

- HTML tag: `<li>`
- CSS class: `record-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<ul
  class="record-list"
  data-status="known"
  aria-label="Vital signs"
>
  <li
    class="record-list-item"
    data-status="final"
  >
    Blood pressure 128/82 mmHg <span class="record-list-item-status">Final</span>
    <time
      class="record-list-item-updated"
      datetime="2026-11-03"
      >Updated 3 Nov 2026</time
    >
  </li>
  <li
    class="record-list-item"
    data-entry-state="withheld"
  >
    <span class="record-list-item-entry-state">Restricted: not available to you</span>
  </li>
  <li
    class="record-list-item"
    data-entry-state="entered-in-error"
  >
    <del class="record-list-item-entry">Pulse 72 bpm</del>
    <span class="record-list-item-entry-state">Entered in error</span>
  </li>
</ul>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
