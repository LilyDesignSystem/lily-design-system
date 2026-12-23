// Splitter component
//
// A focusable separator with built-in keyboard and pointer resizing. The shared
// controller updates aria-valuenow and --splitter-position together. The caller
// applies the position to the panes and can save the settled value with onCommit.
//
// References:
//   - WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
//   - WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator

import React, { useLayoutEffect, useRef } from "react";
import { attachSplitter, splitterPosition, splitterValue } from "./widget-keys";
import { warnMissingName } from "./dev-warning";

export interface SplitterProps {
    className?: string;
    /** Accessible label. */
    label: string;
    /** Orientation of the split. */
    orientation?: "horizontal" | "vertical";
    /** Position. */
    value?: number;
    /** Smallest position. */
    min?: number;
    /** Largest position. */
    max?: number;
    /** Positive arrow step. Hold Shift for ten steps. */
    step?: number;
    /**
     * Pixels per unit. With it a drag is relative to where it was pressed, so pressing does not jump; with 1 the value is in
     * CSS pixels. Without it the value is the pointer's place across the parent, as a percentage (tasks.md P85-T9).
     */
    unitSize?: number;
    /** Called with each new position. */
    onChange?: (value: number) => void;
    /**
     * Called with the settled position: once per key press that moves it, once at the end of a pointer drag
     * (pointerup, pointercancel or lost capture). The place to save the layout (tasks.md P85-T9).
     */
    onCommit?: (value: number) => void;
    [key: string]: unknown;
}

export default function Splitter({
    className = "",
    label,
    orientation = "vertical",
    value = 50,
    min = 0,
    max = 100,
    step = 1,
    unitSize = undefined,
    onChange = undefined,
    onCommit = undefined,
    ...restProps
}: SplitterProps) {
    warnMissingName("Splitter", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const separator = useRef<HTMLDivElement>(null);
    const latest = useRef({ onChange, onCommit });
    useLayoutEffect(() => {
        latest.current = { onChange, onCommit };
    }, [onChange, onCommit]);

    useLayoutEffect(
        () =>
            attachSplitter(separator.current!, {
                step,
                unitSize,
                onChange: (next) => latest.current.onChange?.(next),
                onCommit: (next) => latest.current.onCommit?.(next),
            }),
        [step, unitSize],
    );

    const position = splitterValue(value, min, max);
    // The controller may have moved the separator since the last prop update.
    // Reconcile the live value when the bounds or units change.
    useLayoutEffect(() => {
        const node = separator.current!;
        const current = Number(node.getAttribute("aria-valuenow"));
        const next = Math.min(max, Math.max(min, Number.isFinite(current) ? current : position));
        if (next !== current) node.setAttribute("aria-valuenow", String(next));
        node.style.setProperty("--splitter-position", splitterPosition(next, unitSize));
    }, [position, min, max, unitSize]);

    if (!Number.isFinite(step) || step <= 0) {
        throw new RangeError("Splitter step must be a positive finite number.");
    }

    return (
        <div
            className={`splitter ${className}`}
            ref={separator}
            role="separator"
            aria-label={label}
            aria-orientation={orientation}
            tabIndex={0}
            aria-valuenow={position}
            aria-valuemin={min}
            aria-valuemax={max}
            {...restProps}
        />
    );
}
