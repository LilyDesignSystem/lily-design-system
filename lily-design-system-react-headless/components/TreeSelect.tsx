import React from "react";
import { compositeAria } from "./composite-aria";
import { attachTreePopup, type TreeSelection } from "./widget-keys";
import { usePopoverState } from "./Popover";

export interface TreeSelectProps {
    className?: string;
    /** Name the trigger here or associate a visible label with inputId or labelledBy. */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Whether the tree panel is open */
    expanded?: boolean;
    /** Called when the keys or the trigger open or close it. */
    onExpandedChange?: (open: boolean) => void;
    /** Called with the chosen item, its path and every selected value. */
    onSelect?: (selection: TreeSelection) => void;
    /** Whether the trigger is disabled */
    disabled?: boolean;
    /** Whether multiple selection is allowed */
    multiple?: boolean;
    /** Placeholder text */
    placeholder?: string;
    /** Display value on the trigger */
    value?: string;
    /** Trigger click handler */
    onClick?: (event: React.MouseEvent) => void;
    /** Tree content (typically TreeNav or TreeList) */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function TreeSelect({
    className = "",
    label,
    inputId,
    labelledBy,
    expanded = false,
    onExpandedChange = undefined,
    onSelect = undefined,
    disabled = false,
    multiple = false,
    placeholder = undefined,
    value = undefined,
    onClick = undefined,
    children,
    ...restProps
}: TreeSelectProps) {
    const aria = compositeAria(restProps, { label, inputId, labelledBy });
    const panelId = React.useId();
    const panelRef = React.useRef<HTMLDivElement>(null);
    const open = expanded && !disabled;
    usePopoverState(panelRef, open);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const latest = React.useRef({ onExpandedChange, onSelect });
    latest.current = { onExpandedChange, onSelect };
    React.useLayoutEffect(
        () =>
            attachTreePopup(rootRef.current!, {
                onOpen: (open) => latest.current.onExpandedChange?.(open),
                onSelect: (selection) => latest.current.onSelect?.(selection),
            }),
        [open, multiple],
    );

    return (
        <div
            ref={rootRef}
            className={`tree-select ${className}`}
            data-multiple={multiple ? true : undefined}
            {...restProps}
            {...aria.wrapper}
        >
            <button
                className="tree-select-trigger"
                type="button"
                role="combobox"
                aria-haspopup="tree"
                aria-controls={panelId}
                aria-expanded={open}
                id={inputId}
                {...aria.control}
                disabled={disabled}
                // The tree listens directly on the button. Let the caller veto the click first.
                onClickCapture={
                    onClick &&
                    ((event) => {
                        if (!event.currentTarget.matches(":disabled")) onClick(event);
                    })
                }
            >
                {value || placeholder}
            </button>
            <div
                className="tree-select-panel"
                ref={panelRef}
                id={panelId}
                popover="manual"
            >
                {children}
            </div>
        </div>
    );
}
