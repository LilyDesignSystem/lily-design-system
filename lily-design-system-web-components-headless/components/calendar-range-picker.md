# CalendarRangePicker

A passive `<div role="group">` container for calendar-based date range selection. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. The consumer supplies the entire calendar grid (date cells, navigation controls, range highlighting) as light-DOM children and implements all selection logic; this component contributes only the container semantics and the accessible name.

- Element: `<lily-calendar-range-picker>`

## Usage

From the Storybook story, `components/calendar-range-picker.stories.ts`.

```html
<lily-calendar-range-picker label="Select travel dates"
  ><table>
    <caption>
      January 2026
    </caption>
    <tbody>
      <tr>
        <td><button type="button">1</button></td>
        <td><button type="button">2</button></td>
      </tr>
    </tbody>
  </table></lily-calendar-range-picker
>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the picker purpose, via aria-label.

## Keyboard

none — this is a passive element; the consumer implements date-cell navigation, selection, and range extension.

## References

- `components/calendar-range-picker/index.md` (canonical contract)
- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
