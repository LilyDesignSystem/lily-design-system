// TagInputDiv component
//
// A group holding the consumer's tags and a text field that adds to them. When
// the user types a value and presses Enter, the component calls the onAdd
// callback with the trimmed text and clears the field. The tags are the
// consumer's: it keeps the collection and renders it as children, with its own
// remove buttons.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the group and the field, via aria-label.
//   value — string, default "". Current input text; bindable with value + onChange.
//   onAdd — (value: string) => void | boolean, optional. Callback fired when Enter is pressed with non-empty trimmed value.
//     Return false to reject it: the field keeps the text, so the person can correct it.
//   disabled — boolean, default false. Whether the field is disabled.
//   placeholder, name, required — set on the field.
//   children — JSX.Element, optional. The tags so far.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <TagInputDiv label="Add tag" value={value} onChange={setValue} onAdd={(tag) => setTags([...tags, tag])} />
//
// Examples:
//
//   <TagInputDiv label="Add skill" value={value} onChange={setValue} onAdd={(skill) => setSkills([...skills, skill])} />
//
// Keyboard:
//   - Enter: when the field has a non-empty trimmed value, calls onAdd and clears the field (unless onAdd returns false).
//     With no text it stays a normal Enter, which submits a surrounding form. Enter during
//     an IME composition confirms the composition, so it adds nothing.
//
// Accessibility:
//   - role="group" with aria-label={label} names the tags and the field together
//   - aria-label={label} names the text field
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way binding on value
//   - Enter handler calls preventDefault to avoid form submission
//
// References:
//   - WAI-ARIA textbox role: https://www.w3.org/TR/wai-aria-1.2/#textbox

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";
import { isTagEnter, offerTags, pasteTags, tagsIn } from "./tag-entry";

export interface TagInputDivProps {
    class?: string;
    /** Accessible label. */
    label?: string;
    /** Current input value. Bindable. */
    value?: string;
    /**
     * Callback when a tag is submitted. Return `false` to reject it (a duplicate, too long, not allowed): the field then
     * keeps the text instead of clearing, so the draft survives the rejection (tasks.md P96-T16).
     */
    onAdd?: (value: string) => void | boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    /** The field's placeholder. */
    placeholder?: string;
    /** The field's name. */
    name?: string;
    /** Whether the field is required. */
    required?: boolean;
    /**
     * More attributes for the inner `<input>` (id, autocomplete, maxlength, aria-describedby, inputmode; tasks.md P85-T9).
     */
    inputAttributes?: JSX.InputHTMLAttributes<HTMLInputElement>;
    /**
     * Splits text into tags, such as on commas and line breaks. With it, Enter adds every tag it returns, and a paste that
     * splits into more than one adds them all instead of inserting the text. Rejected tags stay in the field, each with the
     * separator that followed it, so a retry adds none twice (tasks.md P85-T9, P96-T64).
     */
    parse?: (text: string) => string[];
    /** The tags so far. */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function TagInputDiv(props: TagInputDivProps) {
    const p = withDefaults(
        { class: "" as const, value: "" as const, disabled: false, required: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "value",
        "onAdd",
        "disabled",
        "onChange",
        "placeholder",
        "name",
        "required",
        "inputAttributes",
        "parse",
        "children",
    );
    warnMissingName("TagInputDiv", p.label, p["aria-label"], p["aria-labelledby"]);
    const add = (tag: string) => p.onAdd?.(tag);

    function handleKeyDown(event: KeyboardEvent) {
        const input = event.currentTarget as HTMLInputElement;
        if (!isTagEnter(event, input)) return;
        const draft = input.value;
        const text = p.value;
        const tags = tagsIn(text, p.parse);
        if (tags.length === 0) return;
        event.preventDefault();
        const rest = offerTags(text, tags, add);
        if (input.value !== draft || p.value !== text) return;
        if (rest !== p.value) p.onChange?.(rest);
    }

    function handlePaste(event: ClipboardEvent & { currentTarget: HTMLInputElement }) {
        const field = event.currentTarget;
        if (pasteTags(event, field, p.parse, add) && field.value !== p.value)
            p.onChange?.(field.value);
    }

    return (
        <div
            class={`tag-input-div ${p.class}`}
            role="group"
            aria-label={p.label || undefined}
            {...restProps}
        >
            {p.children}
            <input
                class="tag-input-div-field"
                type="text"
                aria-labelledby={p.label ? undefined : (p["aria-labelledby"] as string | undefined)}
                aria-label={p.label || undefined}
                disabled={p.disabled}
                placeholder={p.placeholder}
                name={p.name}
                required={p.required}
                {...p.inputAttributes}
                /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
                {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
                onInput={(e) => p.onChange?.(e.currentTarget.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
            />
        </div>
    );
}
