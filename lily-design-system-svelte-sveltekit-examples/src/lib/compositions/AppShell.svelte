<script lang="ts">
    // AppShell: a composition, not a catalog component (tasks.md P96-T14, from the Roadmaps tracker's "Layouts for
    // administration screens"). Always uses sidebar mode: SkipLink, a single top Header (either a custom `header`
    // snippet or the built-in bar with leftmost hamburger button, `brand`, and `end` slots for pickers), a labelled
    // NavigationMenu in a foldable sidebar column (when `desktop` is true) or a left modal Drawer (when `desktop` is
    // false), main, an optional complementary Sidebar, and an optional footer.
    //
    // What the app supplies, and the shell never decides:
    // - desktop and pinned, from the app's own media queries (width for the sidebar column, height for sticky bars);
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
    import Header from "#lib/components/Header/Header.svelte";
    import NavigationMenu from "#lib/components/NavigationMenu/NavigationMenu.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import Sidebar from "#lib/components/Sidebar/Sidebar.svelte";
    import "#lib/css/admin-layouts.css";

    let {
        class: className = "",
        skipLabel,
        mainId = "main-content",
        headerLabel = undefined,
        navigationLabel,
        menuLabel,
        foldLabel = undefined,
        complementaryLabel = undefined,
        desktop = false,
        pinned = true,
        navigationWidth = 256,
        headerBlockSize = 0,
        footerBlockSize = 0,
        folded = $bindable(false),
        drawerOpen = $bindable(false),
        header = undefined,
        brand = undefined,
        end = undefined,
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
        /** Optional accessible name for the built-in <header> landmark (used when `header` snippet is omitted). */
        headerLabel?: string;
        /** Names the navigation landmark (and the left drawer that holds it when not in desktop sidebar column). */
        navigationLabel: string;
        /** Accessible name for the leftmost menu button that opens the left sidebar drawer. */
        menuLabel: string;
        /** The desktop button that folds and unfolds the sidebar navigation column (defaults to `menuLabel`). */
        foldLabel?: string;
        /** Names the complementary Sidebar; required with complementary. */
        complementaryLabel?: string;
        /** Whether to show the persistent foldable sidebar column (`true`) or the left sidebar drawer (`false`). */
        desktop?: boolean;
        /** The app's tall-screen media query: the header sticks; otherwise every bar is in the flow. */
        pinned?: boolean;
        /** The sidebar navigation column's width in CSS pixels (default 256). */
        navigationWidth?: number;
        /** The app's measurement of its header, in CSS pixels (0 when it does not stick). */
        headerBlockSize?: number;
        /** The app's measurement of its pinned footer, in CSS pixels (0 when none is pinned). */
        footerBlockSize?: number;
        /** Whether the desktop sidebar navigation column is folded. Bindable; the app may save it. */
        folded?: boolean;
        /** Whether the left sidebar drawer is open. Bindable. */
        drawerOpen?: boolean;
        /** Custom Header snippet receiving `menuButton`; omit to use the built-in top bar with `brand` and `end`. */
        header?: Snippet<[menuButton: Snippet]>;
        /** Brand / home link rendered next to the leftmost menu button in the built-in top bar. */
        brand?: Snippet;
        /** End-of-bar controls in the built-in top bar (e.g. PickerBar, ThemePicker, TextSizePicker). */
        end?: Snippet;
        /** The navigation's contents (a list of links), rendered in the sidebar column or the left drawer. */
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

    const effectiveFoldLabel = $derived(foldLabel ?? menuLabel);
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
            data-variant={header ? undefined : "secondary"}
            aria-label={header ? undefined : menuLabel}
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? drawerId : undefined}
            onclick={() => (drawerOpen = true)}
        >
            {#if header}
                {menuLabel}
            {:else}
                <svg
                    class="app-shell-menu-icon"
                    viewBox="0 0 16 16"
                    width="1.05rem"
                    height="1.05rem"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />
                </svg>
            {/if}
        </button>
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
        {#if header}
            {@render header(menu)}
        {:else}
            <Header label={headerLabel}>
                <div class="app-shell-header-bar">
                    {@render menu()}
                    {#if brand}
                        <div class="app-shell-brand">
                            {@render brand()}
                        </div>
                    {/if}
                    {#if end}
                        <div class="app-shell-end">
                            {@render end()}
                        </div>
                    {/if}
                </div>
            </Header>
        {/if}
    </div>
    {#if desktop}
        <div class="app-shell-navigation">
            <button
                bind:this={foldButton}
                class="button app-shell-fold-button"
                type="button"
                aria-expanded={!folded}
                aria-controls={folded ? undefined : navigationId}
                onclick={() => (folded = !folded)}>{effectiveFoldLabel}</button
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
