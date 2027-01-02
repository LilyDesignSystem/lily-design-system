// Field component
//
// A form field wrapper that combines a label, description, and error message
// with proper labelling via the for attribute and accessible error announcements.
// Works with any input type: text inputs, selects, textareas, checkboxes, and
// more. Auto-generates IDs for linking the label to its input and for associating
// description and error elements via ARIA attributes.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Visible label text.
//   description — string, default undefined. Helper text displayed below the label.
//   error — string, default undefined. Error message displayed below the input.
//   required — boolean, default false. Sets data-required; put native required on the control yourself.
//   requiredText / optionalText — string, optional. Your words after the label ("(required)", "(optional)"), read with it.
//   errorPosition — "before" | "after", default "after". Where the error sits: before or after the control.
//   describedBy — string, optional. More ids that describe the control, read after the description and the error.
//   as — "div" | "fieldset", default "div". "fieldset" renders the label as a <legend> for a group of controls, and the
//     description and the error describe the fieldset.
//   errorPrefix — string, optional. Words read before the error ("Error:", "Gwall:"), in a field-error-prefix span for
//     the consumer's CSS to hide visually.
//   inputId — string, default undefined. ID of the input to link the label to; auto-generated if omitted.
//   children — JSX.Element or (f: { id, describedBy, invalid }) => JSX.Element, required. Form control (input, select,
//     text-area-input, etc.). Give it the field's id
//     (inputId); Field then puts the description and error ids first in its aria-describedby, keeping yours, and
//     aria-invalid="true" while an error is shown, in the browser (shared/field-control.ts, tasks.md P96-T46).
//   ...restProps — additional HTML attributes spread onto the outer <div>.
//
// Syntax:
//   <Field label="Name"><input id="name-input" /></Field>
//
// Examples:
//
//   <Field label="Name" description="Enter full name">
//     <input id="name-input" />
//   </Field>
//
//
//   <Field label="Email" required error="Email is required">
//     <input id="email-input" type="email" />
//   </Field>
//
// Keyboard:
//   - None — passive container; clicking the label focuses the associated input via native for attribute
//
// Accessibility:
//   - <label htmlFor={fieldId}> links the visible label to the input element
//   - The control the label points at gets aria-describedby (description, error, then the consumer's own ids) and
//     aria-invalid="true" while an error is shown (P96-T46)
//   - The error paragraph is static text, not role="alert": several fields failing at once would each interrupt the
//     screen reader. The control names it through aria-describedby, and on submit the error-summary takes focus (P86-T3)
//   - No asterisk: requiredText is read with the label, so "required" is never colour or a symbol alone
//   - data-required attribute on wrapper for consumer CSS styling
//
// Internationalization:
//   - The label, description, and error props accept any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Auto-generates IDs using computed if inputId is not provided
//   - Derives descId and errorId from the field ID for ARIA linking
//
// References:
//   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
//   - WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

import { Dynamic, type JSX } from "@solidjs/web";
import { omit, createEffect, createUniqueId } from "solid-js";
import { followed } from "./followed";
import { attachFieldLink, newFieldLinkMemory } from "./field-control";
import { withDefaults } from "./defaults";
import { attr } from "./attr";

/** What Field hands a function child: the id the label points at, the description and error ids, and the error state. */
export interface FieldControlProps {
    readonly id: string;
    readonly describedBy: string | undefined;
    readonly invalid: boolean;
}

export interface FieldProps {
    class?: string;
    /** Visible label text. */
    label: string;
    /** Helper description. */
    description?: string;
    /** Error message. */
    error?: string;
    /** Whether the field is required; sets `data-required`. */
    required?: boolean;
    /** Your words after the label of a required field, such as "(required)", in a `field-required` span; read with the label. */
    requiredText?: string;
    /** Your words after the label of a field that is not required, such as "(optional)", in a `field-optional` span. */
    optionalText?: string;
    /** Words read before the error, such as "Error:", in a `field-error-prefix` span for the consumer's CSS. */
    errorPrefix?: string;
    /** Where the error sits: after the control (default) or before it, between the description and the control. */
    errorPosition?: "before" | "after";
    /** More ids that describe the control, such as a character counter's; read after the description and the error. */
    describedBy?: string;
    /** `"fieldset"` for a group of controls: the label is its `<legend>` and the description and error describe the fieldset. */
    as?: "div" | "fieldset";
    /** ID of the input to link the label to. */
    inputId?: string;
    /** Form control, or a function that receives the field's ids and builds it. */
    children: JSX.Element | ((field: FieldControlProps) => JSX.Element);
    [key: string]: unknown;
}

export default function Field(props: FieldProps) {
    const p = withDefaults(
        {
            class: "" as const,
            required: false,
            errorPosition: "after" as const,
            as: "div" as const,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "description",
        "error",
        "errorPrefix",
        "errorPosition",
        "describedBy",
        "required",
        "requiredText",
        "optionalText",
        "as",
        "inputId",
        "children",
    );
    const generatedId = `field-${createUniqueId()}`;
    const fieldId = () => p.inputId ?? generatedId;
    const descId = () => `${fieldId()}-desc`;
    const errorId = () => `${fieldId()}-error`;
    const grouped = () => p.as === "fieldset";
    // A caller's own aria-describedby is read last, on the fieldset or the control; a wrapper with a role keeps it.
    const own = () => p["aria-describedby"] as string | undefined;
    const keepsOwn = () => !grouped() && Boolean(p.role);
    const describedBy = () =>
        [
            p.description ? descId() : undefined,
            p.error ? errorId() : undefined,
            p.describedBy,
            keepsOwn() ? undefined : own(),
        ]
            .filter(Boolean)
            .join(" ") || undefined;

    // Link the description and the error to the control the label points at (tasks.md P96-T46). A fieldset is described
    // itself, below.
    let root: HTMLElement | undefined;
    const memory = newFieldLinkMemory();
    createEffect(
        followed(() => ({ id: fieldId(), describedBy: describedBy(), invalid: Boolean(p.error) })),
        (link) => (root && !grouped() ? attachFieldLink(root, link, memory) : undefined),
    );

    // Read once: reading children twice would build the control twice. A function with a parameter is the render form; one
    // without is Solid's own accessor.
    const control = () => {
        const children = p.children;
        if (typeof children !== "function" || children.length === 0) return children as JSX.Element;
        return (children as (field: FieldControlProps) => JSX.Element)({
            get id() {
                return fieldId();
            },
            get describedBy() {
                return grouped() ? undefined : describedBy();
            },
            get invalid() {
                return Boolean(p.error);
            },
        });
    };
    const labelText = () => (
        <>
            {p.label}
            {p.required && p.requiredText && (
                <>
                    {" "}
                    <span class="field-required">{p.requiredText}</span>
                </>
            )}
            {!p.required && p.optionalText && (
                <>
                    {" "}
                    <span class="field-optional">{p.optionalText}</span>
                </>
            )}
        </>
    );
    // Static text, not role="alert": the control names it, and the error-summary announces (tasks.md P86-T3).
    const errorText = () => (
        <p
            id={errorId()}
            class="field-error"
        >
            {p.errorPrefix && (
                <>
                    <span class="field-error-prefix">{p.errorPrefix}</span>{" "}
                </>
            )}
            {p.error}
        </p>
    );

    return (
        <Dynamic
            component={p.as}
            ref={(el: HTMLElement) => (root = el)}
            class={`field ${p.class}`}
            data-required={attr(p.required || undefined)}
            data-invalid={p.error ? "" : undefined}
            {...restProps}
            aria-describedby={grouped() ? describedBy() : keepsOwn() ? own() : undefined}
        >
            {grouped() ? (
                <legend class="field-label">{labelText()}</legend>
            ) : (
                <label
                    class="field-label"
                    for={fieldId()}
                >
                    {labelText()}
                </label>
            )}
            {p.description && (
                <p
                    id={descId()}
                    class="field-description"
                >
                    {p.description}
                </p>
            )}
            {p.error && p.errorPosition === "before" && errorText()}
            {control()}
            {p.error && p.errorPosition !== "before" && errorText()}
        </Dynamic>
    );
}
