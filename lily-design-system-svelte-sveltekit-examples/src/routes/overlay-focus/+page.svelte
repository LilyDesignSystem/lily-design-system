<script lang="ts">
    // Where focus goes when an overlay closes (tasks.md P75-T2). A popover, a dropdown menu, a context menu and a modal
    // dialog, each closed by Escape, by its own close control, by a press on another control and by a press on plain
    // text. e2e/overlay-focus.spec.ts records the result in Chromium, Firefox and WebKit. Choosing a menu item closes its
    // menu: the menus do it themselves, as the APG menu button does (tasks.md P75-T2a).
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Popover from "#lib/components/Popover/Popover.svelte";
    import DropdownMenu from "#lib/components/DropdownMenu/DropdownMenu.svelte";
    import MenuItem from "#lib/components/MenuItem/MenuItem.svelte";
    import ContextMenu from "#lib/components/ContextMenu/ContextMenu.svelte";
    import ContextMenuItem from "#lib/components/ContextMenuItem/ContextMenuItem.svelte";
    import Dialog from "#lib/components/Dialog/Dialog.svelte";

    let helpOpen = $state(false);
    let menuOpen = $state(false);
    let contextOpen = $state(false);
    let dialogOpen = $state(false);
    let last = $state("");
</script>

<svelte:head>
    <title>Focus when an overlay closes — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Focus when an overlay closes</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p class="overlay-focus-text">
        Open each overlay below, then close it with Escape, with its own close control, or by
        pressing somewhere else. Focus goes back to the control that opened it, except after a press
        somewhere else, where it stays where you pressed.
    </p>

    <Button
        id="overlay-focus-help"
        aria-expanded={helpOpen}
        onclick={() => (helpOpen = !helpOpen)}>Help with this page</Button
    >
    <Popover
        label="Help with this page"
        bind:open={helpOpen}
    >
        <p>Each overlay closes on Escape.</p>
        <Button onclick={() => (helpOpen = false)}>Close help</Button>
    </Popover>

    <DropdownMenu
        label="Record actions"
        bind:open={menuOpen}
    >
        <MenuItem
            onclick={() => {
                last = "Printed";
            }}>Print</MenuItem
        >
        <MenuItem
            onclick={() => {
                last = "Exported";
            }}>Export</MenuItem
        >
    </DropdownMenu>

    <button
        type="button"
        class="overlay-focus-record"
        oncontextmenu={(event) => {
            event.preventDefault();
            contextOpen = true;
        }}
    >
        Ada Lovelace, blood pressure 3 November (right-click or press the menu key for actions)
    </button>
    <ContextMenu
        label="Record actions"
        bind:open={contextOpen}
    >
        <ContextMenuItem
            onclick={() => {
                last = "Copied";
            }}>Copy</ContextMenuItem
        >
        <ContextMenuItem
            onclick={() => {
                last = "Flagged";
            }}>Flag</ContextMenuItem
        >
    </ContextMenu>

    <Button
        id="overlay-focus-open-dialog"
        onclick={() => (dialogOpen = true)}>Open the dialog</Button
    >
    <Dialog
        label="About this record"
        bind:open={dialogOpen}
    >
        <p>The record was last changed today.</p>
        <Button onclick={() => (dialogOpen = false)}>Close the dialog</Button>
    </Dialog>

    <p>
        <Button id="overlay-focus-elsewhere">Another control</Button>
    </p>
    <p
        role="status"
        class="overlay-focus-status"
    >
        {last}
    </p>
</main>
