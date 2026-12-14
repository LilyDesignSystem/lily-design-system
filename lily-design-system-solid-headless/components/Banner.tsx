// Banner component
//
// A headless banner for displaying prominent messages at the top or bottom
// of an interface. Renders as a <div role="region"> with aria-live="polite"
// and data-type for consumer styling. Supports optional dismiss functionality
// with a close button. Commonly used for site announcements, cookie notices,
// session warnings, and maintenance alerts.
//
// Props:
//   class — string, optional. CSS class name.
//   type        — "info" | "success" | "warning" | "error", default "info".
//                 Semantic variant exposed as data-type.
//   dismissible — boolean, default false. Whether the banner can be dismissed.
//   onClose     — () => void, optional. Callback when the banner is dismissed.
//   closeLabel  — string, optional. Accessible label for the dismiss button
//                 (e.g., "Close banner" or "Dismiss").
//   children    — JSX.Element, required. The banner content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Banner>Message</Banner>
//   <Banner dismissible closeLabel="Close" onClose={handler}>Message</Banner>
//
// Examples:
//
//   <Banner>Important announcement here.</Banner>
//
//
//   <Banner type="warning" dismissible closeLabel="Dismiss"
//     onClose={handleDismiss}>
//     Your session will expire soon.
//   </Banner>
//
//
//   <Banner type="error" data-testid="error-banner">
//     Service unavailable. Please try again later.
//   </Banner>
//
// Keyboard:
//   - Tab: Focus the dismiss button (when dismissible)
//   - Enter / Space: Activate the dismiss button
//
// Accessibility:
//   - role="region" for landmark identification
//   - aria-live="polite" for announcing content changes
//   - Dismiss button has aria-label from closeLabel prop
//   - data-type exposes variant for consumer styling
//
// Internationalization:
//   - All text comes through children prop and closeLabel prop
//   - No hardcoded strings; consumer provides dismiss button label
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Internal visible state tracks dismissal; removed from DOM when dismissed
//   - onClose callback fires after visibility is set to false
//   - Consumer provides close button content/icon via closeLabel
//   - data-type is for styling hooks, not semantics
//
// References:
//   - WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region

import type { JSX } from "@solidjs/web";
import { omit, createSignal } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface BannerProps {
    class?: string;
    /** Accessible name for the region, via aria-label; a region with no name is not a landmark. */
    label?: string;
    /** aria-live politeness: "polite" (default) waits for a pause, "assertive" interrupts, "off" is silent. */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Banner variant for semantic meaning */
    type?: "info" | "success" | "warning" | "error";
    /** Whether the banner can be dismissed */
    dismissible?: boolean;
    /** Callback when the banner is dismissed */
    onClose?: () => void;
    /** Accessible label for the dismiss button */
    closeLabel?: string;
    /** The banner content */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function Banner(props: BannerProps) {
    const p = withDefaults(
        { class: "" as const, live: "polite" as const, type: "info" as const, dismissible: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "atomic",
        "label",
        "live",
        "type",
        "dismissible",
        "onClose",
        "closeLabel",
        "children",
    );
    const [visible, setVisible] = createSignal(true);

    function dismiss() {
        setVisible(false);
        p.onClose?.();
    }

    return (
        <>
            {visible() && (
                <>
                    <div
                        class={`banner ${p.class}`}
                        role="region"
                        aria-live={p.live}
                        aria-atomic={attr(p.atomic)}
                        aria-label={attr(p.label)}
                        data-type={attr(p.type)}
                        {...restProps}
                    >
                        {p.children}
                        {p.dismissible && (
                            <>
                                <button
                                    type="button"
                                    aria-label={p.closeLabel}
                                    onClick={dismiss}
                                ></button>
                            </>
                        )}
                    </div>
                </>
            )}
        </>
    );
}
