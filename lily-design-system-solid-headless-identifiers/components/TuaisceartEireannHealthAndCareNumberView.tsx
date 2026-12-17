// TuaisceartEireannHealthAndCareNumberView component

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface TuaisceartEireannHealthAndCareNumberViewProps {
    class?: string;
    label?: string;
    value?: string;
    [key: string]: unknown;
}

export default function TuaisceartEireannHealthAndCareNumberView(
    props: TuaisceartEireannHealthAndCareNumberViewProps,
) {
    const p = withDefaults({ class: "" as const, value: "" as const }, props);
    const restProps = omit(p, "class", "label", "value");
    return (
        <span
            class={`tuaisceart-eireann-health-and-care-number-view ${p.class}`}
            {...restProps}
        >
            {p.label ? <span class="screen-reader-span">{`${p.label}\u00a0`}</span> : null}
            {p.value}
        </span>
    );
}
