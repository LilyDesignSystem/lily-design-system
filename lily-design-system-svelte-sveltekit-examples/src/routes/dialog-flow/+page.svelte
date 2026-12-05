<script lang="ts">
    import Dialog from "#lib/components/Dialog/Dialog.svelte";
    import AlertDialog from "#lib/components/AlertDialog/AlertDialog.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import SlideOutDrawer from "#lib/components/SlideOutDrawer/SlideOutDrawer.svelte";
    import Sheet from "#lib/components/Sheet/Sheet.svelte";
    import Popover from "#lib/components/Popover/Popover.svelte";
    import Popup from "#lib/components/Popup/Popup.svelte";
    import HoverCard from "#lib/components/HoverCard/HoverCard.svelte";
    import Tooltip from "#lib/components/Tooltip/Tooltip.svelte";
    import FloatingPanel from "#lib/components/FloatingPanel/FloatingPanel.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Collapsible from "#lib/components/Collapsible/Collapsible.svelte";
    import Details from "#lib/components/Details/Details.svelte";
    import Expander from "#lib/components/Expander/Expander.svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import Footer from "#lib/components/Footer/Footer.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import TimeoutDialog from "#lib/components/TimeoutDialog/TimeoutDialog.svelte";
    import { onMount } from "svelte";

    let showDialog = $state(false);
    let showAlert = $state(false);
    let showDrawer = $state(false);
    let showSlideOut = $state(false);
    let showSheet = $state(false);
    let showPopover = $state(false);
    let showPopup = $state(false);
    let showHoverCard = $state(false);
    let showTooltip = $state(false);
    let showFloating = $state(false);

    // Session timeout (tasks.md P58-T2, spec/lessons/dhcw-design-system). TimeoutDialog only shows a modal while `open`; the
    // clock, the words and the renewal are this page's. The clock is Date.now() read once a second, so a test can control it.
    // The session is shown as extended only when the (simulated) service says so: a refusal keeps the warning with a reason,
    // and once the session has ended a late answer changes nothing. The visible countdown changes every second; the polite
    // live region speaks only at 60, 30 and 10 seconds left, and once for each outcome. All of it is synthetic.
    const locale = "en-GB";
    const SESSION_MS = 120_000;
    const WARN_SECONDS = 60;
    const ANNOUNCE_AT = [60, 30, 10];
    const RESPONSES = {
        accept: { ok: true, delayMs: 2_000 },
        refuse: { ok: false, delayMs: 2_000 },
        late: { ok: true, delayMs: 90_000 },
    } as const;
    // The words, per locale: an app adds its own languages here, or loads them; the component holds none.
    const MESSAGES = {
        "en-GB": {
            title: "You will be signed out soon",
            warning: "You will be signed out in",
            stay: "Stay signed in",
            signOut: "Sign out",
            renewing: "Asking to extend your session…",
            refused:
                "Your session could not be extended. Copy your notes somewhere safe before the time runs out.",
            endedTitle: "You have been signed out",
            ended: (at: string) => `Your session ended at ${at}. Nothing was sent.`,
            startAgain: "Start a new session",
            extended: (until: string) => `Your session was extended until ${until}`,
            timeLeft: (seconds: number) => {
                const plural = new Intl.PluralRules(locale);
                if (seconds >= 60) {
                    const m = Math.round(seconds / 60);
                    return `You will be signed out in ${m} ${plural.select(m) === "one" ? "minute" : "minutes"}`;
                }
                return `You will be signed out in ${seconds} ${plural.select(seconds) === "one" ? "second" : "seconds"}`;
            },
        },
    } as const;
    const t = MESSAGES[locale];
    const clockTime = (ms: number) =>
        new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(ms);

    let response: keyof typeof RESPONSES = $state("accept");
    let notes = $state("");
    let now = $state(0);
    let sessionEnds = $state(0);
    let sessionReady = $state(false);
    let renewing = $state(false);
    let refused = $state(false);
    let ended: number | null = $state(null);
    let announcement = $state("");
    let pageStatus = $state("");
    let announced = new Set<number>();
    let request = 0;

    const remaining = $derived(Math.max(0, Math.ceil((sessionEnds - now) / 1000)));
    const countdown = $derived(
        `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`,
    );
    const warningOpen = $derived(sessionReady && (ended !== null || remaining <= WARN_SECONDS));

    function startSession() {
        now = Date.now();
        sessionEnds = now + SESSION_MS;
        renewing = false;
        refused = false;
        ended = null;
        announcement = "";
        announced = new Set();
        request++;
    }

    function tick() {
        now = Date.now();
        if (ended !== null) return;
        if (remaining === 0) {
            ended = sessionEnds;
            renewing = false;
            request++; // an answer still on its way belongs to a session that has ended
            announcement = t.endedTitle;
            return;
        }
        const due = ANNOUNCE_AT.find((s) => remaining <= s && !announced.has(s));
        if (due !== undefined && remaining <= WARN_SECONDS) {
            for (const s of ANNOUNCE_AT) if (s >= due) announced.add(s);
            announcement = t.timeLeft(due);
        }
    }

    function staySignedIn() {
        renewing = true;
        refused = false;
        announcement = t.renewing;
        const asked = ++request;
        const { ok, delayMs } = RESPONSES[response];
        setTimeout(() => {
            if (asked !== request || ended !== null) return; // too late: the session ended first
            // The deadline decides, not the tick: a late or throttled tab can run this answer before the tick that says so.
            if (Date.now() >= sessionEnds) return tick();
            renewing = false;
            if (!ok) {
                refused = true;
                announcement = t.refused;
                return;
            }
            now = Date.now();
            sessionEnds = now + SESSION_MS;
            announced = new Set();
            announcement = "";
            pageStatus = t.extended(clockTime(sessionEnds));
        }, delayMs);
    }

    function signOut() {
        ended = Date.now();
        renewing = false;
        request++;
        announcement = t.endedTitle;
    }

    onMount(() => {
        startSession();
        sessionReady = true;
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    });
</script>

<!-- WCAG 1.4.13 (tasks.md P65-T19) -->
<svelte:window
    onkeydown={(event) => {
        if (event.key === "Escape") showTooltip = false;
    }}
/>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Dialog Flow</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <h2>Dialogs</h2>
    <div
        style="display: flex; gap: var(--nhs-space-3); flex-wrap: wrap; margin-bottom: var(--nhs-space-4);"
    >
        <Button onclick={() => (showDialog = true)}>Open Dialog</Button>
        <Button onclick={() => (showAlert = true)}>Open Alert Dialog</Button>
    </div>

    <Dialog
        label="Example dialog"
        bind:open={showDialog}
    >
        <h2>Dialog Title</h2>
        <p>This is a modal dialog. Press Escape or click Close to dismiss.</p>
        <Button onclick={() => (showDialog = false)}>Close</Button>
    </Dialog>

    <AlertDialog
        title="Confirm deletion"
        bind:open={showAlert}
    >
        <h2>Are you sure?</h2>
        <p>This action cannot be undone. All data will be permanently deleted.</p>
        <div style="display: flex; gap: var(--nhs-space-3);">
            <Button onclick={() => (showAlert = false)}>Cancel</Button>
            <Button onclick={() => (showAlert = false)}>Delete</Button>
        </div>
    </AlertDialog>

    <h2>Drawers & Sheets</h2>
    <div
        style="display: flex; gap: var(--nhs-space-3); flex-wrap: wrap; margin-bottom: var(--nhs-space-4);"
    >
        <Button onclick={() => (showDrawer = true)}>Open Drawer</Button>
        <Button onclick={() => (showSlideOut = true)}>Open Slide-Out Drawer</Button>
        <Button onclick={() => (showSheet = true)}>Open Sheet</Button>
    </div>

    <Drawer
        label="Settings drawer"
        bind:open={showDrawer}
        side="right"
    >
        <h2>Settings</h2>
        <p>Configure your preferences here.</p>
        <Button onclick={() => (showDrawer = false)}>Close</Button>
    </Drawer>

    <SlideOutDrawer
        label="Details drawer"
        bind:open={showSlideOut}
    >
        <h2>Record Details</h2>
        <p>Additional information about the selected record.</p>
        <Button onclick={() => (showSlideOut = false)}>Close</Button>
    </SlideOutDrawer>

    <Sheet
        label="Actions sheet"
        bind:open={showSheet}
        side="right"
    >
        <h2>Quick Actions</h2>
        <ul>
            <li>Edit record</li>
            <li>Share record</li>
            <li>Export as PDF</li>
            <li>Delete record</li>
        </ul>
        <Button onclick={() => (showSheet = false)}>Close</Button>
    </Sheet>

    <h2>Popovers & Tooltips</h2>
    <div
        style="display: flex; gap: var(--nhs-space-3); flex-wrap: wrap; margin-bottom: var(--nhs-space-4); align-items: flex-start;"
    >
        <div style="position: relative;">
            <Button onclick={() => (showPopover = !showPopover)}>Toggle Popover</Button>
            <Popover
                label="Info popover"
                bind:open={showPopover}
            >
                <p style="margin: 0;">This is a popover with additional context.</p>
            </Popover>
        </div>

        <div style="position: relative;">
            <Button onclick={() => (showHoverCard = !showHoverCard)}>Toggle Hover Card</Button>
            <HoverCard
                label="User info"
                bind:open={showHoverCard}
            >
                <p style="margin: 0;"><strong>Dr. Jane Smith</strong></p>
                <p style="margin: 0;">Senior Consultant, Cardiology</p>
            </HoverCard>
        </div>

        <!-- Shown on hover and focus alike; Escape dismisses it (svelte:window below). -->
        <div
            style="position: relative; display: inline-block; anchor-name: --save-progress;"
            role="group"
            onmouseenter={() => (showTooltip = true)}
            onmouseleave={() => (showTooltip = false)}
            onfocusin={() => (showTooltip = true)}
            onfocusout={() => (showTooltip = false)}
        >
            <Button aria-describedby="save-tip">Hover for Tooltip</Button>
            <Tooltip
                id="save-tip"
                label="This button saves your progress"
                style="position-anchor: --save-progress;"
                bind:visible={showTooltip}
            />
        </div>
    </div>

    <h2>Popups & Floating Panels</h2>
    <div
        style="display: flex; gap: var(--nhs-space-3); flex-wrap: wrap; margin-bottom: var(--nhs-space-4);"
    >
        <Button onclick={() => (showPopup = !showPopup)}>Toggle Popup</Button>
        <Button onclick={() => (showFloating = !showFloating)}>Toggle Floating Panel</Button>
    </div>

    <Popup
        label="Notification popup"
        bind:open={showPopup}
    >
        <h3>Notification</h3>
        <p>Your changes have been saved successfully.</p>
        <Button onclick={() => (showPopup = false)}>Dismiss</Button>
    </Popup>

    <FloatingPanel
        label="Quick notes"
        open={showFloating}
    >
        <h3>Quick Notes</h3>
        <p>This floating panel stays visible as you scroll.</p>
        <Button onclick={() => (showFloating = false)}>Close</Button>
    </FloatingPanel>

    <h2>Collapsible Content</h2>

    <Collapsible summary="What is the NHS?">
        <p>
            The National Health Service (NHS) is the publicly funded healthcare system in the United
            Kingdom.
        </p>
    </Collapsible>

    <Details summary="View technical details">
        <p>Version: 2.1.0</p>
        <p>Last updated: 3 March 2026</p>
        <p>API endpoint: /api/v2/records</p>
    </Details>

    <Expander label="Show advanced options">
        <p>Advanced configuration options would appear here.</p>
    </Expander>

    <h2 id="session-timeout-heading">Session timeout</h2>
    <section
        class="session-timeout-example"
        aria-labelledby="session-timeout-heading"
        data-session-ready={sessionReady ? "" : undefined}
    >
        <p>
            An invented session of two minutes. The warning opens with one minute left. Choose what
            the simulated service answers when you ask to stay signed in.
        </p>
        <p>
            <label for="session-response">The service will</label>
            <select
                id="session-response"
                class="select"
                bind:value={response}
            >
                <option value="accept">accept after 2 seconds</option>
                <option value="refuse">refuse after 2 seconds</option>
                <option value="late">accept after 90 seconds, too late</option>
            </select>
        </p>
        <p>
            <label for="session-notes">Notes</label>
            <textarea
                id="session-notes"
                class="textarea"
                rows="3"
                bind:value={notes}></textarea>
        </p>
        <p
            class="session-timeout-status"
            role="status"
        >
            {pageStatus}
        </p>
    </section>

    <TimeoutDialog
        open={warningOpen}
        aria-labelledby="session-timeout-title"
        aria-describedby="session-timeout-message"
        oncancel={(event: Event) => event.preventDefault()}
    >
        {#if ended === null}
            <h2 id="session-timeout-title">{t.title}</h2>
            <p id="session-timeout-message">
                {t.warning} <span class="session-timeout-countdown">{countdown}</span>.
                {#if refused}<strong class="session-timeout-refused">{t.refused}</strong>{/if}
            </p>
            <button
                type="button"
                class="button"
                disabled={renewing}
                onclick={staySignedIn}>{renewing ? t.renewing : t.stay}</button
            >
            <button
                type="button"
                class="button"
                onclick={signOut}>{t.signOut}</button
            >
        {:else}
            <h2 id="session-timeout-title">{t.endedTitle}</h2>
            <p id="session-timeout-message">{t.ended(clockTime(ended))}</p>
            <button
                type="button"
                class="button"
                onclick={startSession}>{t.startAgain}</button
            >
        {/if}
        <p
            class="session-timeout-announcement"
            role="status"
        >
            {announcement}
        </p>
    </TimeoutDialog>
</main>

<Footer label="Site footer">
    <div class="page-wrapper">
        <p>Lily Design System — Dialog Flow Example</p>
    </div>
</Footer>
