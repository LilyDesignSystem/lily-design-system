// CheckListItem component
//
// A single item within a CheckList. Renders as an <li> containing a
// checkbox <input> and a <label> for the item text. Supports checked
// and disabled states. Designed for use inside a CheckList <ol>.
//
// Props:
//   class — string, optional. CSS class name.
//   checked — boolean, default false, bindable. Whether the checkbox is checked; with onChange it
//             follows the user's ticks back into the caller's state (tasks.md P96-T43, the Svelte
//             bind:checked of P96-T30).
//   disabled — boolean, default false. Whether the checkbox is disabled.
//   name — string, optional. The checkbox's form field name.
//   value — string, optional. The checkbox's form value (sent when ticked).
//   description — JSX.Element, optional. Text after the label, outside it, linked to the checkbox
//             with aria-describedby, so it is read as a description and not as part of the name.
//   onChange — (checked: boolean) => void, optional. Called with the new state when the user ticks
//             or unticks the checkbox, and after a form reset.
//   children — JSX.Element, required. The label content for this item.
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
//   <CheckListItem checked={done()} onChange={setDone} name="roadmap" value="rm-102"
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

import type { JSX } from "@solidjs/web";
import { omit, createSignal, createUniqueId, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { useFormReset } from "./form-reset";
export interface CheckListItemProps {
    class?: string;
    /** Whether the checkbox is checked. Bindable with onChange. */
    checked?: boolean;
    /** Whether the checkbox is disabled. */
    disabled?: boolean;
    /** The checkbox's form field name. */
    name?: string;
    /** The checkbox's form value. */
    value?: string;
    /** Text after the label, linked to the checkbox as its description. */
    description?: JSX.Element;
    /** Called with the new checked state. */
    onChange?: (checked: boolean) => void;
    /** Item label content. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function CheckListItem(props: CheckListItemProps) {
    const p = withDefaults({ class: "" as const, checked: false, disabled: false }, props);
    const restProps = omit(
        p,
        "class",
        "checked",
        "disabled",
        "name",
        "value",
        "description",
        "onChange",
        "children",
    );
    // Follows the checked prop when it changes, and the user's ticks in between.
    const [checked, setChecked] = createSignal(createMemo(() => p.checked));
    const itemRef: { current: HTMLLIElement | null } = { current: null };
    const initialChecked = { current: p.checked };
    const descriptionId = `check-list-item-description-${createUniqueId().replace(/:/g, "")}`;
    const hasDescription = () =>
        p.description !== undefined && p.description !== null && p.description !== false;

    // Form reset: restore the initial state and tell the consumer.
    useFormReset(
        () => itemRef.current,
        () => {
            setChecked(initialChecked.current);
            p.onChange?.(initialChecked.current);
        },
    );

    const handleChange = (e: Event & { currentTarget: HTMLInputElement }) => {
        const next = e.currentTarget.checked;
        setChecked(next);
        p.onChange?.(next);
    };

    return (
        <li
            ref={(el) => (itemRef.current = el)}
            class={`check-list-item ${p.class}`}
            {...restProps}
        >
            <label>
                <input
                    type="checkbox"
                    checked={checked()}
                    defaultChecked={checked()}
                    onChange={handleChange}
                    disabled={p.disabled}
                    name={p.name}
                    value={p.value}
                    aria-describedby={hasDescription() ? descriptionId : undefined}
                />
                {p.children}
            </label>
            {hasDescription() && (
                <span
                    class="check-list-item-description"
                    id={descriptionId}
                >
                    {p.description}
                </span>
            )}
        </li>
    );
}
