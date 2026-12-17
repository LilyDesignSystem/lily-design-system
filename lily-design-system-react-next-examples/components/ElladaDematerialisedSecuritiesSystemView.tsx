// ElladaDematerialisedSecuritiesSystemView component
//
// A headless display component for showing Greece's
// Dematerialised Securities System (DSS) in a read-only format.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — string, default "". The identifier string to display.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <ElladaDematerialisedSecuritiesSystemView label="Dematerialised Securities System" value={value} />
//
// Accessibility:
//   - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
//
// References:
//   - https://en.wikipedia.org/wiki/Central_Securities_Depository

import React from "react";

export interface ElladaDematerialisedSecuritiesSystemViewProps {
    className?: string;
    /** Accessible label for screen readers */
    label?: string;
    /** The identifier to display */
    value?: string;
    [key: string]: unknown;
}

export default function ElladaDematerialisedSecuritiesSystemView({
    className = "",
    label,
    value = "",
    ...restProps
}: ElladaDematerialisedSecuritiesSystemViewProps) {
    return (
        <span
            className={`ellada-dematerialised-securities-system-view ${className}`}
            {...restProps}
        >
            {label ? <span className="screen-reader-span">{`${label}\u00a0`}</span> : null}
            {value}
        </span>
    );
}
