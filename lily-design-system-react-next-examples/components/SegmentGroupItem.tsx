// SegmentGroupItem component
//
// A non-submitting radio button in a SegmentGroup. The group handles arrow
// navigation and the browser handles Enter and Space. Use onClick to keep
// application state in sync with pointer and keyboard selection.
//
// References:
//   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/

import React from "react";

export interface SegmentGroupItemProps {
    className?: string;
    /** Whether this segment is selected. */
    checked?: boolean;
    /** Value associated with this segment. */
    value?: string;
    /** Whether this segment is disabled. */
    disabled?: boolean;
    /** Label content for the segment. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function SegmentGroupItem({
    className = "",
    checked,
    value = "",
    disabled = false,
    children,
    ...restProps
}: SegmentGroupItemProps) {
    const button = React.useRef<HTMLButtonElement>(null);
    // The group updates the live radios on activation. React only writes changed
    // props, so an unchanged false can otherwise leave two segments checked when
    // the application selects a different item. Omitted values stay uncontrolled.
    React.useLayoutEffect(() => {
        const item = button.current;
        if (!item || checked === undefined || "aria-checked" in restProps) return;
        if (item.getAttribute("aria-checked") !== String(checked)) {
            item.setAttribute("aria-checked", String(checked));
        }
    });

    return (
        <button
            className={`segment-group-item ${className}`}
            ref={button}
            type="button"
            role="radio"
            aria-checked={checked ?? false}
            data-value={value}
            tabIndex={checked ? 0 : -1}
            disabled={disabled}
            {...restProps}
        >
            {children}
        </button>
    );
}
