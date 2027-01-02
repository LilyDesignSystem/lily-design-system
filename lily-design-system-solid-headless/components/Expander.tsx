// Expander component
//
// An expander that shows or hides additional content with a toggle button.
// Similar to native <details>/<summary> but uses a <button> trigger with
// aria-expanded and aria-controls for full control over behavior. Useful for
// FAQ sections, collapsible panels, settings groups, and progressive disclosure.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Button text and accessible name for both the button and content region.
//   expanded — boolean, default false. Whether the content is visible; bindable.
//   children — JSX.Element, required. Expandable content rendered when expanded is true.
//   trigger — JSX.Element, optional. The button's content in place of label (a summary, a count, a decorative chevron):
//     phrasing content only, no controls; its text is the button's name.
//   actions — JSX.Element, optional. Controls beside the button, never inside it, in .expander-actions.
//   region — boolean, default true. Whether the content is a labelled role="region"; false when it names itself, such as
//     a fieldset with a legend.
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
//   - Generates unique contentId via createUniqueId() for aria-controls/id link
//   - Content removed from DOM when collapsed (not just hidden)
//   - Uses controlled on expanded for two-way state binding
//
// References:
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

import type { JSX } from "@solidjs/web";
import {
    children,
    omit,
    createEffect,
    createRenderEffect,
    createSignal,
    createUniqueId,
    createMemo,
} from "solid-js";

// The controls focusOnOpen looks for, in order (tasks.md P85-T7).
const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { warnMissingName } from "./dev-warning";

export interface ExpanderProps {
    class?: string;
    /** Button label / accessible name. */
    label: string;
    /** Whether the content is expanded. Bindable. */
    expanded?: boolean;
    /** On opening, move focus to the first control in the region (tasks.md P85-T7). */
    focusOnOpen?: boolean;
    /** The button's content in place of label: phrasing content only, no controls; its text is the button's name. */
    trigger?: JSX.Element;
    /** Controls beside the button, never inside it: `.expander-actions`, after the button and before the region. */
    actions?: JSX.Element;
    /** Whether the content is a labelled role="region" (default); false when the content names itself. */
    region?: boolean;
    /** Expandable content. */
    children: JSX.Element;
    /** Callback when expanded changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function Expander(props: ExpanderProps) {
    const p = withDefaults({ class: "" as const, expanded: false, region: true }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "expanded",
        "focusOnOpen",
        "onChange",
        "trigger",
        "actions",
        "region",
        "children",
    );
    // Resolved once: reading a JSX prop twice would build it twice.
    const summary = children(() => p.trigger);
    const actions = children(() => p.actions);
    warnMissingName("Expander", p.label, p["aria-label"], p["aria-labelledby"]);
    const [expanded, setExpanded] = createSignal(createMemo(() => p.expanded));
    const contentId = createUniqueId();

    // Closing removes the region, so focus inside it would fall to the body: it returns to the button instead
    // (tasks.md P85-T7). Read before the render, while the region is still there.
    let button: HTMLButtonElement | undefined;
    let content: HTMLDivElement | undefined;
    let returnFocus = false;
    createRenderEffect(
        () => {
            const now = expanded();
            if (
                !now &&
                content?.contains((content.getRootNode() as Document | ShadowRoot).activeElement)
            )
                returnFocus = true;
            return now;
        },
        () => {},
    );
    createEffect(expanded, (now) => {
        if (!now && returnFocus) button?.focus();
        returnFocus = false;
    });

    let opening = false;
    const handleClick = () => {
        const newExpanded = !expanded();
        opening = newExpanded;
        setExpanded(newExpanded);
        p.onChange?.(newExpanded);
    };

    return (
        <div
            class={`expander ${p.class}`}
            {...restProps}
        >
            <button
                ref={(el: HTMLButtonElement) => (button = el)}
                type="button"
                class="expander-trigger"
                aria-expanded={attr(expanded())}
                aria-controls={expanded() ? contentId : undefined}
                onClick={handleClick}
            >
                {summary() ?? p.label}
            </button>
            {actions() ? <div class="expander-actions">{actions()}</div> : null}
            {expanded() && (
                <div
                    id={contentId}
                    class="expander-content"
                    ref={(el: HTMLDivElement) => {
                        content = el;
                        // Mounted by a click on the trigger, never by the first render (tasks.md P85-T7).
                        if (opening && p.focusOnOpen)
                            queueMicrotask(() => el.querySelector<HTMLElement>(FOCUSABLE)?.focus());
                        opening = false;
                    }}
                    role={p.region ? "region" : undefined}
                    aria-label={p.region ? p.label : undefined}
                >
                    {p.children}
                </div>
            )}
        </div>
    );
}
