// OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiView component
//
// A headless display component for showing Uzbekistan's
// Personal identification number (JShShIR / PINFL) in a read-only format.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — string, default "". The identifier string to display.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiView label="Personal identification number (JShShIR / PINFL)" value={value} />
//
// Accessibility:
//   - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
//
// References:
//   - https://kun.uz/en/news/2026/01/26/how-to-find-your-pinfl

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiViewProps {
    class?: string;
    /** Accessible label for screen readers */
    label?: string;
    /** The identifier to display */
    value?: string;
    [key: string]: unknown;
}

export default function OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiView(
    props: OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiViewProps,
) {
    const p = withDefaults({ class: "" as const, value: "" as const }, props);
    const restProps = omit(p, "class", "label", "value");
    return (
        <span
            class={`ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view ${p.class}`}
            {...restProps}
        >
            {p.label ? <span class="screen-reader-span">{`${p.label}\u00a0`}</span> : null}
            {p.value}
        </span>
    );
}
