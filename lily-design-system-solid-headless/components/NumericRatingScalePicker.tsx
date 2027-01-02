// NumericRatingScalePicker: a 0 to 10 rating such as a numeric pain rating scale (spec/healthcare-ui item 12). A fieldset
// named by its legend, one native radio per number, the consumer's anchor words linked to the end radios. Props:
// NumericRatingScalePicker.md.
import { omit, createSignal, createUniqueId, untrack, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { useFormReset } from "./form-reset";
import { ratingDescription, restoreRating } from "./rating-scale";
import { warnMissingName } from "./dev-warning";

export interface NumericRatingScalePickerProps {
    class?: string;
    /** The question, rendered as the legend. */
    label: string;
    min?: number;
    max?: number;
    /** The words for the lowest value. */
    minLabel?: string;
    /** The words for the highest value. */
    maxLabel?: string;
    /** Controlled value. */
    value?: string;
    /** Uncontrolled starting value. */
    defaultValue?: string;
    onChange?: (value: string) => void;
    name?: string;
    /** Form id for the group and every radio. */
    form?: string;
    required?: boolean;
    [key: string]: unknown;
}

export default function NumericRatingScalePicker(props: NumericRatingScalePickerProps) {
    const p = withDefaults(
        {
            class: "" as const,
            min: 0,
            max: 10,
            defaultValue: "" as const,
            name: "rating" as const,
            required: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "min",
        "max",
        "minLabel",
        "maxLabel",
        "value",
        "defaultValue",
        "onChange",
        "name",
        "required",
    );
    warnMissingName("NumericRatingScalePicker", p.label, p["aria-labelledby"]);
    const id = createUniqueId();
    const initial = untrack(() => p.defaultValue);
    const [inner, setInner] = createSignal(initial);
    let root: HTMLFieldSetElement | undefined;
    const takeReset = useFormReset(
        () => root,
        () => {
            setInner(initial);
            restoreRating(root ?? null, p.value ?? initial);
        },
        () => p.form,
    );
    const current = () => p.value ?? inner();
    // A memo: the radios are rebuilt, losing focus, only when the range changes.
    const count = createMemo(() => Math.max(0, p.max - p.min + 1));
    const low = createMemo(() => p.min);
    const steps = createMemo(() => Array.from({ length: count() }, (_, i) => low() + i));
    return (
        <fieldset
            ref={(element) => {
                root = element;
            }}
            class={`numeric-rating-scale-picker ${p.class}`}
            {...restProps}
        >
            <legend class="numeric-rating-scale-picker-legend">{p.label}</legend>
            {p.minLabel ? (
                <span
                    class="numeric-rating-scale-picker-min-label"
                    id={`${id}-min`}
                >
                    {p.minLabel}
                </span>
            ) : null}
            <span class="numeric-rating-scale-picker-options">
                {steps().map((step, i) => (
                    <label class="numeric-rating-scale-picker-option">
                        <input
                            type="radio"
                            name={p.name}
                            form={p.form}
                            value={String(step)}
                            checked={current() === String(step)}
                            defaultChecked={initial === String(step)}
                            required={p.required && i === 0}
                            aria-describedby={ratingDescription(
                                id,
                                i === 0,
                                i === steps().length - 1,
                                p.minLabel,
                                p.maxLabel,
                            )}
                            onChange={() => {
                                takeReset();
                                setInner(String(step));
                                p.onChange?.(String(step));
                            }}
                        />{" "}
                        {step}
                    </label>
                ))}
            </span>
            {p.maxLabel ? (
                <span
                    class="numeric-rating-scale-picker-max-label"
                    id={`${id}-max`}
                >
                    {p.maxLabel}
                </span>
            ) : null}
        </fieldset>
    );
}
