<script lang="ts">
    // Each dialog, open, with every word from the app's messages for the current language (tasks.md P86-T11). The app switches
    // language while the dialog is open, as a bilingual service's language toggle does; translated-dialogs.browser.ts checks
    // that the dialog stays open and the focused control keeps focus. Welsh strings are illustrative, unreviewed.
    import AlertDialog from "../components/AlertDialog/AlertDialog.svelte";
    import Dialog from "../components/Dialog/Dialog.svelte";
    import Drawer from "../components/Drawer/Drawer.svelte";
    import FileDialog from "../components/FileDialog/FileDialog.svelte";
    import LightboxDialog from "../components/LightboxDialog/LightboxDialog.svelte";
    import PopconfirmDialog from "../components/PopconfirmDialog/PopconfirmDialog.svelte";
    import Sheet from "../components/Sheet/Sheet.svelte";
    import SlideOutDrawer from "../components/SlideOutDrawer/SlideOutDrawer.svelte";
    import TimeoutDialog from "../components/TimeoutDialog/TimeoutDialog.svelte";

    type Kind =
        | "dialog"
        | "alert-dialog"
        | "timeout-dialog"
        | "popconfirm-dialog"
        | "file-dialog"
        | "drawer"
        | "sheet"
        | "slide-out-drawer"
        | "lightbox-dialog";

    let { kind }: { kind: Kind } = $props();

    const MESSAGES = {
        en: {
            name: "Confirm your appointment",
            description: "You can change it later.",
            note: "Note for the clinic",
            cancel: "Cancel",
            confirm: "Confirm",
            stay: "Stay signed in",
            signOut: "Sign out",
            close: "Close",
            previous: "Previous image",
            next: "Next image",
        },
        cy: {
            name: "Cadarnhewch eich apwyntiad",
            description: "Gallwch ei newid yn nes ymlaen.",
            note: "Nodyn i'r clinig",
            cancel: "Canslo",
            confirm: "Cadarnhau",
            stay: "Aros wedi mewngofnodi",
            signOut: "Allgofnodi",
            close: "Cau",
            previous: "Delwedd flaenorol",
            next: "Delwedd nesaf",
        },
    };

    let locale = $state<"en" | "cy">("en");
    let open = $state(true);
    let closes = $state(0);
    const m = $derived(MESSAGES[locale]);

    /** The app's language switch. */
    export function setLocale(next: "en" | "cy"): void {
        locale = next;
    }
    /** How often the dialog told the app it closed; a language switch must not close it. */
    export function closeCount(): number {
        return closes;
    }

    $effect(() => {
        if (!open) closes++;
    });
</script>

{#snippet body()}
    <p>{m.description}</p>
    <label for="note">{m.note}</label>
    <input
        id="note"
        type="text"
    />
    <button
        type="button"
        id="cancel">{m.cancel}</button
    >
    <button
        type="button"
        id="confirm">{m.confirm}</button
    >
{/snippet}

{#if kind === "dialog"}
    <Dialog
        label={m.name}
        lang={locale}
        bind:open>{@render body()}</Dialog
    >
{:else if kind === "alert-dialog"}
    <AlertDialog
        title={m.name}
        description={m.description}
        lang={locale}
        bind:open
    >
        <button
            type="button"
            id="cancel">{m.cancel}</button
        >
        <button
            type="button"
            id="confirm">{m.confirm}</button
        >
    </AlertDialog>
{:else if kind === "timeout-dialog"}
    <TimeoutDialog
        label={m.name}
        lang={locale}
        bind:open
    >
        <button
            type="button"
            id="cancel">{m.signOut}</button
        >
        <button
            type="button"
            id="confirm">{m.stay}</button
        >
    </TimeoutDialog>
{:else if kind === "popconfirm-dialog"}
    <PopconfirmDialog
        {open}
        title={m.name}
        description={m.description}
        confirmLabel={m.confirm}
        cancelLabel={m.cancel}
        lang={locale}
    />
{:else if kind === "file-dialog"}
    <FileDialog
        label={m.name}
        lang={locale}
        bind:open>{@render body()}</FileDialog
    >
{:else if kind === "drawer"}
    <Drawer
        label={m.name}
        lang={locale}
        bind:open>{@render body()}</Drawer
    >
{:else if kind === "sheet"}
    <Sheet
        label={m.name}
        lang={locale}
        bind:open>{@render body()}</Sheet
    >
{:else if kind === "slide-out-drawer"}
    <SlideOutDrawer
        label={m.name}
        lang={locale}
        bind:open>{@render body()}</SlideOutDrawer
    >
{:else if kind === "lightbox-dialog"}
    <LightboxDialog
        label={m.name}
        closeLabel={m.close}
        previousLabel={m.previous}
        nextLabel={m.next}
        lang={locale}
        bind:open
        onPrevious={() => {}}
        onNext={() => {}}
    >
        <p>{m.description}</p>
    </LightboxDialog>
{/if}
