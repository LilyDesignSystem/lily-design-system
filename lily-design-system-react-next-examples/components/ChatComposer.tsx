// ChatComposer component
//
// A headless chat input form: a <textarea> that grows with its content (rows from the number of lines, clamped between minRows and maxRows) and ONE button that is "send" normally and turns into "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter while an IME composition is in progress does nothing. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does, in its send handler), never animates, and carries no strings: the textarea name, the send word and the stop word are required props. Models, attachments and menus are consumer composition (put them in the default slot, rendered before the textarea).
//
// Props: className, label, sendLabel, stopLabel (all required strings except className), value, onChange,
// placeholder, name, minRows (1), maxRows (8), busy, disabled, onSend(value), onStop(),
// children (before the textarea), ...restProps spread onto the root <form>.
// Keyboard: Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored.

import React from "react";
import { composerEnter } from "./composer-enter";
import { useFormReset } from "./form-reset";

export interface ChatComposerProps {
    className?: string;
    /** Accessible name of the textarea. */
    label: string;
    /** Word for the send button. */
    sendLabel: string;
    /** Word for the stop button. */
    stopLabel: string;
    /** Omit for a local draft, or control it with value and onChange. */
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    name?: string;
    minRows?: number;
    maxRows?: number;
    /** A reply is in progress. */
    busy?: boolean;
    disabled?: boolean;
    /** Cancel the submit event to keep the draft without sending. */
    onSubmit?: React.FormEventHandler<HTMLFormElement>;
    onSend?: (value: string) => void;
    onStop?: () => void;
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function ChatComposer({
    className = "",
    label,
    sendLabel,
    stopLabel,
    value: valueProp,
    onChange,
    placeholder = undefined,
    name = undefined,
    minRows = 1,
    maxRows = 8,
    busy = false,
    disabled = false,
    onSubmit,
    onSend,
    onStop,
    children,
    ...restProps
}: ChatComposerProps) {
    const field = React.useRef<HTMLTextAreaElement>(null);
    const submitButton = React.useRef<HTMLButtonElement>(null);
    const [draft, setDraft] = React.useState("");
    const value = valueProp ?? draft;
    const takeReset = useFormReset(field, () => setDraft(""));
    const empty = value.trim() === "";
    const rows = Math.max(1, Math.min(maxRows, Math.max(minRows, value.split(/\r\n?|\n/).length)));

    const canSend = () => !disabled && !busy && !empty && !field.current?.matches(":disabled");

    return (
        <form
            className={`chat-composer ${className}`}
            onSubmit={(e) => {
                onSubmit?.(e);
                if (e.defaultPrevented) return;
                e.preventDefault();
                // React keeps defaultValue in sync with the local draft. Consume
                // the reset before a same-task submit can send the discarded text.
                if (valueProp === undefined && takeReset()) {
                    setDraft("");
                    return;
                }
                if (canSend()) onSend?.(value);
            }}
            {...restProps}
        >
            {children}
            <textarea
                ref={field}
                className="chat-composer-input"
                aria-label={label}
                value={value}
                onChange={(event) => {
                    const next = event.currentTarget.value;
                    if (valueProp === undefined) {
                        takeReset();
                        setDraft(next);
                    }
                    onChange?.(next);
                }}
                rows={rows}
                placeholder={placeholder}
                name={name}
                disabled={disabled}
                onKeyDown={(e) => {
                    if (e.defaultPrevented) return;
                    composerEnter(e.nativeEvent, e.currentTarget, submitButton.current);
                    // Keep the synthetic event in sync for React listeners on ancestors.
                    if (e.nativeEvent.defaultPrevented) e.preventDefault();
                }}
            ></textarea>
            <button
                ref={submitButton}
                className="chat-composer-button"
                type={busy ? "button" : "submit"}
                data-state={busy ? "stop" : "send"}
                disabled={disabled || (!busy && empty)}
                onClick={
                    busy
                        ? (event) => {
                              if (
                                  !event.defaultPrevented &&
                                  !event.currentTarget.matches(":disabled")
                              )
                                  onStop?.();
                          }
                        : undefined
                }
            >
                <span className="chat-composer-button-label">{busy ? stopLabel : sendLabel}</span>
            </button>
        </form>
    );
}
