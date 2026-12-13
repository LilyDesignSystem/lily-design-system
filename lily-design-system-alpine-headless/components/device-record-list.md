# DeviceRecordList

A list of a patient's medical devices, whose status is never blank.

- HTML tag: `<ul>`
- CSS class: `device-record-list`

## Markup

The markup to copy, as the package ships it.

```html
<ul
  class="device-record-list"
  data-status="known"
  aria-label="Medical devices"
>
  <li
    class="device-record-list-item"
    data-status="active"
  >
    <span class="device-record-list-item-device">Cardiac pacemaker</span>
    <span class="device-record-list-item-status">In use</span>
    <time
      class="device-record-list-item-timing"
      datetime="2021-02-08"
      >Since 8 Feb 2021</time
    >
  </li>
</ul>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
