// ItaliaCodiceFiscaleView component
//
// A headless display component for showing Italy's
// Codice fiscale (CF) in a read-only format.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — string, default "". The identifier string to display.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <ItaliaCodiceFiscaleView label="Italian Fiscal Code" value={value} />
//
// Accessibility:
//   - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
//
// References:
//   - https://en.wikipedia.org/wiki/Italian_fiscal_code

import React from "react";

export interface ItaliaCodiceFiscaleViewProps {
    className?: string;
    /** Accessible label for screen readers */
    label?: string;
    /** The identifier to display */
    value?: string;
    [key: string]: unknown;
}

export default function ItaliaCodiceFiscaleView({
    className = "",
    label,
    value = "",
    ...restProps
}: ItaliaCodiceFiscaleViewProps) {
    return (
        <span
            className={`italia-codice-fiscale-view ${className}`}
            {...restProps}
        >
            {label ? <span className="screen-reader-span">{`${label}\u00a0`}</span> : null}
            {value}
        </span>
    );
}
