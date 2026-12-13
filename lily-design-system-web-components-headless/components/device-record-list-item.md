# DeviceRecordListItem

`<lily-device-record-list-item>`: one medical device in a device record list, with its status and when it was used (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="device-record-list-item">`, so the list's semantics hold.

- Element: `<lily-device-record-list-item>`

## Usage

From the Storybook story, `components/device-record-list-item.stories.ts`.

```html
<lily-device-record-list-item
  device="Cardiac pacemaker"
  status="active"
  status-label="In use"
  timing="2021-02-08"
  timing-label="Since 8 Feb 2021"
></lily-device-record-list-item>
```

## Attributes

subject-label (whose record it is, shown first), device, status, status-label, timing, timing-label.
