<script setup lang="ts">
// PasswordInputOrTextInputDiv component
//
// A headless password input with an optional show/hide toggle button. It renders
// a wrapper <div> containing an <input> that dynamically switches between
// type="password" and type="text", plus a toggle button with aria-pressed state.
// Includes autocomplete="current-password" for browser password manager support.
// Commonly used in login forms, registration forms, and account settings.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the password input via aria-label.
//   value — string, default "". Current password value; bindable with v-model.
//   showToggle — boolean, default true. Whether to render the show/hide toggle button.
//   toggleLabel — string, required. No default: the words are yours. Accessible label for the toggle button.
//   required — boolean, default false. Whether the input is required.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the wrapper <div>.
//
// Syntax:
//   <PasswordInputOrTextInputDiv label="Password" v-model />
//
// Examples:
//   <!-- Password input with toggle (default) -->
//   <PasswordInputOrTextInputDiv label="Password" v-model />
//
//   <!-- Password input without toggle -->
//   <PasswordInputOrTextInputDiv label="Password" v-model :showToggle="false" />
//
//   <!-- Custom toggle label for internationalization -->
//   <PasswordInputOrTextInputDiv label="Mot de passe" v-model toggleLabel="Afficher le mot de passe" />
//
// Keyboard:
//   - Enter/Space on the toggle button: toggles password visibility
//
// Accessibility:
//   - aria-label on the input provides the accessible name
//   - aria-label on the toggle button describes its purpose
//   - aria-pressed on the toggle button indicates current visibility state
//   - autocomplete="current-password" enables browser password manager integration
//
// Internationalization:
//   - The label and toggleLabel props are the only user-facing strings
//   - No other hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses internal ref() for visibility; not exposed as a prop
//   - restProps spread onto the wrapper <div>, not the <input>
//
// References:
//   - HTML password input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/password
//   - WAI-ARIA Button Pattern (toggle): https://www.w3.org/WAI/ARIA/apg/patterns/button/

import { ref, useAttrs, watch } from "vue";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Form field name, on the inner control, so a form submits what was typed. */
        name?: string;
        /** The id of the form the control belongs to, when the component is outside it. */
        form?: string;
        showToggle?: boolean;
        toggleLabel: string;
        required?: boolean;
        disabled?: boolean;
    }>(),
    {
        showToggle: true,
        required: false,
        disabled: false,
    },
);

warnMissingName(
    "PasswordInputOrTextInputDiv",
    props.label,
    props.inputId,
    props.labelledBy,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);
const visible = ref(false);
useFormReset(modelValue, field, () => {
    visible.value = false;
});
watch(
    () => props.showToggle && !props.disabled,
    (canReveal) => {
        if (!canReveal) visible.value = false;
    },
);

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
</script>

<template>
    <!-- PasswordInputOrTextInputDiv.vue -->
    <div
        class="password-input-or-text-input-div"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <input
            :name="name"
            :form="form"
            :type="visible ? 'text' : 'password'"
            :id="inputId"
            v-bind="aria().control"
            ref="field"
            v-model="modelValue"
            :required="required"
            :disabled="disabled"
            autocomplete="current-password"
            spellcheck="false"
        />
        <button
            v-if="showToggle"
            type="button"
            :aria-label="toggleLabel"
            :aria-pressed="visible"
            :disabled="disabled"
            @click="visible = !visible"
        >
            {{ toggleLabel }}
        </button>
    </div>
</template>
