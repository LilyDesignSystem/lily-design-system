// Tooltip component
//
// A headless tooltip that displays brief, contextual information when made
// visible. Uses role="tooltip" for semantic identification and is designed
// to be linked to a trigger element via aria-describedby, providing
// supplementary text that screen readers can announce. Tooltips are used to
// clarify the function or meaning of elements without cluttering the interface.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. The tooltip text content.
//   visible — boolean, default false. Controls visibility; consumer manages via trigger events.
//   id — string, default undefined. Optional id for aria-describedby linking to trigger element.
//   ...restProps — additional HTML attributes spread onto the tooltip <div>.
//
// Syntax:
//   <Tooltip id="tip" label="Additional info" visible={showTip} />
//
// Examples:
//
//   <button aria-describedby="tip"
//     onMouseEnter={() => setShowTip(true)}
//     onMouseLeave={() => setShowTip(false)}>Hover me</button>
//   <Tooltip id="tip" label="Additional info" visible={showTip} />
//
// Keyboard:
//   - Escape: consumer should hide the tooltip (not built into the component)
//   - Tooltip itself does not receive focus; it describes another element
//
// Accessibility:
//   - role="tooltip" identifies the element as a tooltip popup
//   - id enables aria-describedby linking to the trigger element
//   - Conditionally rendered: fully removed from DOM when not visible
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses {visible && ...} for conditional rendering
//   - Consumer manages visibility (hover, focus, etc.)
//
// References:
//   - WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
//   - MDN aria-describedby: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby

import React from "react";
import { usePopoverState } from "./Popover";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { tooltipTrigger } from "./tooltip-trigger";

export interface TooltipProps {
    className?: string;
    /** Tooltip text content. */
    label: string;
    /** Whether the tooltip is visible. Consumer controls via trigger events. */
    visible?: boolean;
    /** Optional id for aria-describedby linking. */
    id?: string;
    /** Id of the trigger. When set, the tooltip shows on its hover and keyboard focus, Escape dismisses it, and `visible` is not read. */
    triggerId?: string;
    /**
     * The trigger element itself, instead of its id: for a trigger with no id, in a portal or a shadow root. It wins over
     * `triggerId`; the tooltip wires to it once it is set, such as from a callback ref held in state (tasks.md P85-T10).
     */
    trigger?: HTMLElement | null;
    [key: string]: unknown;
}

export default function Tooltip({
    className = "",
    label,
    visible = false,
    id = undefined,
    triggerId = undefined,
    trigger = undefined,
    ...restProps
}: TooltipProps) {
    warnMissingName("Tooltip", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const panelRef = React.useRef<HTMLDivElement>(null);
    const [triggered, setTriggered] = React.useState(false);
    React.useEffect(() => {
        const panel = panelRef.current;
        if ((!trigger && !triggerId) || !panel) return;
        const target = trigger ?? document.getElementById(triggerId!);
        if (!target) {
            warnMissingProp(
                "Tooltip",
                "trigger element",
                undefined,
                `Nothing has the id "${triggerId}", so it never shows.`,
            );
            return;
        }
        const controller = tooltipTrigger(target, panel, { onChange: setTriggered });
        return () => {
            controller.destroy();
            setTriggered(false);
        };
    }, [trigger, triggerId]);
    usePopoverState(panelRef, trigger || triggerId ? triggered : visible);
    return (
        <div
            className={`tooltip ${className}`}
            ref={panelRef}
            role="tooltip"
            popover="manual"
            id={id}
            {...restProps}
        >
            {label}
        </div>
    );
}
