<script
    lang="ts"
    module
>
    import type { Snippet } from "svelte";
    import { IconButton, Listbox } from "@lilydesignsystem/svelte-headless";

    /**
     * Default button icon: a bundled SVG (two pause bars), not a Unicode
     * character. Reversed 2026-09-16 from the font-dependent-glyph
     * convention (was U+23F8 PAUSE SIGN + U+FE0E, exported as
     * `PAUSE_SIGN` — removed, not renamed). "Stop the moving parts" still
     * reads directly from two bars; a bundled outline SVG matches the
     * other four picker icons as one consistent visual family regardless
     * of the consumer's fonts, where the old glyph depended on the
     * platform's media-transport symbols defaulting to text presentation.
     */

    /** Arguments passed to a custom `children` snippet (the button glyph). */
    export type ChildArgs = {
        /** Currently selected motion slug. */
        value: string;
        /** Is the listbox open? */
        open: boolean;
        /** Resolve a slug to its display label. */
        labelFor: (motion: string) => string;
    };

    /** Public props for MotionPicker. See `spec/index.md` §4 for the contract. */
    export type Props = {
        /** Accessible name for the button and the listbox. */
        label: string;
        /** Available motion slugs, e.g. ["no-preference","reduce"]. */
        motions: string[];
        /** Currently selected motion slug. Two-way bindable. */
        value?: string;
        /** Initial motion when nothing else is supplied. */
        defaultValue?: string;
        /** If set, persist the selection to localStorage under this key. */
        storageKey?: string;
        /** `name` of the hidden input that carries the value in a form. */
        name?: string;
        /** Element that receives `data-motion`. Defaults to document.documentElement. */
        target?: HTMLElement | null;
        /** Optional pretty labels per slug. */
        motionLabels?: Record<string, string>;
        /** Replaces the default pause-bars icon inside the button. */
        children?: Snippet<[ChildArgs]>;
        /** Called after the control applies a new motion preference. */
        onChange?: (motion: string) => void;
        /** Is the popup open? Bindable. */
        open?: boolean;
        /** Fires whenever the open state changes, by the user or from outside. */
        onOpenChange?: (open: boolean) => void;
        /** Disables the button; an open popup closes. */
        disabled?: boolean;
        /** Extra CSS class on the root. */
        class?: string;
        /** Spread props onto the root element. */
        [key: string]: unknown;
    };

    /**
     * Resolve a motion slug to its display label: each hyphen-separated
     * word title-cased, so "no-preference" renders as "No Preference".
     * Mirrors `sizeName` in text-size-picker and `themeName` in
     * theme-picker.
     */
    export function motionName(motion: string): string {
        return motion
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    }

    /**
     * True when the platform reports a preference for reduced motion.
     * SSR-safe: `window`/`matchMedia` are absent on the server, so this
     * resolves to `false` there and the client re-derives it on mount.
     */
    export function prefersReducedMotion(): boolean {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
            return false;
        }
        try {
            return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        } catch {
            return false;
        }
    }

    let uid = 0;
    /** @deprecated Not SSR-safe: the counter runs on across server requests while the browser starts again, so ids from it do
     *  not hydrate. The component no longer uses it (P86-T1, `$props.id()`); kept so existing imports still work. */
    export function nextMotionPickerId(): string {
        uid += 1;
        return `motion-picker-${uid}`;
    }
</script>

<script lang="ts">
    import { untrack } from "svelte";
    let {
        class: className = "",
        label,
        motions,
        value = $bindable(""),
        defaultValue,
        storageKey,
        name = "motion",
        target,
        motionLabels = {},
        children,
        onChange,
        open = $bindable(false),
        onOpenChange,
        disabled = false,
        ...restProps
    }: Props = $props();

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const baseId = `motion-picker-${instanceId}`;
    const listId = `${baseId}-list`;
    const tooltipId = `${baseId}-tooltip`;
    const optionId = (i: number) => `${baseId}-option-${i}`;

    // Every change reaches `onOpenChange` once, whether the user or the parent made it;
    // a disabled picker cannot stay open. `lastOpen` starts at the initial value, so mounting
    // open is not a change.
    let lastOpen = untrack(() => open);
    $effect(() => {
        if (disabled && open) open = false;
        if (open !== lastOpen) {
            lastOpen = open;
            onOpenChange?.(open);
        }
    });

    // Tooltip: shown while the pointer is over the button or the tooltip
    // itself (hoverable, WCAG 1.4.13) or while the button has keyboard
    // focus; Escape dismisses it without moving focus; never shown while
    // the popup is open, since the popup then explains the control.
    let hoverButton = $state(false);
    let hoverTooltip = $state(false);
    let focusButton = $state(false);
    let dismissed = $state(false);
    const tooltipVisible = $derived(
        !open && !dismissed && (hoverButton || hoverTooltip || focusButton),
    );

    function onButtonFocus(): void {
        // Keyboard focus only: a mouse click also focuses the button in
        // Chromium, and the tooltip should not stick after a click.
        try {
            focusButton = buttonEl?.matches(":focus-visible") ?? false;
        } catch {
            focusButton = true; // engine without :focus-visible — err towards showing
        }
    }
    let activeIndex = $state(-1);
    let buttonEl: HTMLButtonElement | undefined = $state();
    let listEl: HTMLElement | undefined = $state();
    let rootEl: HTMLDivElement | undefined = $state();

    function labelFor(motion: string): string {
        if (motion in motionLabels) return motionLabels[motion];
        return motionName(motion);
    }

    // The motion the DOM currently carries. Applying is idempotent: the
    // effect below can run for reasons other than a motion change, and
    // re-applying would re-fire `onChange`. A consumer whose onChange
    // writes reactive state then re-enters this effect, and Svelte stops
    // updating the component altogether (effect_update_depth_exceeded) —
    // the listbox freezes mid-open with a stale aria-expanded. Guarding
    // here also matches the spec: other prop changes are not retroactive.
    // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written, so a
    // first visit stores nothing until the person chooses.
    let keptValue = "";

    function keepChoice(choice: string): void {
        if (choice === keptValue) return;
        keptValue = choice;
        if (storageKey) {
            try {
                localStorage.setItem(storageKey, choice);
            } catch {
                // ignore quota / privacy errors
            }
        }
    }

    let appliedValue = "";

    function applyMotion(slug: string): void {
        if (typeof document === "undefined" || !slug) return;
        if (slug === appliedValue) return;
        appliedValue = slug;
        (target ?? document.documentElement).setAttribute("data-motion", slug);
        keepChoice(slug);
        onChange?.(slug);
    }

    function setMotion(slug: string): void {
        value = slug;
    }

    // ---------------------------------------------------------------
    // Open / close. Arrow/Home/End/PageUp/PageDown/typeahead/Escape/Tab
    // keyboard handling inside the open list is owned by Listbox's
    // "active-descendant" mode (see @lilydesignsystem/svelte-headless);
    // this component only decides what open/close/choose/scroll mean.
    // ---------------------------------------------------------------

    function scrollActiveIntoView(): void {
        if (activeIndex < 0 || !listEl) return;
        const el = document.getElementById(optionId(activeIndex));
        el?.scrollIntoView?.({ block: "nearest" });
    }

    // Keep the highlighted option in view for every reason activeIndex
    // can change: opening, arrows, typeahead, Home/End, PageUp/PageDown.
    $effect(() => {
        activeIndex;
        scrollActiveIntoView();
    });

    function openList(startIndex?: number): void {
        const selected = motions.indexOf(value);
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        activeIndex = motions.length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0));
        open = true;
        // Focus moves to the listbox; the active option is conveyed via
        // aria-activedescendant, per the APG listbox pattern. preventScroll
        // stops the browser's default scroll-into-view: the listbox is
        // positioned by CSS (see AGENTS/theme.md), and without a consumer
        // override for a right-edge header the box can render partly
        // off-screen, and focusing it then auto-scrolled the whole page --
        // which reads as the page jumping sideways the instant the picker
        // opens.
        queueMicrotask(() => {
            listEl?.focus({ preventScroll: true });
        });
    }

    function closeList(refocus = true): void {
        if (!open) return;
        open = false;
        activeIndex = -1;
        if (refocus) queueMicrotask(() => buttonEl?.focus({ preventScroll: true }));
    }

    function choose(index: number): void {
        const slug = motions[index];
        if (slug) setMotion(slug);
        closeList();
    }

    function handleTabOut(): void {
        // Tab moves on — but focus goes to the button FIRST, without
        // cancelling the key (Listbox's onTabOut never preventDefaults
        // Tab). Hiding the focused list drops focus to <body>, and the
        // browser then computes the default Tab move from the top of the
        // document, so tabbing out of an open picker teleported the user
        // to the page's first tab stop. From the button, the default Tab
        // lands exactly where leaving the picker should.
        buttonEl?.focus?.({ preventScroll: true });
        closeList(false);
    }

    // WCAG 1.4.13 "dismissable": a tooltip shown by pointer hover alone has
    // no focus on the button, so Escape must work wherever focus is. The
    // document listener exists only while the tooltip is visible and is
    // removed on hide/destroy ($effect cleanup). $effect never runs during
    // SSR. It neither prevents default, stops propagation, nor moves focus.
    $effect(() => {
        if (!tooltipVisible) return;
        const onDocumentKeydown = (event: KeyboardEvent): void => {
            if (event.key === "Escape") dismissed = true;
        };
        document.addEventListener("keydown", onDocumentKeydown);
        return () => document.removeEventListener("keydown", onDocumentKeydown);
    });

    function onButtonKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && tooltipVisible) dismissed = true;
        switch (event.key) {
            case "ArrowDown":
            case "Enter":
            case " ":
                event.preventDefault();
                openList();
                break;
            case "ArrowUp":
                event.preventDefault();
                openList(motions.length - 1);
                break;
        }
    }

    function onRootFocusOut(event: FocusEvent): void {
        const next = event.relatedTarget as Node | null;
        if (next && rootEl?.contains(next)) return;
        closeList(false);
    }

    // ---------------------------------------------------------------
    // Initial value resolution + apply
    // ---------------------------------------------------------------

    let initialised = false;

    $effect(() => {
        const current = value;

        if (!initialised) {
            initialised = true;
            let initial = current;
            if (!initial && storageKey) {
                try {
                    const stored = localStorage.getItem(storageKey) ?? "";
                    if (motions.includes(stored)) initial = stored;
                } catch {
                    // ignore privacy errors
                }
            }
            if (!initial) {
                // Unlike text-size-picker's "medium" default, motion has a
                // real external signal to defer to: the platform's own
                // (prefers-reduced-motion: reduce) media query. A consumer
                // who ships ["no-preference","reduce"] gets an app that
                // already respects the OS setting before anyone touches
                // the control.
                const osPreferred = prefersReducedMotion() ? "reduce" : "no-preference";
                initial =
                    defaultValue ??
                    (motions.includes(osPreferred) ? osPreferred : undefined) ??
                    motions[0] ??
                    "";
            }
            keptValue = initial;
            if (initial && initial !== current) {
                value = initial;
                return;
            }
        }

        if (current) applyMotion(current);
    });
</script>

<svelte:document
    onclick={(event) => {
        if (!open) return;
        const t = event.target as Node | null;
        if (t && rootEl && !rootEl.contains(t)) closeList(false);
    }}
/>

<div
    bind:this={rootEl}
    class={`motion-picker ${className}`.trim()}
    onfocusout={onRootFocusOut}
    {...restProps}
>
    <input
        type="hidden"
        {name}
        {value}
    />

    <IconButton
        {disabled}
        bind:ref={buttonEl}
        baseClass="motion-picker-button"
        {label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onclick={() => {
            hoverButton = false;
            if (open) closeList();
            else openList();
        }}
        onkeydown={onButtonKeydown}
        onmouseenter={() => {
            hoverButton = true;
            dismissed = false;
        }}
        onmouseleave={() => {
            hoverButton = false;
        }}
        onfocus={onButtonFocus}
        onblur={() => {
            focusButton = false;
            dismissed = false;
        }}
    >
        {#if children}
            {@render children({ value: value ?? "", open, labelFor })}
        {:else}
            <svg
                class="motion-picker-icon"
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
                <path d="M5 3v10M11 3v10" />
            </svg>
        {/if}
    </IconButton>

    <!-- Purely visual: the same text is already the button's aria-label,
         so it is not wired with aria-describedby (that would announce the
         name twice). -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
        class="motion-picker-tooltip"
        role="tooltip"
        id={tooltipId}
        hidden={!tooltipVisible}
        onmouseenter={() => {
            hoverTooltip = true;
        }}
        onmouseleave={() => {
            hoverTooltip = false;
        }}
    >
        {label}
    </div>

    <Listbox
        bind:ref={listEl}
        as="ul"
        baseClass="motion-picker-list"
        id={listId}
        {label}
        navigation="active-descendant"
        clamp
        typeahead
        pageSize={10}
        bind:activeIndex
        hidden={!open}
        onActivate={choose}
        onEscape={() => closeList()}
        onTabOut={handleTabOut}
    >
        {#each motions as motion, i (motion)}
            <!-- The option's keyboard interaction lives on the listbox
                 (aria-activedescendant pattern): the list is the focused
                 element and Listbox's own keydown handling operates the
                 options, so a per-option key handler would be wrong, not
                 missing. -->
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <li
                class="motion-picker-option"
                id={optionId(i)}
                role="option"
                aria-selected={motion === value}
                data-active={i === activeIndex ? "" : undefined}
                onclick={() => choose(i)}
            >
                {labelFor(motion)}
            </li>
        {/each}
    </Listbox>
</div>
