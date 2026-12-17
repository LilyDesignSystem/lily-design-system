// UnitedKingdomNationalHealthServiceNumberView component
//
// A headless display component for showing a United Kingdom National Health
// Service (NHS) number in a read-only format. Renders the number as an inline
// <span> element with an accessible label. Suitable for patient records,
// summaries, confirmation screens, or any context where an NHS number needs
// to be displayed but not edited. This is the View counterpart to the Input
// component in the Input/View pattern.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — string, default "". The NHS number string to display.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <UnitedKingdomNationalHealthServiceNumberView label="NHS Number" value="123 456 7890" />
//
// Examples:
//
//   <UnitedKingdomNationalHealthServiceNumberView label="Patient NHS Number" value={nhsNumber} />
//
// Keyboard:
//   - None -- passive display-only component
//
// Accessibility:
//   - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
//   - Screen readers announce the label followed by the text content (the number)
//
// Internationalization:
//   - The label prop externalizes user-facing text for translation
//   - No hardcoded strings in the component
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - No formatting or validation; consumer provides the value pre-formatted
//   - Read-only display; pairs with Input component for editing
//
// References:
//   - NHS Number: https://www.nhs.uk/using-the-nhs/about-the-nhs/what-is-an-nhs-number/

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface UnitedKingdomNationalHealthServiceNumberViewProps {
    class?: string;
    /** Accessible label for screen readers */
    label?: string;
    /** The NHS number to display */
    value?: string;
    /** Additional HTML attributes */
    [key: string]: unknown;
}

export default function UnitedKingdomNationalHealthServiceNumberView(
    props: UnitedKingdomNationalHealthServiceNumberViewProps,
) {
    const p = withDefaults({ class: "" as const, value: "" as const }, props);
    const restProps = omit(p, "class", "label", "value");
    return (
        <span
            class={`united-kingdom-national-health-service-number-view ${p.class}`}
            {...restProps}
        >
            {p.label ? <span class="screen-reader-span">{`${p.label}\u00a0`}</span> : null}
            {p.value}
        </span>
    );
}
