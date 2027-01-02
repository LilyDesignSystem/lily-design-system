// Editable component
//
// An inline-editable text component that toggles between a read-only display
// and an input field for editing. The root is a <div class="editable">; in
// display mode it holds a native <button type="button"> showing the value, in edit
// mode an <input type="text">. Enter confirms the edit and Escape cancels it;
// focus moves to the input on edit and back to the button on confirm or cancel.
//
// Props:
//   class — string, optional. CSS class name.
//   value — string, default "". Current text value; bindable.
//   label — string, required. Accessible name for the editable control.
//   editing — boolean, default false. Whether the component is in edit mode; bindable.
//   disabled — boolean, default false. Whether editing is disabled.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <Editable label="Name" value={value} onValueChange={setValue} />
//
// Examples:
//
//   <Editable label="Name" value={value} onValueChange={setValue} />
//
//
//   <Editable label="Title" value={value} onValueChange={setValue} editing={editing} onEditingChange={setEditing} />
//
// Keyboard:
//   - Enter or Space (display mode): activate edit mode (the native button's own keys)
//   - Enter (edit mode): confirm the edit and return to display mode
//   - Escape (edit mode): cancel the edit and return to display mode
//
// Accessibility:
//   - a native <button> in display mode: focusable, with Enter and Space, no role to add
//   - aria-label provides the accessible name in both modes; in view mode it is "value, label" so the visible
//     text is part of the name (WCAG 2.5.3 label in name)
//   - the button is disabled when `disabled` is true
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses internal draft state to allow cancel without losing original value
//   - Both value and editing support controlled two-way binding
//
// References:
//   - WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/

import { omit, createEffect, createSignal, untrack, createUniqueId, createMemo } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";
import { compositeAria } from "./composite-aria";
import { attr } from "./attr";
import { afterFormReset, formOwner } from "./after-form-reset";

export interface EditableProps {
    class?: string;
    /** Current text value. Bindable. */
    value?: string;
    /** Accessible label for the editable control. */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Whether the component is in edit mode. Bindable. */
    editing?: boolean;
    /** Form field name. A form then submits what is shown: the draft while editing, else the value. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Whether editing is disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onValueChange?: (value: string) => void;
    /** Callback when editing changes. */
    onEditingChange?: (editing: boolean) => void;
    [key: string]: unknown;
}

export default function Editable(props: EditableProps) {
    const p = withDefaults(
        { class: "" as const, value: "" as const, editing: false, disabled: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "value",
        "label",
        "inputId",
        "labelledBy",
        "editing",
        "name",
        "form",
        "disabled",
        "onValueChange",
        "onEditingChange",
    );
    // The button's name starts with its own value; the visible label labelledBy points to is added to it.
    const buttonId = `editable-${createUniqueId()}`;
    warnMissingName(
        "Editable",
        p.label,
        p.inputId,
        p.labelledBy,
        p["aria-label"],
        p["aria-labelledby"],
    );
    const [internalEditing, setInternalEditing] = createSignal(createMemo(() => p.editing));
    const [internalValue, setInternalValue] = createSignal(createMemo(() => p.value));

    const editing = () =>
        props.editing !== undefined && p.onEditingChange ? p.editing : internalEditing();
    const currentValue = () =>
        props.value !== undefined && p.onValueChange ? p.value : internalValue();

    const [draft, setDraft] = createSignal(() => (editing() ? currentValue() : ""));

    function setEditing(val: boolean) {
        setInternalEditing(val);
        p.onEditingChange?.(val);
    }

    function setValue(val: string) {
        setInternalValue(val);
        p.onValueChange?.(val);
    }

    // The element that had focus is removed by the switch, so focus follows the user to the element that replaces it.
    const inputRef: { current: HTMLInputElement | null } = { current: null };
    const buttonRef: { current: HTMLButtonElement | null } = { current: null };
    const focusNext: { current: "input" | "button" | null } = { current: null };
    createEffect(
        followed(() => [editing()]),
        () =>
            untrack(() => {
                if (focusNext.current === "input") inputRef.current?.focus();
                else if (focusNext.current === "button") buttonRef.current?.focus();
                focusNext.current = null;
            }),
    );

    const hiddenRef: { current: HTMLInputElement | null } = { current: null };
    const initial = untrack(() => p.value);
    // A named control joins its form, so a reset restores what it started with, as a native field does.
    // Memos, so that a new prop does not drop the listener and any reset still waiting for it.
    const followedEditing = createMemo(() => editing());
    const followedName = createMemo(() => p.name);
    createEffect(
        followed(() => [followedEditing(), followedName()]),
        () =>
            untrack(() => {
                const owner = formOwner(editing() ? inputRef.current : hiddenRef.current);
                if (!p.name || !owner) return;
                return afterFormReset(owner, () =>
                    untrack(() => {
                        if (initial !== currentValue()) setValue(initial);
                        setDraft(initial);
                        if (editing() && inputRef.current) inputRef.current.value = initial;
                    }),
                );
            }),
    );
    function startEditing() {
        if (p.disabled) return;
        setDraft(currentValue());
        focusNext.current = "input";
        setEditing(true);
    }

    function confirm() {
        setValue(draft());
        focusNext.current = "button";
        setEditing(false);
    }

    function cancel() {
        setDraft(currentValue());
        focusNext.current = "button";
        setEditing(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (p.disabled || event.defaultPrevented || event.isComposing) return;
        if (event.key === "Enter") {
            event.preventDefault();
            confirm();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancel();
        }
    }

    const aria = () =>
        compositeAria(p as Parameters<typeof compositeAria>[0], {
            label: p.label,
            inputId: p.inputId,
            labelledBy: p.labelledBy,
        });
    // The button's name starts with its own value, so a label is added to it, not put in its place.
    const fieldLabel = () => aria().name["aria-label"];
    const fieldLabelledBy = () => aria().name["aria-labelledby"];

    return (
        <div
            class={`editable ${p.class}`}
            {...restProps}
            {...aria().wrapper}
        >
            {editing() ? (
                <input
                    ref={(el) => (inputRef.current = el)}
                    class="editable-input"
                    type="text"
                    id={p.inputId}
                    {...aria().control}
                    name={p.name}
                    form={p.form}
                    // Solid writes a true boolean as an empty attribute, which says "not invalid".
                    aria-invalid={attr(aria().control["aria-invalid"])}
                    value={draft()}
                    disabled={p.disabled}
                    defaultValue={draft()}
                    onInput={(e) => setDraft(e.currentTarget.value)}
                    onKeyDown={handleKeyDown}
                />
            ) : (
                <>
                    <button
                        ref={(el) => (buttonRef.current = el)}
                        class="editable-button"
                        type="button"
                        id={
                            currentValue() || fieldLabelledBy() ? buttonId : (p.inputId ?? buttonId)
                        }
                        aria-labelledby={
                            fieldLabelledBy() ? `${buttonId} ${fieldLabelledBy()}` : undefined
                        }
                        aria-describedby={aria().control["aria-describedby"]}
                        aria-label={
                            fieldLabel()
                                ? currentValue()
                                    ? `${currentValue()}, ${fieldLabel()}`
                                    : fieldLabel()
                                : undefined
                        }
                        disabled={p.disabled}
                        onClick={startEditing}
                    >
                        {currentValue()}
                    </button>
                    {p.name ? (
                        <input
                            ref={(el) => (hiddenRef.current = el)}
                            type="hidden"
                            name={p.name}
                            form={p.form}
                            // spread: a plain `value={…}` compiles to an undefined branch that no string can take
                            {...{ value: currentValue() }}
                            disabled={p.disabled}
                        />
                    ) : null}
                </>
            )}
        </div>
    );
}
