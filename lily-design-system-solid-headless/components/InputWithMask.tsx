// InputWithMask component
//
// A text input that displays a format mask placeholder (such as
// "(___) ___-____" for a phone number) which the user fills in. The mask
// is rendered as a decorative <span aria-hidden> next to the input so it
// can be visually overlaid by consumer CSS. Accessibility relies on the
// input's required aria-label; the mask is not part of the accessible name.
//
// Props:
//   class   — string, optional. CSS class name appended to the root.
//   label       — string, REQUIRED. aria-label for the input.
//   mask        — string, REQUIRED. Format mask (e.g., "(___) ___-____").
//   value       — string, default "". Input value.
//   placeholder — string, optional. HTML placeholder.
//   disabled    — boolean, default false.
//   onInput     — (event: Event) => void, optional.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <InputWithMask
//     label="Phone number"
//     mask="(___) ___-____"
//     value={phone}
//     onInput={(e) => setPhone((e.target as HTMLInputElement).value)}
//   />
//
// Accessibility:
//   - aria-label on the <input> is the accessible name (REQUIRED)
//   - The mask span is decorative (aria-hidden="true")
//   - The mask is also exposed as a data-mask attribute on the root for consumer styling/JS
//
// Internationalization:
//   - label is consumer-supplied for localized accessible names
//   - mask string itself is consumer-supplied (varies by locale)
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label and mask are non-optional in the interface
//   - The mask display is via a hidden span; consumer overlays it via CSS
//
// References:
//   - USWDS Input mask: https://designsystem.digital.gov/components/input-mask/

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { compositeAria } from "./composite-aria";
export interface InputWithMaskProps {
    class?: string;
    /** aria-label for the input (required for accessibility) */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Form field name, on the inner control, so a form submits what was typed. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Format mask, e.g. "(___) ___-____" */
    mask: string;
    /** Input value */
    value?: string;
    /** HTML placeholder */
    placeholder?: string;
    /** Whether the input is disabled */
    disabled?: boolean;
    /** Input change handler */
    onInput?: (event: Event) => void;
    [key: string]: unknown;
}

export default function InputWithMask(props: InputWithMaskProps) {
    const p = withDefaults({ class: "" as const, value: "" as const, disabled: false }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "inputId",
        "labelledBy",
        "name",
        "form",
        "mask",
        "value",
        "placeholder",
        "disabled",
        "onInput",
    );
    const aria = () =>
        compositeAria(p as Parameters<typeof compositeAria>[0], {
            label: p.label,
            inputId: p.inputId,
            labelledBy: p.labelledBy,
        });

    return (
        <div
            class={`input-with-mask ${p.class}`}
            data-mask={attr(p.mask)}
            {...restProps}
            {...aria().wrapper}
        >
            <span
                class="input-with-mask-display"
                aria-hidden="true"
            >
                {p.mask}
            </span>
            <input
                name={p.name}
                form={p.form}
                class="input-with-mask-control"
                type="text"
                id={p.inputId}
                {...aria().control}
                // Solid writes a true boolean as an empty attribute, which says "not invalid".
                aria-invalid={attr(aria().control["aria-invalid"])}
                /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
                {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
                placeholder={p.placeholder}
                disabled={p.disabled}
                onInput={p.onInput}
            />
        </div>
    );
}
