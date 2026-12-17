<script lang="ts">
    // AppShell: a composition, not a catalog component (tasks.md P96-T14, from the Roadmaps tracker's "Layouts for
    // administration screens"). SkipLink, the app's Header, a labelled NavigationMenu in a foldable column (desktop) or
    // a Drawer (narrow), main, an optional Sidebar for complementary content, and the app's footer.
    //
    // What the app supplies, and the shell never decides:
    // - desktop and pinned, from the app's own media queries (width for the navigation column, height for sticky bars);
    // - navigationWidth, the width the person saved, in CSS pixels (the shell does not read or write storage);
    // - headerBlockSize and footerBlockSize, the app's measurements of its header and of any pinned StickyFooter. The
    //   shell writes them to --lily-fixed-bar-block-start / -end on the root while it is mounted, so the themes'
    //   scroll-padding keeps a focused control clear of both bars (WCAG 2.2 SC 2.4.11);
    // - every word: the skip link, the landmarks' names, the menu and fold buttons.
    //
    // Focus across the desktop-to-drawer change: the navigation column and the drawer are different elements, so a
    // focused link would be removed with its column and focus would drop to the page. The shell catches that: going
    // narrow, focus moves to the menu button that now opens the navigation; going wide, the drawer closes and focus
    // moves to the same link (by href) in the column, or to the fold button. Focus anywhere else is left alone.
    import { tick, type Snippet } from "svelte";
    import SkipLink from "#lib/components/SkipLink/SkipLink.svelte";
    import NavigationMenu from "#lib/components/NavigationMenu/NavigationMenu.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import Sidebar from "#lib/components/Sidebar/Sidebar.svelte";
    import "#lib/css/admin-layouts.css";

    let {
        class: className = "",
        skipLabel,
        mainId = "main-content",
        navigationLabel,
        menuLabel,
        foldLabel,
        complementaryLabel = undefined,
        desktop,
        pinned = true,
        navigationWidth,
        headerBlockSize = 0,
        footerBlockSize = 0,
        folded = $bindable(false),
        drawerOpen = $bindable(false),
        header,
        navigation,
        complementary = undefined,
        footer = undefined,
        children,
        ...restProps
    }: {
        class?: string;
        /** The skip link's text. */
        skipLabel: string;
        /** The id of <main>, the skip link's target. */
        mainId?: string;
        /** Names the navigation landmark (and the drawer that holds it on a narrow screen). */
        navigationLabel: string;
        /** The narrow screen's button that opens the navigation drawer. */
        menuLabel: string;
        /** The desktop button that folds and unfolds the navigation column (aria-expanded carries the state). */
        foldLabel: string;
        /** Names the complementary Sidebar; required with complementary. */
        complementaryLabel?: string;
        /** The app's desktop media query: a navigation column; otherwise a drawer. */
        desktop: boolean;
        /** The app's tall-screen media query: the header sticks; otherwise every bar is in the flow. */
        pinned?: boolean;
        /** The navigation column's width the app saved for this person, in CSS pixels. */
        navigationWidth: number;
        /** The app's measurement of its header, in CSS pixels (0 when it does not stick). */
        headerBlockSize?: number;
        /** The app's measurement of its pinned footer, in CSS pixels (0 when none is pinned). */
        footerBlockSize?: number;
        /** Whether the desktop navigation column is folded. Bindable; the app may save it. */
        folded?: boolean;
        /** Whether the narrow screen's drawer is open. Bindable. */
        drawerOpen?: boolean;
        /** The app's Header; render menuButton in it, which is the drawer's opener on a narrow screen. */
        header: Snippet<[menuButton: Snippet]>;
        /** The navigation's contents (a list of links), rendered in the column or the drawer. */
        navigation: Snippet;
        /** Complementary content, in a Sidebar beside or below main. */
        complementary?: Snippet;
        /** The app's footer (contentinfo). */
        footer?: Snippet;
        /** The page. */
        children: Snippet;
        [key: string]: unknown;
    } = $props();

    const uid = $props.id();
    const navigationId = `app-shell-navigation-${uid}`;
    const drawerId = `app-shell-drawer-${uid}`;
    let shell: HTMLDivElement | undefined = $state();
    let menuButton: HTMLButtonElement | undefined = $state();
    let foldButton: HTMLButtonElement | undefined = $state();

    const width = $derived(desktop && !folded ? `${navigationWidth}px` : undefined);

    // The bars' sizes on the root, for the themes' scroll-padding; removed when the shell goes.
    $effect(() => {
        const root = document.documentElement.style;
        root.setProperty("--lily-fixed-bar-block-start", `${pinned ? headerBlockSize : 0}px`);
        root.setProperty("--lily-fixed-bar-block-end", `${pinned ? footerBlockSize : 0}px`);
        return () => {
            root.removeProperty("--lily-fixed-bar-block-start");
            root.removeProperty("--lily-fixed-bar-block-end");
        };
    });

    // Keep focus across the desktop-to-drawer change (see the comment at the top). $effect.pre runs before the DOM
    // changes, so the focused element is still the one in the column or the drawer.
    let wasDesktop: boolean | undefined;
    $effect.pre(() => {
        const now = desktop;
        if (wasDesktop === undefined || wasDesktop === now) {
            wasDesktop = now;
            return;
        }
        wasDesktop = now;
        const active = document.activeElement;
        const inNavigation =
            active instanceof HTMLElement &&
            !!active.closest(".app-shell-navigation, .app-shell-drawer, .app-shell-menu-button");
        if (now) drawerOpen = false;
        if (!inNavigation) return;
        const href = active.getAttribute("href");
        void tick().then(async () => {
            await tick();
            if (shell?.contains(document.activeElement) && document.activeElement !== active)
                return;
            if (now) {
                const same = href
                    ? [
                          ...(shell?.querySelectorAll<HTMLElement>(
                              ".app-shell-navigation a[href]",
                          ) ?? []),
                      ].find((link) => link.getAttribute("href") === href)
                    : undefined;
                (same ?? foldButton)?.focus();
            } else {
                menuButton?.focus();
            }
        });
    });

    function chose(event: MouseEvent) {
        if (event.target instanceof Element && event.target.closest("a[href]")) drawerOpen = false;
    }
</script>

{#snippet menu()}
    {#if !desktop}
        <button
            bind:this={menuButton}
            class="button app-shell-menu-button"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? drawerId : undefined}
            onclick={() => (drawerOpen = true)}>{menuLabel}</button
        >
    {/if}
{/snippet}

<div
    bind:this={shell}
    class={["app-shell", className]}
    data-navigation={desktop ? (folded ? "folded" : "open") : undefined}
    data-pinned={pinned || undefined}
    style:--app-shell-navigation-inline-size={width}
    style:--app-shell-header-block-size={pinned ? `${headerBlockSize}px` : undefined}
    {...restProps}
>
    <SkipLink
        href={`#${mainId}`}
        label={skipLabel}
    />
    <div class="app-shell-header">
        {@render header(menu)}
    </div>
    {#if desktop}
        <div class="app-shell-navigation">
            <button
                bind:this={foldButton}
                class="button app-shell-fold-button"
                type="button"
                aria-expanded={!folded}
                aria-controls={folded ? undefined : navigationId}
                onclick={() => (folded = !folded)}>{foldLabel}</button
            >
            {#if !folded}
                <NavigationMenu
                    id={navigationId}
                    label={navigationLabel}
                >
                    {@render navigation()}
                </NavigationMenu>
            {/if}
        </div>
    {/if}
    <main
        id={mainId}
        class="app-shell-main"
        tabindex="-1"
    >
        {@render children()}
    </main>
    {#if complementary && complementaryLabel}
        <Sidebar label={complementaryLabel}>
            {@render complementary()}
        </Sidebar>
    {/if}
    {#if footer}
        <div class="app-shell-footer">
            {@render footer()}
        </div>
    {/if}
</div>

{#if !desktop}
    <Drawer
        id={drawerId}
        class="app-shell-drawer"
        label={navigationLabel}
        side="left"
        closeOnBackdrop
        bind:open={drawerOpen}
        onclick={chose}
    >
        <NavigationMenu label={navigationLabel}>
            {@render navigation()}
        </NavigationMenu>
    </Drawer>
{/if}
