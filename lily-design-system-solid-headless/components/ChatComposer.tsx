// ChatComposer component
//
// A headless chat input form: a <textarea> that grows with its content (rows from the number of lines, clamped between minRows and maxRows) and ONE button that is "send" normally and turns into "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter while an IME composition is in progress does nothing. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does, in its send handler), never animates, and carries no strings: the textarea name, the send word and the stop word are required props. Models, attachments and menus are consumer composition (put them in the default slot, rendered before the textarea).
//
// Props: class, label, sendLabel, stopLabel (all required strings except class), value, onChange,
// placeholder, name, minRows (1), maxRows (8), busy, disabled, onSend(value), onStop(),
// children (before the textarea), ...restProps spread onto the root <form>.
// Keyboard: Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored.

import type { JSX } from "@solidjs/web";
import { createSignal, omit } from "solid-js";
import { useFormReset } from "./form-reset";
import { withDefaults } from "./defaults";
import { composerEnter, syncComposerSend } from "./composer-enter";
import { attr } from "./attr";
export interface ChatComposerProps {
    class?: string;
    /** Accessible name of the textarea. */
    label: string;
    /** Word for the send button. */
    sendLabel: string;
    /** Word for the stop button. */
    stopLabel: string;
    /** Omit for a local draft, or control the text with value and onChange. */
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    name?: string;
    minRows?: number;
    maxRows?: number;
    /** A reply is in progress. */
    busy?: boolean;
    disabled?: boolean;
    onSubmit?: (event: SubmitEvent) => void;
    onSend?: (value: string) => void;
    onStop?: () => void;
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function ChatComposer(props: ChatComposerProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: "" as const,
            minRows: 1,
            maxRows: 8,
            busy: false,
            disabled: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "sendLabel",
        "stopLabel",
        "value",
        "onChange",
        "placeholder",
        "name",
        "minRows",
        "maxRows",
        "busy",
        "disabled",
        "onSubmit",
        "onSend",
        "onStop",
        "children",
    );
    const [draft, setDraft] = createSignal("");
    const value = () => props.value ?? draft();
    const empty = () => value().trim() === "";
    const rows = () => Math.min(p.maxRows, Math.max(p.minRows, value().split("\n").length));

    let field!: HTMLTextAreaElement;
    let button!: HTMLButtonElement;
    const reset = useFormReset(
        () => field,
        () => {
            if (props.value === undefined) setDraft("");
        },
    );

    return (
        <form
            class={`chat-composer ${p.class}`}
            onSubmit={(e) => {
                p.onSubmit?.(e);
                if (e.defaultPrevented) return;
                e.preventDefault();
                // Read a local edit or native reset even before the signal has rendered.
                const text = props.value ?? field.value;
                if (!p.disabled && !p.busy && text.trim() && !field.matches(":disabled"))
                    p.onSend?.(text);
            }}
            {...restProps}
        >
            {p.children}
            <textarea
                ref={(input) => {
                    field = input;
                }}
                class="chat-composer-input"
                aria-label={p.label}
                value={value()}
                defaultValue={p.value}
                onInput={(e) => {
                    const next = e.currentTarget.value;
                    if (props.value === undefined) {
                        reset();
                        setDraft(next);
                        syncComposerSend(field, button);
                    }
                    p.onChange?.(next);
                }}
                rows={rows()}
                placeholder={p.placeholder}
                name={p.name}
                disabled={p.disabled}
                onKeyDown={(event) => composerEnter(event, field, button)}
            ></textarea>
            <button
                ref={(node) => {
                    button = node;
                }}
                class="chat-composer-button"
                type={p.busy ? "button" : "submit"}
                data-state={attr(p.busy ? "stop" : "send")}
                disabled={p.disabled || (!p.busy && empty())}
                // Read busy when pressed: Solid sets an event handler once, so a handler chosen by busy at render time would
                // never become Stop when a reply starts after the first render (found by the chat-interface example, P22-T29).
                onClick={(event) => {
                    if (p.busy && !event.defaultPrevented && !button.matches(":disabled"))
                        p.onStop?.();
                }}
            >
                <span class="chat-composer-button-label">{p.busy ? p.stopLabel : p.sendLabel}</span>
            </button>
        </form>
    );
}
