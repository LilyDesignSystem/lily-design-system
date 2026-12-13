// DateTimeView component
//
// A headless read-only display of a formatted date and time. Renders a
// semantic <time> element with the machine-readable ISO 8601 value in the
// dateTime attribute. The visible text falls back: children → format → value.
// The component does NOT localize — consumers are responsible for formatting
// the display string in the user's locale and passing it via `format` or
// children.
//
// Props:
//   class — string, optional. CSS class name.
//   value     — string, required. ISO 8601 datetime string (machine-readable).
//   format    — string, optional. Pre-formatted display text.
//   label     — string, optional. aria-label override.
//   children  — JSX.Element, optional. Custom display content (overrides format).
//   ...restProps — additional HTML attributes spread onto the <time>.
//
// Syntax:
//   <DateTimeView value="2026-01-15T09:30:00Z" format="Jan 15, 2026, 9:30 AM" />
//
// Examples:
//
//   <DateTimeView value="2026-01-15T09:30:00Z" format="January 15, 2026" />
//
//
//   <DateTimeView value="2026-01-15T09:30:00Z">
//     <strong>Jan 15</strong>, 2026
//   </DateTimeView>
//
// Keyboard: None — read-only display.
//
// Accessibility:
//   - Semantic <time> element with ISO 8601 dateTime attribute
//   - Optional aria-label override via label prop
//
// Internationalization:
//   - Consumer formats the display string for the user's locale
//   - The dateTime attribute always carries the machine-readable ISO value
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - The value is the <time datetime={value}> attribute (Solid writes the HTML attribute name)
//
// References:
//   - HTML <time>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface DateTimeViewProps {
    class?: string;
    /** ISO 8601 datetime string (required, machine-readable) */
    value: string;
    /** Pre-formatted display text (consumer formats; component does not localize) */
    format?: string;
    /** aria-label override */
    label?: string;
    /** Optional custom display content (overrides format) */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function DateTimeView(props: DateTimeViewProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "value", "format", "label", "children");
    const display = (): JSX.Element => p.children ?? p.format ?? p.value;
    return (
        <time
            class={`date-time-view ${p.class}`}
            datetime={p.value}
            aria-label={p.label}
            {...restProps}
        >
            {display()}
        </time>
    );
}
