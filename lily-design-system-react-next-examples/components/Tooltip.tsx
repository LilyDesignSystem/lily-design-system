// Tooltip component
//
// With a trigger, hover or keyboard focus opens the tooltip and Escape dismisses it.
// Otherwise the caller controls visibility. Keep the panel mounted so the trigger's
// aria-describedby always has a target.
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
    /** Controls visibility when no trigger is supplied. */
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
    const binding = React.useRef<{ target: HTMLElement; destroy: () => void } | null>(null);

    // React can replace the trigger without changing its id. Preserve hover and
    // dismissal across unrelated renders by comparing the actual elements.
    React.useLayoutEffect(() => {
        const panel = panelRef.current!;
        const root = panel.getRootNode();
        const scope =
            "getElementById" in root ? (root as Document | ShadowRoot) : panel.ownerDocument;
        const target = trigger ?? (triggerId ? scope.getElementById(triggerId) : null);
        if (binding.current?.target === target) return;
        if (binding.current) {
            binding.current.destroy();
            binding.current = null;
            setTriggered(false);
        }
        if (target) {
            const controller = tooltipTrigger(target, panel, { onChange: setTriggered });
            binding.current = { target, destroy: controller.destroy };
        } else if (triggerId) {
            warnMissingProp(
                "Tooltip",
                "trigger element",
                undefined,
                `Nothing has the id "${triggerId}", so it never shows.`,
            );
        }
    });
    React.useLayoutEffect(
        () => () => {
            binding.current?.destroy();
            binding.current = null;
        },
        [],
    );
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
