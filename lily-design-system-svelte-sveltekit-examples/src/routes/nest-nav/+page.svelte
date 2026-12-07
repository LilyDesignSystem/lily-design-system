<script lang="ts">
    // Nest navigation in a modal drawer (tasks.md P66): one level shown at a time, a way back, focus moving with the
    // level, and Escape closing the whole drawer. e2e/nest-nav.spec.ts checks it in a real browser.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import NestNav from "#lib/components/NestNav/NestNav.svelte";
    import NestList from "#lib/components/NestList/NestList.svelte";
    import NestListItem from "#lib/components/NestListItem/NestListItem.svelte";
    import NestButton from "#lib/components/NestButton/NestButton.svelte";
    import NestBackButton from "#lib/components/NestBackButton/NestBackButton.svelte";

    let open = $state(false);
    // Kept here, so the drawer reopens at the level it was left on.
    let path: string[] = $state([]);
</script>

<svelte:head>
    <title>Nest navigation — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Nest navigation</h1>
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
        <NestNav
            label="Services"
            bind:path
        >
            <NestList>
                <NestListItem><a href="#urgent-care">Urgent care</a></NestListItem>
                <NestListItem value="appointments">
                    <NestButton>Appointments</NestButton>
                    <NestList label="Appointments">
                        <NestListItem>
                            <NestBackButton label="Back to all services"
                                >All services</NestBackButton
                            >
                        </NestListItem>
                        <NestListItem><a href="#appointments">All appointments</a></NestListItem>
                        <NestListItem value="clinics">
                            <NestButton>Clinics</NestButton>
                            <NestList label="Clinics">
                                <NestListItem>
                                    <NestBackButton label="Back to appointments"
                                        >Appointments</NestBackButton
                                    >
                                </NestListItem>
                                <NestListItem
                                    ><a href="#physiotherapy">Physiotherapy</a></NestListItem
                                >
                                <NestListItem><a href="#dietetics">Dietetics</a></NestListItem>
                            </NestList>
                        </NestListItem>
                    </NestList>
                </NestListItem>
                <NestListItem value="records">
                    <NestButton>Health records</NestButton>
                    <NestList label="Health records">
                        <NestListItem>
                            <NestBackButton label="Back to all services"
                                >All services</NestBackButton
                            >
                        </NestListItem>
                        <NestListItem><a href="#medicines">Medicines</a></NestListItem>
                        <NestListItem><a href="#results">Test results</a></NestListItem>
                    </NestList>
                </NestListItem>
            </NestList>
        </NestNav>
    </Drawer>
</main>
