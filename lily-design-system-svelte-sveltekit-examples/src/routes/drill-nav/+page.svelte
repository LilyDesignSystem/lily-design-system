<script lang="ts">
    // Drill navigation in a modal drawer (tasks.md P66): one level shown at a time, a way back, focus moving with the
    // level, and Escape closing the whole drawer. e2e/drill-nav.spec.ts checks it in a real browser.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import DrillNav from "#lib/components/DrillNav/DrillNav.svelte";
    import DrillList from "#lib/components/DrillList/DrillList.svelte";
    import DrillListItem from "#lib/components/DrillListItem/DrillListItem.svelte";
    import DrillButton from "#lib/components/DrillButton/DrillButton.svelte";
    import DrillBackButton from "#lib/components/DrillBackButton/DrillBackButton.svelte";

    let open = $state(false);
    // Kept here, so the drawer reopens at the level it was left on.
    let path: string[] = $state([]);
</script>

<svelte:head>
    <title>Drill navigation — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Drill navigation</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        A drawer with more links than fit one list. A button opens the level below, the back button
        returns, and Escape closes the drawer.
    </p>

    <Button onclick={() => (open = true)}>All services</Button>

    <Drawer
        label="All services"
        bind:open
    >
        <Button onclick={() => (open = false)}>Close</Button>
        <DrillNav
            label="Services"
            bind:path
        >
            <DrillList>
                <DrillListItem><a href="#urgent-care">Urgent care</a></DrillListItem>
                <DrillListItem value="appointments">
                    <DrillButton>Appointments</DrillButton>
                    <DrillList label="Appointments">
                        <DrillListItem>
                            <DrillBackButton label="Back to all services"
                                >All services</DrillBackButton
                            >
                        </DrillListItem>
                        <DrillListItem><a href="#appointments">All appointments</a></DrillListItem>
                        <DrillListItem value="clinics">
                            <DrillButton>Clinics</DrillButton>
                            <DrillList label="Clinics">
                                <DrillListItem>
                                    <DrillBackButton label="Back to appointments"
                                        >Appointments</DrillBackButton
                                    >
                                </DrillListItem>
                                <DrillListItem
                                    ><a href="#physiotherapy">Physiotherapy</a></DrillListItem
                                >
                                <DrillListItem><a href="#dietetics">Dietetics</a></DrillListItem>
                            </DrillList>
                        </DrillListItem>
                    </DrillList>
                </DrillListItem>
                <DrillListItem value="records">
                    <DrillButton>Health records</DrillButton>
                    <DrillList label="Health records">
                        <DrillListItem>
                            <DrillBackButton label="Back to all services"
                                >All services</DrillBackButton
                            >
                        </DrillListItem>
                        <DrillListItem><a href="#medicines">Medicines</a></DrillListItem>
                        <DrillListItem><a href="#results">Test results</a></DrillListItem>
                    </DrillList>
                </DrillListItem>
            </DrillList>
        </DrillNav>
    </Drawer>
</main>
