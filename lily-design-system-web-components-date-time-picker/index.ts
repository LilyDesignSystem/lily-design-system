/**
 * Barrel re-export for `<lily-date-time-picker>`.
 *
 * Importing this module registers the custom element under the tag name
 * `"lily-date-time-picker"`. Registration is idempotent — re-imports do not
 * throw. Consumers who want a different tag name can import the class
 * directly from `./date-time-picker` and call `customElements.define(...)`
 * themselves.
 */

import { DateTimePicker, CALENDAR, nextDateTimePickerId } from "./date-time-picker.js";

export { DateTimePicker, CALENDAR, nextDateTimePickerId };

export type {
    DateTimePickerProps,
    DateTimePickerLabels,
    DateTimePickerChangeDetail,
    DateTimePickerShortcutDetail,
    DateTimePickerInvalidDetail,
    DateTimeShortcut,
} from "./date-time-picker.js";

export {
    pad,
    daysInMonth,
    formatIsoDate,
    parseIsoDate,
    toEpochDay,
    fromEpochDay,
    addDays,
    addMonths,
    weekdayOf,
    isoWeek,
    parseIsoTime,
    formatIsoTime,
    splitValue,
    joinValue,
    withinRange,
    firstDayOfWeekFor,
    monthMatrix,
    monthNames,
    numericFieldOrder,
    parseDateInput,
    parseTimeInput,
    normalizeDigits,
    gregorian,
} from "./civil-date.js";
export type { DateTimeMode, CivilDate, CivilTime } from "./civil-date.js";

if (typeof customElements !== "undefined" && !customElements.get("lily-date-time-picker")) {
    customElements.define("lily-date-time-picker", DateTimePicker);
}
