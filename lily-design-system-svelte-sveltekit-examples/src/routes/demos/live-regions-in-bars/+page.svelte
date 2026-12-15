<script lang="ts">
    // Live regions inside bars and menus (tasks.md P75-T5). Each component that renders its own live region or status
    // role sits directly in a tool-bar, inside a menu-item and inside a tab-bar-button. e2e/live-regions-in-bars.spec.ts
    // runs axe's aria-required-children on each. A direct child of a menu or tab-bar is not shown here: a menu may own
    // only menu items and a tablist only tabs, whatever the child is, so a status goes inside an item or beside the menu.
    import Header from "#lib/components/Header/Header.svelte";
    import ToolBar from "#lib/components/ToolBar/ToolBar.svelte";
    import Menu from "#lib/components/Menu/Menu.svelte";
    import MenuItem from "#lib/components/MenuItem/MenuItem.svelte";
    import TabBar from "#lib/components/TabBar/TabBar.svelte";
    import TabBarButton from "#lib/components/TabBarButton/TabBarButton.svelte";
    import Badge from "#lib/components/Badge/Badge.svelte";
    import StatusLight from "#lib/components/StatusLight/StatusLight.svelte";
    import Loading from "#lib/components/Loading/Loading.svelte";
    import ProgressSpinner from "#lib/components/ProgressSpinner/ProgressSpinner.svelte";
    import Timer from "#lib/components/Timer/Timer.svelte";
    import TimerButton from "#lib/components/TimerButton/TimerButton.svelte";
</script>

<svelte:head>
    <title>Live regions in bars and menus — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Live regions in bars and menus</h1>
    </div>
</Header>

<main class="page-wrapper">
    <h2>In a tool bar</h2>
    <ToolBar
        label="Message tools"
        data-testid="in-tool-bar"
    >
        <button type="button">Reply</button>
        <Badge
            live
            label="3 new messages">3</Badge
        >
        <StatusLight
            variant="positive"
            label="Online"
        />
        <Loading label="Loading messages">Loading</Loading>
        <ProgressSpinner label="Sending" />
        <Timer label="Time left">1:00</Timer>
        <TimerButton
            label="Resend code"
            duration={30}>Resend code</TimerButton
        >
    </ToolBar>

    <h2>In a menu item</h2>
    <Menu
        label="Mailboxes"
        data-testid="in-menu-item"
    >
        <MenuItem
            >Inbox <Badge
                live
                label="3 new messages">3</Badge
            ></MenuItem
        >
        <MenuItem
            >Team <StatusLight
                variant="positive"
                label="Online"
            /></MenuItem
        >
        <MenuItem>Archive <Loading label="Loading the archive">Loading</Loading></MenuItem>
        <MenuItem>Outbox <ProgressSpinner label="Sending" /></MenuItem>
        <MenuItem>Drafts <Timer label="Saved">0:05</Timer></MenuItem>
    </Menu>

    <h2>In a tab</h2>
    <TabBar
        label="Views"
        data-testid="in-tab"
    >
        <TabBarButton
            controls="live-regions-panel-1"
            selected
            >Inbox <Badge
                live
                label="3 new messages">3</Badge
            ></TabBarButton
        >
        <TabBarButton controls="live-regions-panel-2"
            >Team <StatusLight
                variant="positive"
                label="Online"
            /></TabBarButton
        >
        <TabBarButton controls="live-regions-panel-3"
            >Archive <Loading label="Loading the archive">Loading</Loading></TabBarButton
        >
    </TabBar>
    <div
        id="live-regions-panel-1"
        role="tabpanel"
        aria-label="Inbox"
    >
        The inbox.
    </div>
    <div
        id="live-regions-panel-2"
        role="tabpanel"
        aria-label="Team"
        hidden
    >
        The team.
    </div>
    <div
        id="live-regions-panel-3"
        role="tabpanel"
        aria-label="Archive"
        hidden
    >
        The archive.
    </div>
</main>
