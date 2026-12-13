# CalendarDayTable

A native `<table role="grid" data-view="day">` for the day view of a calendar: time-slot rows. A structural wrapper like CalendarTable; the consumer supplies the head/body/rows/cells as light-DOM children (there are no CalendarDayTable* sub-elements) and owns locale formatting (Intl) and cell content.

- Element: `<lily-calendar-day-table>`

## Usage

From the Storybook story, `components/calendar-day-table.stories.ts`.

```html
<lily-calendar-day-table label="Monday 6 January 2025">Col1</lily-calendar-day-table>
```

## Attributes

- `label` — REQUIRED. Accessible name for the period shown, via aria-label.
- `caption` — optional. Visible `<caption>` text.

**Deviation from nothing:** same limitation as calendar-table. Per the HTML5 parsing spec, literal thead/tbody/tr/th/td tags inside this custom element are dropped by the parser; populate rows/cells by DOM construction (createElement/appendChild). See calendar-table.ts for the full explanation.

## References

- `components/calendar-day-table/index.md` (canonical contract)
