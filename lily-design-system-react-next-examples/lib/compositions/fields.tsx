"use client";

// A labelled text field and text area for the composition examples (tasks.md P96-T42): Field with TextInput or
// TextAreaInput, each keeping its own value. Field hands its ids to a function child, as the Svelte one's snippet does.

import { useState } from "react";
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
    const [value, setValue] = useState(initial);
    return (
        <Field
            label={label}
            description={description}
            className={className}
        >
            {(f) => (
                <TextInput
                    id={f.id}
                    value={value}
                    onChange={setValue}
                    aria-describedby={f.describedBy}
                    {...restProps}
                />
            )}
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
    const [value, setValue] = useState(initial);
    return (
        <Field
            label={label}
            description={description}
            className={className}
        >
            {(f) => (
                <TextAreaInput
                    id={f.id}
                    label={label}
                    value={value}
                    onChange={setValue}
                    rows={rows}
                    aria-describedby={f.describedBy}
                />
            )}
        </Field>
    );
}
