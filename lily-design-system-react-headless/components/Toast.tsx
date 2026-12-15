// Toast component
//
// A headless notification toast that provides a brief, transient message to
// the user via ARIA live regions. Uses role="status" with aria-live="polite"
// by default, or role="alert" with aria-live="assertive" for urgent messages.
// Toasts are typically used for success confirmations, error messages, and
// informational updates without requiring user interaction.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, default undefined. Optional accessible label via aria-label.
//   urgent — boolean, default false. When true, uses role="alert" and aria-live="assertive".
//   children — ReactNode, required. The toast message content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Toast label="Success">Your changes have been saved.</Toast>
//
// Examples:
//
//   <Toast label="Error" urgent>Something went wrong.</Toast>
//
//
//   <Toast label="Info">
//     <p>3 new messages in your inbox.</p>
//   </Toast>
//
// Keyboard:
//   - None -- passive notification container; announced via live regions
//
// Accessibility:
//   - role="status" (default) for polite announcements at the next graceful opportunity
//   - role="alert" (when urgent) for immediate, time-sensitive announcements
//   - aria-live="polite" (default) waits for a pause before announcing
//   - aria-live="assertive" (when urgent) interrupts current speech
//   - aria-label provides optional descriptive label for the toast region
//
// Internationalization:
//   - The label prop accepts any translated string
//   - All toast content is provided through the children prop
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - The urgent prop controls both role and aria-live simultaneously
//
// References:
//   - WAI-ARIA Alert Role: https://www.w3.org/TR/wai-aria-1.2/#alert
//   - WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status
//   - WAI-ARIA Live Regions: https://www.w3.org/TR/wai-aria-1.2/#aria-live

import React from "react";

export interface ToastProps {
    className?: string;
    /** aria-live override: "polite", "assertive" or "off"; without it, urgent decides. */
    live?: "assertive" | "polite" | "off" | null;
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Optional accessible label. */
    label?: string;
    /** Whether to use alert role instead of status. */
    urgent?: boolean;
    /** Toast content. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function Toast({
    className = "",
    live = undefined,
    atomic = undefined,
    label = undefined,
    urgent = false,
    children,
    ...restProps
}: ToastProps) {
    return (
        <div
            className={`toast ${className}`}
            role={urgent ? "alert" : "status"}
            aria-label={label}
            aria-live={live === null ? undefined : (live ?? (urgent ? "assertive" : "polite"))}
            aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
            {...restProps}
        >
            {children}
        </div>
    );
}
