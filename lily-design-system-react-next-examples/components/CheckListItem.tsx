// CheckListItem component
//
// A single item within a CheckList. Renders as an <li> containing a
// checkbox <input> and a <label> for the item text. Supports checked
// and disabled states. Designed for use inside a CheckList <ol>.
//
// Props:
//   className — string, optional. CSS class name.
//   checked — boolean, default false, bindable. Whether the checkbox is checked; with onChange it
//             follows the user's ticks back into the caller's state (tasks.md P96-T43, the Svelte
//             bind:checked of P96-T30).
//   disabled — boolean, default false. Whether the checkbox is disabled.
//   name — string, optional. The checkbox's form field name.
//   value — string, optional. The checkbox's form value (sent when ticked).
//   description — ReactNode, optional. Text after the label, outside it, linked to the checkbox with
//             aria-describedby, so it is read as a description and not as part of the name.
//   onChange — (checked: boolean) => void, optional. Called with the new state when the user ticks
//             or unticks the checkbox, and after a form reset.
//   children — ReactNode, required. The label content for this item.
//   ...restProps — additional HTML attributes spread onto the <li>.
//
// Syntax:
//   <CheckListItem>Task one</CheckListItem>
//
// Examples:
//
//   <CheckListItem checked>Create account</CheckListItem>
//
//
//   <CheckListItem disabled>Locked step</CheckListItem>
//
//
//   <CheckListItem checked={done} onChange={setDone} name="roadmap" value="rm-102"
//       description="Owned by the heart team">Cardiac care</CheckListItem>
//
// Keyboard:
//   - Space: toggles the checkbox when focused
//   - Tab: moves focus to the next focusable element
//
// Accessibility:
//   - Native <input type="checkbox"> provides built-in accessibility
//   - <label> wraps the checkbox and text for a larger click target
//   - disabled attribute prevents interaction when set
//
// Internationalization:
//   - Item text comes through children prop; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a CheckList component (which provides the <ol>)
//
// References:
//   - MDN checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox

import React, { useId, useRef, useState } from "react";
import { useFormReset } from "./form-reset";

export interface CheckListItemProps {
    className?: string;
    /** Whether the checkbox is checked. Bindable with onChange. */
    checked?: boolean;
    /** Whether the checkbox is disabled. */
    disabled?: boolean;
    /** The checkbox's form field name. */
    name?: string;
    /** The checkbox's form value. */
    value?: string;
    /** Text after the label, linked to the checkbox as its description. */
    description?: React.ReactNode;
    /** Called with the new checked state. */
    onChange?: (checked: boolean) => void;
    /** Item label content. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function CheckListItem({
    className = "",
    checked = false,
    disabled = false,
    name = undefined,
    value = undefined,
    description = undefined,
    onChange,
    children,
    ...restProps
}: CheckListItemProps) {
    const [internalChecked, setInternalChecked] = useState(checked);
    const itemRef = useRef<HTMLLIElement>(null);
    const initialChecked = useRef(checked);
    const descriptionId = `check-list-item-description-${useId().replace(/:/g, "")}`;
    const hasDescription =
        description !== undefined && description !== null && description !== false;

    // The caller's state wins whenever it changes (adjusted during render, not in an effect).
    const [lastChecked, setLastChecked] = useState(checked);
    if (checked !== lastChecked) {
        setLastChecked(checked);
        setInternalChecked(checked);
    }

    // Form reset: restore the initial state and tell the consumer.
    useFormReset(itemRef, () => {
        setInternalChecked(initialChecked.current);
        onChange?.(initialChecked.current);
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInternalChecked(e.target.checked);
        onChange?.(e.target.checked);
    };

    return (
        <li
            ref={itemRef}
            className={`check-list-item ${className}`}
            {...restProps}
        >
            <label>
                <input
                    type="checkbox"
                    checked={internalChecked}
                    onChange={handleChange}
                    disabled={disabled}
                    name={name}
                    value={value}
                    aria-describedby={hasDescription ? descriptionId : undefined}
                />
                {children}
            </label>
            {hasDescription && (
                <span
                    className="check-list-item-description"
                    id={descriptionId}
                >
                    {description}
                </span>
            )}
        </li>
    );
}
