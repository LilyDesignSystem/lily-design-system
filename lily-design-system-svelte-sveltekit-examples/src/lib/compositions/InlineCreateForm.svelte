<script lang="ts">
    // InlineCreateForm: a composition, not a catalog component (tasks.md P96-T16, from the Roadmaps tracker's "Reading and
    // editing records", Quick add). Button + InlineEditForm (closeOnSubmit={false}) + TextInput + Dialog.
    //
    // - The opener button shows the form; Escape or Cancel closes it and focus goes back to the opener.
    // - The title is the caller's draft (`title`, bindable): the caller validates it in onadd, shows its own error, and
    //   clears it when the addition succeeded, which starts a fresh draft in the same field with focus kept there.
    // - "More details" opens the caller's full editor in a modal Dialog with the title so far. Cancelling the editor
    //   returns focus to the inline field with the title as it was; an addition from the editor (its done callback)
    //   closes the editor and returns focus to the field for a fresh draft.
    // - Every word is the caller's.
    import Button from "#lib/components/Button/Button.svelte";
    import Dialog from "#lib/components/Dialog/Dialog.svelte";
    import InlineEditForm from "#lib/components/InlineEditForm/InlineEditForm.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import { tick, type Snippet } from "svelte";

    let {
        title = $bindable(""),
        editing = $bindable(false),
        openLabel,
        formLabel,
        fieldLabel,
        addLabel,
        moreLabel,
        cancelLabel,
        editorLabel,
        error = undefined,
        onadd,
        oncancel = undefined,
        editor,
    }: {
        /** The draft title. Bindable: the caller clears it when an addition succeeds. */
        title?: string;
        /** Whether the inline form is open. Bindable. */
        editing?: boolean;
        /** The opener button's text, such as "Add an item". */
        openLabel: string;
        /** The form's accessible name. */
        formLabel: string;
        /** The title field's visible label. */
        fieldLabel: string;
        /** The submit button's text. */
        addLabel: string;
        /** The secondary action that opens the full editor, such as "Add more details". */
        moreLabel: string;
        /** The cancel button's text. */
        cancelLabel: string;
        /** The full editor dialog's accessible name. */
        editorLabel: string;
        /** The caller's error for the title, shown and linked to the field while set. */
        error?: string;
        /** Called on submit with the draft; the caller validates, adds, and clears `title` on success. */
        onadd: (title: string) => void;
        /** Called when the inline form is cancelled. */
        oncancel?: () => void;
        /**
         * The caller's full editor: the draft title so far, and done(added), which closes it. done(false) is a cancel and
         * keeps the draft; done(true) means the caller added the item (and cleared the title).
         */
        editor: Snippet<[string, (added: boolean) => void]>;
    } = $props();

    const uid = $props.id();
    const fieldId = `inline-create-field-${uid}`;
    const errorId = `inline-create-error-${uid}`;
    const openerId = `inline-create-opener-${uid}`;
    let editorOpen = $state(false);

    const field = () => document.getElementById(fieldId) as HTMLInputElement | null;

    async function start() {
        editing = true;
        await tick();
        field()?.focus();
    }

    async function cancel() {
        editing = false;
        oncancel?.();
        await tick();
        document.getElementById(openerId)?.focus();
    }

    async function submit() {
        onadd(title);
        await tick();
        // A fresh draft, or the rejected one with its error: either way the person carries on in the field.
        field()?.focus();
    }

    // The Dialog returns focus to the field, not to "More details", in both cases.
    function done() {
        editorOpen = false;
    }
</script>

<div class="inline-create-form">
    {#if !editing}
        <Button
            type="button"
            id={openerId}
            onclick={start}>{openLabel}</Button
        >
    {/if}
    <InlineEditForm
        label={formLabel}
        bind:editing
        closeOnSubmit={false}
        onsubmit={submit}
        oncancel={cancel}
    >
        <label for={fieldId}>{fieldLabel}</label>
        {#if error}
            <p
                id={errorId}
                class="inline-create-form-error"
            >
                {error}
            </p>
        {/if}
        <TextInput
            id={fieldId}
            bind:value={title}
            autocomplete="off"
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? errorId : undefined}
        />
        <Button type="submit">{addLabel}</Button>
        <Button
            type="button"
            onclick={() => (editorOpen = true)}>{moreLabel}</Button
        >
        <Button
            type="button"
            onclick={cancel}>{cancelLabel}</Button
        >
    </InlineEditForm>
    <Dialog
        bind:open={editorOpen}
        label={editorLabel}
        returnFocus={field}
    >
        {@render editor(title, done)}
    </Dialog>
</div>
