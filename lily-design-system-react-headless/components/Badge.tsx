// Badge component
//
// A headless inline badge for displaying status indicators, counts, or
// short labels. Renders as a <span>, a live region only with live, and
// data-type for consumer styling. Commonly used for notification counts,
// "New" labels, status pills, and category tags.
//
// Props:
//   className — string, optional. CSS class name.
//   type     — "default" | "info" | "success" | "warning" | "error",
//              default "default". Semantic variant exposed as data-type.
//   label    — string, optional. Accessible label for screen readers
//              when badge text alone is insufficient (e.g., "3 unread messages").
//   children — ReactNode, required. The badge content (text, number, etc.).
//   ...restProps — additional HTML attributes spread onto <span>.
//
// Syntax:
//   <Badge>New</Badge>
//   <Badge label="3 unread messages">3</Badge>
//
// Examples:
//
//   <Badge>New</Badge>
//
//
//   <Badge label="3 unread messages">3</Badge>
//
//
//   <Badge type="warning">Alert</Badge>
//
//
//   <Badge type="error" data-testid="error-badge">Failed</Badge>
//
// Keyboard: None — badges are display-only, not interactive.
//
// Accessibility:
//   - role="status" only with live (tasks.md P85-T5); role="img" when labelled and not live
//   - aria-label provides additional context beyond the visible text
//   - data-type exposes variant for consumer styling (not for assistive tech)
//
// Internationalization:
//   - All text comes through children prop and label prop
//   - No hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Pass live for a badge whose changes must be announced; a static badge is no live region
//   - data-type is for styling hooks, not semantics
//   - Do not add icons or colors; consumer provides visual treatment
//
// References:
//   - WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status

import { badgeName } from "./badge-name";
import React from "react";

export interface BadgeProps {
    className?: string;
    /** Badge variant for semantic meaning */
    type?: "default" | "info" | "success" | "warning" | "error";
    /** Accessible label for screen readers */
    label?: string;
    /** A polite live region (role="status") that announces a change of its content (tasks.md P85-T5). */
    live?: boolean;
    /** The badge content (text, number, etc.) */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function Badge({
    className = "",
    type = "default",
    label = undefined,
    live = false,
    children,
    ...restProps
}: BadgeProps) {
    const accessible = badgeName(label, restProps["aria-label"], restProps["aria-labelledby"]);
    return (
        <span
            className={`badge ${className}`}
            role={live ? "status" : accessible.named ? "img" : undefined}
            data-type={type}
            {...restProps}
            aria-label={accessible.name}
            aria-labelledby={accessible.reference}
        >
            {children}
        </span>
    );
}
