<script setup lang="ts">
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
//   errorPrefix — string, optional. Words read before the error ("Error:", "Gwall:"), in a field-error-prefix span for
//     the consumer's CSS to hide visually.
//   inputId — string, default undefined. ID of the input to link the label to; auto-generated if omitted.
//   default slot. Form control (input, select, text-area-input, etc.). Give it the field's id (inputId); Field then puts
//     the description and error ids first in its aria-describedby, keeping yours, and aria-invalid="true" while an error
//     is shown, in the browser (shared/field-control.ts, tasks.md P96-T46). It passes { id, describedBy, invalid }
//     (v-slot="f"), for server-rendered HTML that has them before any script runs.
//   ...restProps — additional HTML attributes spread onto the outer <div>.
//
// Syntax:
//   <Field label="Name"><input id="name-input" /></Field>
//
// Examples:
//   <!-- Field with description -->
//   <Field label="Name" description="Enter full name">
//     <input id="name-input" />
//   </Field>
//
//   <!-- Required field with error -->
//   <Field label="Email" required error="Email is required">
//     <input id="email-input" type="email" />
//   </Field>
//
// Keyboard:
//   - None — passive container; clicking the label focuses the associated input via native for attribute
//
// Accessibility:
//   - <label :for="fieldId"> links the visible label to the input element
//   - The control the label points at (its id) gets aria-describedby with the description and error ids, merged with
//     the consumer's own, and aria-invalid="true" while an error is shown; a MutationObserver on the field keeps the link
//     while the field is rendered (P96-T46)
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
//   - Auto-generates IDs using computed() if inputId is not provided
//   - Derives descId and errorId from the field ID for ARIA linking
//
// References:
//   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
//   - WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

import { computed, onBeforeUpdate, ref, shallowRef, useAttrs, useId, watchEffect } from "vue";
import { attachFieldLink, newFieldLinkMemory } from "./field-control";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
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
    }>(),
    {
        description: undefined,
        error: undefined,
        required: false,
        requiredText: undefined,
        optionalText: undefined,
        errorPrefix: undefined,
        errorPosition: "after",
        describedBy: undefined,
        as: "div",
        inputId: undefined,
    },
);

defineSlots<{
    default(field: { id: string; describedBy: string | undefined; invalid: boolean }): unknown;
}>();

const fieldId = computed(() => props.inputId ?? generatedId);

const descId = computed(() => `${fieldId.value}-desc`);

const errorId = computed(() => `${fieldId.value}-error`);

const generatedId = `field-${useId()}`;

// The caller's attributes are placed by hand, so their aria-describedby cannot replace the ids below. It is read last,
// on the fieldset or the control; a wrapper with a role keeps it. $attrs is not reactive, so it is noted per update.
const attrs = useAttrs();
const noteAttrs = () => ({
    own: attrs["aria-describedby"] as string | undefined,
    keepsOwn: props.as !== "fieldset" && Boolean(attrs.role),
});
const caller = shallowRef(noteAttrs());
onBeforeUpdate(() => {
    const next = noteAttrs();
    if (next.own !== caller.value.own || next.keepsOwn !== caller.value.keepsOwn)
        caller.value = next;
});

const describedByIds = computed(
    () =>
        [
            props.description ? descId.value : undefined,
            props.error ? errorId.value : undefined,
            props.describedBy,
            caller.value.keepsOwn ? undefined : caller.value.own,
        ]
            .filter(Boolean)
            .join(" ") || undefined,
);

// Link the description and the error to the control the label points at, merged with the consumer's own ids, and mark
// it aria-invalid while an error is shown (tasks.md P96-T46). A fieldset is described itself, in the template.
const root = ref<HTMLElement | null>(null);
const memory = newFieldLinkMemory();
watchEffect(
    (onCleanup) => {
        if (!root.value || props.as === "fieldset") return;
        onCleanup(
            attachFieldLink(
                root.value,
                {
                    id: fieldId.value,
                    describedBy: describedByIds.value,
                    invalid: Boolean(props.error),
                },
                memory,
            ),
        );
    },
    { flush: "post" },
);
</script>

<template>
    <component
        :is="as"
        ref="root"
        class="field"
        :data-required="required || undefined"
        :data-invalid="error ? '' : undefined"
        v-bind="$attrs"
        :aria-describedby="
            as === 'fieldset' ? describedByIds : caller.keepsOwn ? caller.own : undefined
        "
    >
        <component
            :is="as === 'fieldset' ? 'legend' : 'label'"
            class="field-label"
            :for="as === 'fieldset' ? undefined : fieldId"
            >{{ label
            }}<template v-if="required && requiredText"
                >{{ " " }}<span class="field-required">{{ requiredText }}</span></template
            ><template v-else-if="!required && optionalText"
                >{{ " " }}<span class="field-optional">{{ optionalText }}</span></template
            ></component
        >
        <p
            v-if="description"
            :id="descId"
            class="field-description"
        >
            {{ description }}
        </p>
        <p
            v-if="error && errorPosition === 'before'"
            :id="errorId"
            class="field-error"
        >
            <template v-if="errorPrefix"
                ><span class="field-error-prefix">{{ errorPrefix }}</span
                >{{ " " }}</template
            >{{ error }}
        </p>
        <slot
            :id="fieldId"
            :described-by="as === 'fieldset' ? undefined : describedByIds"
            :invalid="Boolean(error)"
        />
        <p
            v-if="error && errorPosition !== 'before'"
            :id="errorId"
            class="field-error"
        >
            <template v-if="errorPrefix"
                ><span class="field-error-prefix">{{ errorPrefix }}</span
                >{{ " " }}</template
            >{{ error }}
        </p>
    </component>
</template>
