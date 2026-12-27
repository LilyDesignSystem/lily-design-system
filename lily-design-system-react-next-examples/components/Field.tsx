// Field component
//
// A form field wrapper that combines a label, description, and error message
// with proper labelling via the for attribute and accessible error announcements.
// Works with any input type: text inputs, selects, textareas, checkboxes, and
// more. Auto-generates IDs for linking the label to its input and for associating
// description and error elements via ARIA attributes.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Visible label text.
//   description — string, default undefined. Helper text displayed below the label.
//   error — string, default undefined. Error message displayed below the input.
//   required — boolean, default false. Sets data-required; put native required on the control yourself.
//   requiredText / optionalText — string, optional. Your words after the label ("(required)", "(optional)"), read with it.
//   errorPosition — "before" | "after", default "after". Where the error sits: before or after the control.
//   describedBy — string, optional. More ids that describe the control, read after the description and the error.
//   as — "div" | "fieldset", default "div". "fieldset" renders the label as a <legend> for a group of controls, and the
//     description and the error describe the fieldset.
//   inputId — string, default undefined. ID of the input to link the label to; auto-generated if omitted.
//   errorPrefix — string, optional. Words read before the error ("Error:", "Gwall:"), in a field-error-prefix span for
//     the consumer's CSS to hide visually.
//   children — ReactNode or (f: { id, describedBy, invalid }) => ReactNode, required. Form control (input, select,
//     text-area-input, etc.). As a function it receives the id the label points at, the ids of the description and the
//     error shown (describedBy, or undefined) and whether there is an error, as Svelte's children snippet does
//     (tasks.md P96-T53). Give the control the id; Field then puts the description and error ids in its
//     aria-describedby, merged with yours, and aria-invalid="true" while an error is shown, in the browser
//     (shared/field-control.ts, tasks.md P96-T46). For server-rendered HTML that has them before any script runs, also
//     pass aria-describedby={f.describedBy} aria-invalid={f.invalid || undefined}.
//   ref — React ref, optional. Receives the outer element; Field keeps its own ref to it as well.
//   ...restProps — additional HTML attributes spread onto the outer <div>.
//
// Syntax:
//   <Field label="Name"><input id="name-input" /></Field>
//   <Field label="Name">{(f) => <input id={f.id} aria-describedby={f.describedBy} />}</Field>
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
//   - The error paragraph is static text, not role="alert": several fields failing at once would each interrupt the
//     screen reader. The control names it through aria-describedby, and on submit the error-summary takes focus (P86-T3)
//   - The control the label points at gets aria-describedby (description, error, then the consumer's own ids) and
//     aria-invalid="true" while an error is shown (P96-T46)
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

import React, { useLayoutEffect, useId, useImperativeHandle, useRef } from "react";
import { attachFieldLink, newFieldLinkMemory, type FieldLinkMemory } from "./field-control";

/** What Field hands a function child: the id the label points at, the description and error ids, and the error state. */
export interface FieldControlProps {
    id: string;
    describedBy: string | undefined;
    invalid: boolean;
}

export interface FieldProps {
    className?: string;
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
    /** A ref to the wrapper element, shared with the ref Field keeps for linking the control. */
    ref?: React.Ref<HTMLElement>;
    /** Form control, or a function that receives the field's ids and builds it. */
    children: React.ReactNode | ((field: FieldControlProps) => React.ReactNode);
    [key: string]: unknown;
}

export default function Field({
    className = "",
    label,
    description = undefined,
    error = undefined,
    errorPrefix = undefined,
    errorPosition = "after",
    describedBy: extraDescribedBy = undefined,
    required = false,
    requiredText = undefined,
    optionalText = undefined,
    as: Root = "div",
    inputId = undefined,
    children,
    ref = undefined,
    ...restProps
}: FieldProps) {
    const generatedId = `field-${useId()}`;
    const fieldId = inputId ?? generatedId;
    const descId = `${fieldId}-desc`;
    const errorId = `${fieldId}-error`;
    const grouped = Root === "fieldset";
    // A caller's own aria-describedby is read last, on the fieldset or the control; a wrapper with a role keeps it.
    const own = restProps["aria-describedby"] as string | undefined;
    const keepsOwn = !grouped && Boolean(restProps.role);
    const describedBy =
        [
            description ? descId : undefined,
            error ? errorId : undefined,
            extraDescribedBy,
            keepsOwn ? undefined : own,
        ]
            .filter(Boolean)
            .join(" ") || undefined;
    const invalid = Boolean(error);

    // Link the description and the error to the control the label points at (tasks.md P96-T46). A fieldset is described
    // itself, below.
    const root = useRef<HTMLElement>(null);
    const memory = useRef<FieldLinkMemory>(newFieldLinkMemory());
    // The consumer's ref gets the wrapper too; spread with restProps it would replace Field's own and leave it null.
    useImperativeHandle(ref, () => root.current!, [Root]);
    // A parent may focus the control in its own layout effect. Its hint
    // and validation state need to be in place before that happens.
    useLayoutEffect(() => {
        if (grouped) return;
        return attachFieldLink(
            root.current!,
            { id: fieldId, describedBy, invalid },
            memory.current,
        );
    }, [grouped, fieldId, describedBy, invalid]);

    // One ref for either element: Root is a div or a fieldset.
    const rootRef = root as React.Ref<HTMLDivElement & HTMLFieldSetElement>;

    const labelText = (
        <>
            {label}
            {required && requiredText ? (
                <>
                    {" "}
                    <span className="field-required">{requiredText}</span>
                </>
            ) : null}
            {!required && optionalText ? (
                <>
                    {" "}
                    <span className="field-optional">{optionalText}</span>
                </>
            ) : null}
        </>
    );
    // Static text, not role="alert": the control names it, and the error-summary announces (tasks.md P86-T3).
    const errorText = error ? (
        <p
            id={errorId}
            className="field-error"
        >
            {errorPrefix ? (
                <>
                    <span className="field-error-prefix">{errorPrefix}</span>{" "}
                </>
            ) : null}
            {error}
        </p>
    ) : null;

    return (
        <Root
            ref={rootRef}
            className={`field ${className}`}
            data-required={required || undefined}
            data-invalid={error ? "" : undefined}
            {...restProps}
            aria-describedby={grouped ? describedBy : keepsOwn ? own : undefined}
        >
            {grouped ? (
                <legend className="field-label">{labelText}</legend>
            ) : (
                <label
                    className="field-label"
                    htmlFor={fieldId}
                >
                    {labelText}
                </label>
            )}
            {description ? (
                <p
                    id={descId}
                    className="field-description"
                >
                    {description}
                </p>
            ) : null}
            {errorPosition === "before" ? errorText : null}
            {typeof children === "function"
                ? children({
                      id: fieldId,
                      describedBy: grouped ? undefined : describedBy,
                      invalid,
                  })
                : children}
            {errorPosition !== "before" ? errorText : null}
        </Root>
    );
}
