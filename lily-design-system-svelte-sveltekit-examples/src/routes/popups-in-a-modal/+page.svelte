<script lang="ts">
    // Popups opened inside a modal (tasks.md P76-T4). A Dialog and a Drawer each hold a select, a combobox, a dropdown
    // menu, a popover and a tooltip. Each popup opens and closes inside the modal: Escape closes the popup first and
    // leaves the modal open with focus inside it; a second Escape closes the modal and focus returns to its opener.
    // e2e/popups-in-a-modal.spec.ts checks it by keyboard and pointer. The date-time picker helper is not a dependency
    // of this app, so it is not here; see tasks.md.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Dialog from "#lib/components/Dialog/Dialog.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import Select from "#lib/components/Select/Select.svelte";
    import Combobox from "#lib/components/Combobox/Combobox.svelte";
    import DropdownMenu from "#lib/components/DropdownMenu/DropdownMenu.svelte";
    import MenuItem from "#lib/components/MenuItem/MenuItem.svelte";
    import Popover from "#lib/components/Popover/Popover.svelte";
    import Tooltip from "#lib/components/Tooltip/Tooltip.svelte";

    const clinics = ["Riverside Health Centre", "Hillview Surgery", "Harbour Clinic"];
    const places = ["dialog", "drawer"] as const;
    type Place = (typeof places)[number];
    const open = $state<Record<Place, boolean>>({ dialog: false, drawer: false });
    const time = $state<Record<Place, string>>({ dialog: "09:00", drawer: "09:00" });
    const clinic = $state<Record<Place, string>>({ dialog: "", drawer: "" });
    const clinicOpen = $state<Record<Place, boolean>>({ dialog: false, drawer: false });
    const menuOpen = $state<Record<Place, boolean>>({ dialog: false, drawer: false });
    const helpOpen = $state<Record<Place, boolean>>({ dialog: false, drawer: false });
    const tipShown = $state<Record<Place, boolean>>({ dialog: false, drawer: false });
    let chosen = $state("");

    const matches = (place: Place) =>
        clinics.filter((c) => c.toLowerCase().includes(clinic[place].toLowerCase()));
</script>

<svelte:head>
    <title>Popups inside a modal — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Popups inside a modal</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Change an appointment in a dialog or a drawer. Each list, menu and note opens inside it;
        Escape closes the list or menu first, and a second Escape closes the dialog or drawer.
    </p>
    <Button onclick={() => (open.dialog = true)}>Change in a dialog</Button>
    <Button onclick={() => (open.drawer = true)}>Change in a drawer</Button>
    <p
        role="status"
        class="popups-in-a-modal-status"
    >
        {chosen}
    </p>
</main>

{#snippet body(place: Place)}
    <h2>Change your appointment</h2>
    <Select
        label="Time"
        bind:value={time[place]}
    >
        <option value="09:00">9:00</option>
        <option value="10:30">10:30</option>
        <option value="14:00">14:00</option>
    </Select>
    <Combobox
        label="Clinic"
        bind:value={clinic[place]}
        bind:open={clinicOpen[place]}
        onSelect={(value) => (chosen = `Clinic: ${value}`)}
    >
        {#each matches(place) as name (name)}
            <div
                role="option"
                aria-selected="false"
            >
                {name}
            </div>
        {/each}
    </Combobox>
    <DropdownMenu
        label="More actions"
        bind:open={menuOpen[place]}
    >
        <MenuItem onclick={() => (chosen = "Added to calendar")}>Add to calendar</MenuItem>
        <MenuItem onclick={() => (chosen = "Directions shown")}>Show directions</MenuItem>
    </DropdownMenu>
    <Button
        aria-expanded={helpOpen[place]}
        onclick={() => (helpOpen[place] = !helpOpen[place])}>Help with times</Button
    >
    <Popover
        label="Help with times"
        bind:open={helpOpen[place]}
    >
        <p>Morning times are kept for blood tests.</p>
    </Popover>
    <span
        role="group"
        aria-label="Save"
        onfocusin={() => (tipShown[place] = true)}
        onfocusout={() => (tipShown[place] = false)}
        onmouseenter={() => (tipShown[place] = true)}
        onmouseleave={() => (tipShown[place] = false)}
    >
        <Button aria-describedby={`${place}-save-tip`}>Save</Button>
        <Tooltip
            id={`${place}-save-tip`}
            label="Saves the new time and clinic"
            bind:visible={tipShown[place]}
        />
    </span>
    <Button onclick={() => (open[place] = false)}>Close</Button>
{/snippet}

<Dialog
    label="Change your appointment"
    bind:open={open.dialog}
>
    {@render body("dialog")}
</Dialog>
<Drawer
    label="Change your appointment"
    bind:open={open.drawer}
    side="right"
>
    {@render body("drawer")}
</Drawer>
