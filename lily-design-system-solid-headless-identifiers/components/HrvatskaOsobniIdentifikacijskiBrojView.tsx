// HrvatskaOsobniIdentifikacijskiBrojView component
//
// A headless display component for showing Croatia's
// Osobni identifikacijski broj (OIB) in a read-only format.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — string, default "". The identifier string to display.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <HrvatskaOsobniIdentifikacijskiBrojView label="Personal Identification Number" value={value} />
//
// Accessibility:
//   - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
//
// References:
//   - https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia)

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface HrvatskaOsobniIdentifikacijskiBrojViewProps {
    class?: string;
    /** Accessible label for screen readers */
    label?: string;
    /** The identifier to display */
    value?: string;
    [key: string]: unknown;
}

export default function HrvatskaOsobniIdentifikacijskiBrojView(
    props: HrvatskaOsobniIdentifikacijskiBrojViewProps,
) {
    const p = withDefaults({ class: "" as const, value: "" as const }, props);
    const restProps = omit(p, "class", "label", "value");
    return (
        <span
            class={`hrvatska-osobni-identifikacijski-broj-view ${p.class}`}
            {...restProps}
        >
            {p.label ? <span class="screen-reader-span">{`${p.label}\u00a0`}</span> : null}
            {p.value}
        </span>
    );
}
