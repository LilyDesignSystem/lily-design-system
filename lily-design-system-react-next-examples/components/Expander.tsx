// Expander component
//
// An expander that shows or hides additional content with a toggle button.
// Similar to native <details>/<summary> but uses a <button> trigger with
// aria-expanded and aria-controls for full control over behavior. Useful for
// FAQ sections, collapsible panels, settings groups, and progressive disclosure.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Button text and accessible name for both the button and content region.
//   expanded — boolean, default false. Whether the content is visible; bindable.
//   focusOnOpen — boolean, default false. On opening, move focus to the first control in the region.
//   trigger — ReactNode, optional. The button's content in place of label (a translated summary, a count, a decorative
//     chevron): phrasing content only, no controls; its text is the button's name.
//   actions — ReactNode, optional. Controls beside the button, never inside it, in .expander-actions.
//   region — boolean, default true. Whether the content is a labelled role="region"; false when it names itself, such as
//     a fieldset with a legend.
//   children — ReactNode, required. Expandable content rendered when expanded is true.
//   ...restProps — additional HTML attributes spread onto the outer <div> wrapper.
//
// Syntax:
//   <Expander label="Show details" expanded={expanded} onChange={setExpanded}>Content</Expander>
//
// Examples:
//
//   <Expander label="Show details" expanded={expanded} onChange={setExpanded}>
//     <p>Details here...</p>
//   </Expander>
//
//
//   <Expander label="Advanced settings" expanded={showAdvanced} onChange={setShowAdvanced}>
//     <form>...</form>
//   </Expander>
//
// Keyboard:
//   - Enter: toggles the expander open/closed (native button behavior)
//   - Space: toggles the expander open/closed (native button behavior)
//   - Tab: moves focus to/from the toggle button
//
// Accessibility:
//   - aria-expanded on the button indicates whether content is visible
//   - aria-controls references the ID of the expandable content region
//   - role="region" on the content container identifies the expandable area
//   - aria-label on the content region provides an accessible name
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Generates unique contentId via useId() for aria-controls/id link
//   - Content removed from DOM when collapsed (not just hidden); focus inside it returns to the trigger on collapse
//   - Sub-classes: expander-trigger, expander-actions, expander-content (tasks.md P96-T53, as in the Svelte catalog)
//   - Uses controlled on expanded for two-way state binding
//
// References:
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// The controls focusOnOpen looks for, in order (tasks.md P85-T7).
const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
import { warnMissingName } from "./dev-warning";

// Focus goes back to the trigger before paint; useEffect on the server, where neither runs.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface ExpanderProps {
    className?: string;
    /** Button label / accessible name. */
    label: string;
    /** Whether the content is expanded. Bindable. */
    expanded?: boolean;
    /** On opening, move focus to the first control in the region (tasks.md P85-T7). */
    focusOnOpen?: boolean;
    /** The button's content in place of label: phrasing content only, no controls; its text is the button's name. */
    trigger?: React.ReactNode;
    /** Controls beside the button, never inside it: `.expander-actions`, after the button and before the region. */
    actions?: React.ReactNode;
    /** Whether the content is a labelled role="region" (default); false when the content names itself. */
    region?: boolean;
    /** Expandable content. */
    children: React.ReactNode;
    /** Callback when expanded changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function Expander({
    className = "",
    label,
    expanded: expandedProp = false,
    focusOnOpen = false,
    trigger,
    actions,
    region = true,
    onChange,
    children,
    ...restProps
}: ExpanderProps) {
    warnMissingName("Expander", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [expanded, setExpanded] = useState(expandedProp);
    // Follow a changed expanded prop in the same render.
    const [seenProp, setSeenProp] = useState(expandedProp);
    if (seenProp !== expandedProp) {
        setSeenProp(expandedProp);
        setExpanded(expandedProp);
    }
    const contentId = `expander-${useId()}`;
    const triggerButton = useRef<HTMLButtonElement>(null);
    const content = useRef<HTMLDivElement | null>(null);
    const returnFocus = useRef(false);
    // Collapsing unmounts the content, so focus inside it would fall to the body: React detaches this ref before it
    // takes the element out, so note it then and give focus back to the trigger (tasks.md P96-T53, as in Svelte).
    const contentRef = useCallback((node: HTMLDivElement | null) => {
        if (!node && content.current?.contains(document.activeElement)) returnFocus.current = true;
        content.current = node;
    }, []);
    const wasExpanded = useRef(expanded);
    // Opening moves focus into the region with focusOnOpen; the first render never moves focus.
    useEffect(() => {
        const opened = expanded && !wasExpanded.current;
        wasExpanded.current = expanded;
        if (opened && focusOnOpen) content.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }, [expanded, focusOnOpen]);
    useBeforePaint(() => {
        if (expanded || !returnFocus.current) return;
        returnFocus.current = false;
        triggerButton.current?.focus();
    }, [expanded]);

    const handleClick = () => {
        const newExpanded = !expanded;
        setExpanded(newExpanded);
        onChange?.(newExpanded);
    };

    return (
        <div
            className={`expander ${className}`}
            {...restProps}
        >
            <button
                ref={triggerButton}
                type="button"
                className="expander-trigger"
                aria-expanded={expanded}
                aria-controls={expanded ? contentId : undefined}
                onClick={handleClick}
            >
                {trigger ?? label}
            </button>
            {actions ? <div className="expander-actions">{actions}</div> : null}
            {expanded && (
                <div
                    id={contentId}
                    ref={contentRef}
                    className="expander-content"
                    role={region ? "region" : undefined}
                    aria-label={region ? label : undefined}
                >
                    {children}
                </div>
            )}
        </div>
    );
}
