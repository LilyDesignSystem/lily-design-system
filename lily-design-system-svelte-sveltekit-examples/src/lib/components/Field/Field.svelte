<script lang="ts">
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
    //   children — Snippet<[{ id, describedBy, invalid }]>, required. Form control (input, select, text-area-input, etc.).
    //     It receives the id the label points at, the ids of the description and the error shown (describedBy, or
    //     undefined), and whether there is an error, to spread onto the control: id={f.id} aria-describedby={f.describedBy}
    //     aria-invalid={f.invalid || undefined} (P86-T3). A snippet that takes no argument still works.
    //   ...restProps — additional HTML attributes spread onto the outer <div>.
    //
    // Syntax:
    //   <Field label="Name">{#snippet children(f)}<input id={f.id} aria-describedby={f.describedBy} />{/snippet}</Field>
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
    //   - <label for={fieldId}> links the visible label to the input element
    //   - The error paragraph is static text, not role="alert": several fields failing at once would each interrupt the
    //     screen reader. The control names it through aria-describedby, and on submit the error-summary takes focus and is
    //     read (P86-T3)
    //   - aria-hidden="true" on the required asterisk prevents screen reader noise
    //   - data-required attribute on wrapper for consumer CSS styling
    //
    // Internationalization:
    //   - The label, description, and error props accept any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Auto-generates IDs using $derived() if inputId is not provided
    //   - Derives descId and errorId from the field ID for ARIA linking
    //
    // References:
    //   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
    //   - WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        description = undefined,
        error = undefined,
        errorPrefix = undefined,
        errorPosition = "after",
        describedBy: extraDescribedBy = undefined,
        required = false,
        inputId = undefined,
        children,
        ...restProps
    }: {
        /** Visible label text. */
        label: string;
        /** Helper description. */
        description?: string;
        /** Error message. */
        error?: string;
        /** Words read before the error, such as "Error:" or "Gwall:", in their own span (`field-error-prefix`) for the consumer's CSS to hide visually. */
        errorPrefix?: string;
        /** Where the error sits: after the control (default) or before it, between the description and the control. */
        errorPosition?: "before" | "after";
        /** More ids that describe the control, such as a character counter's or a hint outside the field; read after the description and the error. */
        describedBy?: string;
        /** Whether the field is required. */
        required?: boolean;
        /** ID of the input to link the label to. */
        inputId?: string;
        /** Form control. */
        children: Snippet<[{ id: string; describedBy: string | undefined; invalid: boolean }]>;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "description"
        | "error"
        | "errorPrefix"
        | "errorPosition"
        | "describedBy"
        | "required"
        | "inputId"
        | "children"
    > = $props();

    const uid = $props.id();
    const generatedId = `field-${uid}`;
    let fieldId = $derived(inputId ?? generatedId);
    let descId = $derived(`${fieldId}-desc`);
    let errorId = $derived(`${fieldId}-error`);
    let describedBy = $derived(
        [description ? descId : undefined, error ? errorId : undefined, extraDescribedBy]
            .filter(Boolean)
            .join(" ") || undefined,
    );
</script>

{#snippet errorText()}
    <p
        class="field-error"
        id={errorId}
    >
        {#if errorPrefix}<span class="field-error-prefix">{errorPrefix}</span>{" "}{/if}{error}
    </p>
{/snippet}

<div
    class={["field", className]}
    data-required={required || undefined}
    data-invalid={error ? "" : undefined}
    {...restProps}
>
    <label
        class="field-label"
        for={fieldId}
        >{label}{#if required}<span aria-hidden="true"> *</span>{/if}</label
    >
    {#if description}
        <p
            class="field-description"
            id={descId}
        >
            {description}
        </p>
    {/if}
    {#if error && errorPosition === "before"}
        {@render errorText()}
    {/if}
    {@render children?.({ id: fieldId, describedBy, invalid: Boolean(error) })}
    {#if error && errorPosition !== "before"}
        {@render errorText()}
    {/if}
</div>
