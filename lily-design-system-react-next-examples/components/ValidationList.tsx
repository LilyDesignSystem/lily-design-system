// ValidationList component
//
// A live-feedback list of input validation rules with pending, passed, and
// failed states. Inspired by the USWDS Validation component. Renders a <ul>
// with `aria-live={live}` so that when child rule statuses change, screen
// readers announce the updated text. Each child is typically a
// ValidationListItem.
//
// Props:
//   className — string, optional. CSS class name appended to the root.
//   label     — string, REQUIRED. aria-label for the list.
//   children  — ReactNode, required. ValidationListItem children.
//   ...restProps — additional HTML attributes spread onto the <ul>.
//
// Syntax:
//   <ValidationList label="Password requirements">
//     <ValidationListItem status="passed">At least 8 characters</ValidationListItem>
//     <ValidationListItem status="pending">Contains a number</ValidationListItem>
//   </ValidationList>
//
// Accessibility:
//   - The native <ul> provides list semantics
//   - aria-label provides the accessible name
//   - aria-live={live} announces status changes to screen readers
//
// Internationalization:
//   - label is consumer-supplied for localized accessible names
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label is non-optional in the interface
//   - aria-live={live} is the headless contract for live announcements
//
// References:
//   - USWDS Validation: https://designsystem.digital.gov/components/validation/
//   - WAI-ARIA aria-live: https://www.w3.org/TR/wai-aria-1.2/#aria-live

import React from "react";

export interface ValidationListProps {
    className?: string;
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** aria-label for the list (required) */
    label: string;
    /** ValidationListItem children */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function ValidationList({
    className = "",
    live = "polite",
    atomic = undefined,
    label,
    children,
    ...restProps
}: ValidationListProps) {
    return (
        <ul
            className={`validation-list ${className}`}
            aria-label={label}
            aria-live={live}
            aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
            {...restProps}
        >
            {children}
        </ul>
    );
}
