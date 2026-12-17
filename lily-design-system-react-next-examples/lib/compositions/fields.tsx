"use client";

// A labelled text field and text area for the composition examples (tasks.md P96-T42): Field with TextInput or
// TextAreaInput, each keeping its own value. The React Field has no children snippet handing over its ids (the Svelte
// one does), so the input's id and description id are given here, following Field's own pattern (`{id}-desc`).

import { useId, useState } from "react";
import Field from "@lily/Field";
import TextInput from "@lily/TextInput";
import TextAreaInput from "@lily/TextAreaInput";

type Common = { label: string; description?: string; initial?: string; className?: string };

export function TextField({
    label,
    description,
    initial = "",
    className,
    ...restProps
}: Common & { [key: string]: unknown }) {
    const id = `text-field-${useId()}`;
    const [value, setValue] = useState(initial);
    return (
        <Field
            label={label}
            description={description}
            inputId={id}
            className={className}
        >
            <TextInput
                id={id}
                value={value}
                onChange={setValue}
                aria-describedby={description ? `${id}-desc` : undefined}
                {...restProps}
            />
        </Field>
    );
}

export function TextAreaField({
    label,
    description,
    initial = "",
    className,
    rows,
}: Common & { rows?: number }) {
    const id = `text-area-field-${useId()}`;
    const [value, setValue] = useState(initial);
    return (
        <Field
            label={label}
            description={description}
            inputId={id}
            className={className}
        >
            <TextAreaInput
                id={id}
                label={label}
                value={value}
                onChange={setValue}
                rows={rows}
                aria-describedby={description ? `${id}-desc` : undefined}
            />
        </Field>
    );
}
