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
//   required — boolean, default false. Adds a visual asterisk (hidden from screen readers).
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
//   ref — React ref, optional. Receives the outer <div>; Field keeps its own ref to it as well.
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
//   - role="alert" on the error paragraph announces errors to screen readers
//   - The control the label points at gets aria-describedby (description, error, then the consumer's own ids) and
//     aria-invalid="true" while an error is shown (P96-T46)
//   - aria-hidden="true" on the required asterisk prevents screen reader noise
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

import React, { useEffect, useId, useImperativeHandle, useRef } from "react";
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
    /** Whether the field is required. */
    required?: boolean;
    /** Words read before the error, such as "Error:", in a `field-error-prefix` span for the consumer's CSS. */
    errorPrefix?: string;
    /** ID of the input to link the label to. */
    inputId?: string;
    /** A ref to the wrapper <div>, shared with the ref Field keeps for linking the control. */
    ref?: React.Ref<HTMLDivElement>;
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
    required = false,
    inputId = undefined,
    children,
    ref = undefined,
    ...restProps
}: FieldProps) {
    const generatedId = `field-${useId()}`;
    const fieldId = inputId ?? generatedId;
    const descId = `${fieldId}-desc`;
    const errorId = `${fieldId}-error`;
    const describedBy =
        [description ? descId : undefined, error ? errorId : undefined].filter(Boolean).join(" ") ||
        undefined;
    const invalid = Boolean(error);

    // Link the description and the error to the control the label points at (tasks.md P96-T46).
    const root = useRef<HTMLDivElement>(null);
    const memory = useRef<FieldLinkMemory>(newFieldLinkMemory());
    // The consumer's ref gets the wrapper too; spread with restProps it would replace Field's own and leave it null.
    useImperativeHandle(ref, () => root.current!, []);
    useEffect(
        () => attachFieldLink(root.current!, { id: fieldId, describedBy, invalid }, memory.current),
        [fieldId, describedBy, invalid],
    );

    return (
        <div
            ref={root}
            className={`field ${className}`}
            data-required={required || undefined}
            {...restProps}
        >
            <label htmlFor={fieldId}>
                {label}
                {required && (
                    <>
                        <span aria-hidden="true"> *</span>
                    </>
                )}
            </label>
            {description && (
                <>
                    <p id={descId}>{description}</p>
                </>
            )}
            {typeof children === "function"
                ? children({ id: fieldId, describedBy, invalid })
                : children}
            {error && (
                <>
                    <p
                        id={errorId}
                        className="field-error"
                        role="alert"
                    >
                        {errorPrefix ? (
                            <>
                                <span className="field-error-prefix">{errorPrefix}</span>{" "}
                            </>
                        ) : null}
                        {error}
                    </p>
                </>
            )}
        </div>
    );
}
