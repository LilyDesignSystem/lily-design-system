// MentionsInput component
//
// A text input with at-mention autocomplete suggestions. The component is a
// `<div>` wrapping an `<input role="combobox">` and a suggestions panel that
// the consumer fills (typically with a Listbox of matching mentions).
//
// Props:
//   class    — string, optional. CSS class name.
//   label        — string, REQUIRED. aria-label for the input.
//   value        — string, default "". Input value.
//   triggerChar  — string, default "@". Character that opens the suggestions panel.
//   expanded     — boolean, default false. Whether the suggestions panel is open.
//   placeholder  — string, optional.
//   disabled     — boolean, default false.
//   onInput      — (event: Event & { currentTarget: HTMLInputElement }) => void, optional.
//   children     — JSX.Element, required. Suggestions panel content.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <MentionsInput label="Comment" value={text} expanded={open} onInput={handle}>
//     <Listbox label="People">…</Listbox>
//   </MentionsInput>
//
// Accessibility:
//   - The inner input has role="combobox", aria-haspopup="listbox",
//     aria-expanded, aria-autocomplete="list", aria-controls (the panel's id).
//
// Internationalization:
//   - All user-facing strings (label, placeholder) are consumer-supplied.
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label is non-optional
//
// References:
//   - Ant Design Mentions: https://ant.design/components/mentions

import type { JSX } from "@solidjs/web";
import { omit, createUniqueId, onSettled, untrack } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { attachMentions } from "./widget-keys";
import { usePopoverState } from "./Popover";
import { compositeAria } from "./composite-aria";

export interface MentionsInputProps {
    class?: string;
    /** aria-label for the input (required) */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Form field name, on the inner control, so a form submits what was typed. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Input value */
    value?: string;
    /** Character that opens the suggestions panel */
    triggerChar?: string;
    /** Whether the suggestions panel is open */
    expanded?: boolean;
    /** Called when the list opens or closes. */
    onExpandedChange?: (open: boolean) => void;
    /** Called with the text after the trigger character. */
    onQuery?: (query: string) => void;
    /** Called with the mention written. */
    onSelect?: (value: string) => void;
    /** Placeholder text */
    placeholder?: string;
    /** Whether the input is disabled */
    disabled?: boolean;
    /** Input event handler */
    onInput?: (event: Event & { currentTarget: HTMLInputElement }) => void;
    /** Suggestions panel content (typically a Listbox) */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function MentionsInput(props: MentionsInputProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: "" as const,
            triggerChar: "@" as const,
            expanded: false,
            disabled: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "inputId",
        "labelledBy",
        "name",
        "form",
        "value",
        "triggerChar",
        "expanded",
        "onExpandedChange",
        "onQuery",
        "onSelect",
        "placeholder",
        "disabled",
        "onInput",
        "children",
    );
    const panelRef: { current: HTMLDivElement | null } = { current: null };
    usePopoverState(panelRef, () => p.expanded);
    const suggestionsId = `${createUniqueId()}-suggestions`;
    const rootRef: { current: HTMLDivElement | null } = { current: null };
    // The latest props, read live: a Solid component body runs once.
    const latest = {
        get current() {
            return {
                onExpandedChange: p.onExpandedChange,
                onQuery: p.onQuery,
                onSelect: p.onSelect,
            };
        },
    };
    onSettled(() =>
        untrack(() =>
            attachMentions(rootRef.current!, {
                onOpen: (open) => latest.current.onExpandedChange?.(open),
                onQuery: (query) => latest.current.onQuery?.(query),
                onSelect: (mention) => latest.current.onSelect?.(mention),
            }),
        ),
    );

    const aria = () =>
        compositeAria(p as Parameters<typeof compositeAria>[0], {
            label: p.label,
            inputId: p.inputId,
            labelledBy: p.labelledBy,
        });

    return (
        <div
            ref={(el) => (rootRef.current = el)}
            class={`mentions-input ${p.class}`}
            data-trigger-char={attr(p.triggerChar)}
            {...restProps}
            {...aria().wrapper}
        >
            <input
                name={p.name}
                form={p.form}
                // On the field itself, and before the keys module's listener: that one asks the consumer to open the list, and
                // a delegated onInput would come only after Solid had drawn the old value back over the keystroke (P96-T77).
                ref={(el) =>
                    el.addEventListener("input", (event) =>
                        p.onInput?.(event as InputEvent & { currentTarget: HTMLInputElement }),
                    )
                }
                class="mentions-input-control"
                type="text"
                role="combobox"
                id={p.inputId}
                {...aria().control}
                // Solid writes a true boolean as an empty attribute, which says "not invalid".
                aria-invalid={attr(aria().control["aria-invalid"])}
                aria-haspopup="listbox"
                aria-controls={suggestionsId}
                aria-expanded={attr(p.expanded)}
                aria-autocomplete="list"
                /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
                {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
                placeholder={p.placeholder}
                disabled={p.disabled}
            />
            <div
                class="mentions-input-suggestions"
                id={suggestionsId}
                ref={(el) => (panelRef.current = el)}
                popover="manual"
            >
                {p.children}
            </div>
        </div>
    );
}
