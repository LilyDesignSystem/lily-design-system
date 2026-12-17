// TurkiyeTcKimlikNumarasiView component
//
// A headless display component for showing Turkey's
// T.C. Kimlik Numarası in a read-only format.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — string, default "". The identifier string to display.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <TurkiyeTcKimlikNumarasiView label="T.C. Kimlik Numarası" value={value} />
//
// Accessibility:
//   - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
//
// References:
//   - https://en.wikipedia.org/wiki/Turkish_Identification_Number

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface TurkiyeTcKimlikNumarasiViewProps {
    class?: string;
    /** Accessible label for screen readers */
    label?: string;
    /** The identifier to display */
    value?: string;
    [key: string]: unknown;
}

export default function TurkiyeTcKimlikNumarasiView(props: TurkiyeTcKimlikNumarasiViewProps) {
    const p = withDefaults({ class: "" as const, value: "" as const }, props);
    const restProps = omit(p, "class", "label", "value");
    return (
        <span
            class={`turkiye-tc-kimlik-numarasi-view ${p.class}`}
            {...restProps}
        >
            {p.label ? <span class="screen-reader-span">{`${p.label}\u00a0`}</span> : null}
            {p.value}
        </span>
    );
}
