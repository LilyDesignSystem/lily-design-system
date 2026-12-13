# ProcedureRecordList

A list of a patient's procedures, whose status is never blank.

- HTML tag: `<ul>`
- CSS class: `procedure-record-list`

## Markup

The markup to copy, as the package ships it.

```html
<ul
  class="procedure-record-list"
  data-status="known"
  aria-label="Procedures"
>
  <li
    class="procedure-record-list-item"
    data-status="completed"
  >
    <span class="procedure-record-list-item-procedure">Appendectomy</span>
    <span class="procedure-record-list-item-status">Completed</span>
    <time
      class="procedure-record-list-item-performed"
      datetime="2018-04-22"
      >22 Apr 2018</time
    >
  </li>
</ul>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
