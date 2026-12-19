import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * CalendarRangePicker component
 *
 * A headless container for calendar-based date range selection. Renders a <div>
 * with role="group" naming the controls the consumer
 * puts inside it. Used in booking systems, travel planners, analytics dashboards,
 * and reporting tools where users define start and end dates.
 *
 * Props:
 *   className — input<string>, optional. CSS class name, added after the base class hook on the root.
 *   label — string, required. Accessible name describing the picker purpose.
 *   <ng-content /> — projected content, required. Calendar grid content including date cells and navigation controls.
 *   (no rest props) — Angular has no spread; attributes set on <lily-x> land on the host element, not the root.
 *
 * Syntax:
 *   <lily-calendar-range-picker label="Select dates">
 *     <!-- calendar grid -->
 *   </lily-calendar-range-picker>
 *
 * Examples:
 *   <!-- Travel date range picker -->
 *   <lily-calendar-range-picker label="Select travel dates">
 *     <lily-calendar-table label="January 2025">
 *       <!-- date cells with range highlighting -->
 *     </lily-calendar-table>
 *   </lily-calendar-range-picker>
 *
 * Keyboard:
 *   None built-in — the consumer should implement date cell navigation (arrow keys),
 *   selection (Enter/Space), and range extension (Shift+click) as appropriate.
 *
 * Accessibility:
 *   - role="group" groups the calendar controls under aria-label
 *   - aria-label provides an accessible name for the calendar range picker
 *
 * Internationalization:
 *   - Label text comes through the label prop; no hardcoded strings
 *   - All date content and navigation is provided by the consumer
 *
 * Claude rules:
 *   - Headless: no CSS, no styles — consumer provides all styling
 *   - Consumer provides all selection logic, range highlighting, and navigation
 *   - role="group" leaves screen reader reading keys working
 *
 * References:
 *   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
 *   - WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
 */
@Component({
    selector: "lily-calendar-range-picker",
    standalone: true,
    template: `<div class="calendar-range-picker {{ className() }}" role="group" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarRangePicker {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");
}
