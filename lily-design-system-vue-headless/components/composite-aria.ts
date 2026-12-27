interface FieldAttributes {
    role?: string | null;
    "aria-label"?: string | null;
    "aria-labelledby"?: string | null;
    "aria-describedby"?: string | null;
    "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling" | null;
    "aria-errormessage"?: string | null;
}

function nonBlank(value?: string | null) {
    return value?.trim() ? value : undefined;
}

interface FieldLabels {
    label?: string;
    inputId?: string;
    labelledBy?: string;
    describedBy?: string;
    invalid?: boolean;
}

/** Preserve reading order when a component and its caller both supply descriptions. */
export function descriptionIds(...values: (string | null | undefined)[]) {
    const ids = values.join(" ").split(/\s+/).filter(Boolean);
    return [...new Set(ids)].join(" ") || undefined;
}

/** Send field attributes to the focusable control. An explicitly named
 * group can keep its own attributes. A plain div needs no duplicate name. */
export function compositeAria(
    props: FieldAttributes,
    { label, inputId, labelledBy, describedBy, invalid }: FieldLabels,
) {
    // An explicit field name or an external label takes priority over a
    // forwarded wrapper name. Whitespace alone supplies neither.
    const fallback = !label?.trim() && !inputId?.trim() && !labelledBy?.trim();
    const name = {
        "aria-label": nonBlank(fallback ? props["aria-label"] : label),
        "aria-labelledby": nonBlank(fallback ? props["aria-labelledby"] : labelledBy),
    };
    const control = {
        ...name,
        "aria-describedby": descriptionIds(describedBy, props["aria-describedby"]),
        "aria-invalid": invalid || (props["aria-invalid"] ?? undefined),
        "aria-errormessage": props["aria-errormessage"] ?? undefined,
    };
    const wrapper = props.role
        ? {}
        : {
              "aria-label": undefined,
              "aria-labelledby": undefined,
              "aria-describedby": undefined,
              "aria-invalid": undefined,
              "aria-errormessage": undefined,
          };
    return { name, control, wrapper };
}
