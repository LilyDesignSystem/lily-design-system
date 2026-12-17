<script
    lang="ts"
    module
>
    import type { Snippet } from "svelte";
    import { IconButton, Listbox } from "@lilydesignsystem/svelte-headless";

    /**
     * Default button icon: a bundled SVG (a stroke-drawn "A"), not a
     * Unicode character. Reversed 2026-09-16 from the font-dependent-glyph
     * convention (was the plain letter U+0041, exported as
     * `LATIN_CAPITAL_LETTER_A` — removed, not renamed). "A" itself needed
     * no escaping and had no font-fallback risk, but it still varied in
     * weight and proportions across font stacks; a bundled outline SVG
     * matches the other four picker icons as one consistent visual family
     * regardless of the consumer's fonts.
     */

    /** Arguments passed to a custom `children` snippet (the button glyph). */
    export type ChildArgs = {
        /** Currently selected size slug. */
        value: string;
        /** Is the listbox open? */
        open: boolean;
        /** Resolve a slug to its display label. */
        labelFor: (size: string) => string;
    };

    /** Public props for TextSizePicker. See `spec/index.md` §4 for the contract. */
    export type Props = {
        /** Accessible name for the button and the listbox. */
        label: string;
        /** Available size slugs, e.g. ["small","medium","large","x-large"]. */
        sizes: string[];
        /** Currently selected size slug. Two-way bindable. */
        value?: string;
        /** Initial size when nothing else is supplied. */
        defaultValue?: string;
        /** If set, persist the selection to localStorage under this key. */
        storageKey?: string;
        /** `name` of the hidden input that carries the value in a form. */
        name?: string;
        /** Element that receives `data-text-size`. Defaults to document.documentElement. */
        target?: HTMLElement | null;
        /** Optional pretty labels per slug. */
        sizeLabels?: Record<string, string>;
        /** Replaces the default "A" icon inside the button. */
        children?: Snippet<[ChildArgs]>;
        /** Called after the control applies a new size. */
        onChange?: (size: string) => void;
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
     * The reference themes' text-size scale, largest first (tasks.md P96-T40). `normal` is the browser's own size
     * (100%); the three steps after `smallest` (75%, 62.5% and 50%) are for people who want extreme density, and
     * the themes map each slug to a percentage of the browser's size, so browser zoom keeps working.
     */
    export const TEXT_SIZE_STEPS: readonly string[] = [
        "largest",
        "larger",
        "large",
        "normal",
        "small",
        "smaller",
        "smallest",
        "tiny",
        "tinier",
        "tiniest",
    ];

    /**
     * Steps a person may choose for themselves but an author may never make the default (tasks.md P96-T40): text
     * below 1rem is the reader's choice, never the page's. A `defaultValue` among them throws a RangeError, and the
     * fallback when nothing is chosen skips them. A stored or bound choice of one of them is kept like any other.
     */
    export const USER_CHOSEN_SIZES: readonly string[] = ["tiny", "tinier", "tiniest"];

    /**
     * The size used when the person has chosen none: `defaultValue`, else "medium", else "normal", else the first
     * size that is not one of {@link USER_CHOSEN_SIZES}, else none (no `data-text-size`, the browser's own size).
     */
    export function initialSize(sizes: string[], defaultValue?: string): string {
        if (defaultValue) {
            if (USER_CHOSEN_SIZES.includes(defaultValue))
                throw new RangeError(
                    `TextSizePicker: defaultValue "${defaultValue}" is a user-chosen size; an author never sets text below 1rem`,
                );
            return defaultValue;
        }
        if (sizes.includes("medium")) return "medium";
        if (sizes.includes("normal")) return "normal";
        return sizes.find((size) => !USER_CHOSEN_SIZES.includes(size)) ?? "";
    }

    /**
     * Resolve a size slug to its display label: each hyphen-separated word
     * title-cased, so "x-large" renders as "X Large". Mirrors `themeName`
     * in theme-picker and `localeName` in locale-picker.
     */
    export function sizeName(size: string): string {
        return size
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    }
</script>

<script lang="ts">
    import { untrack } from "svelte";
    let {
        class: className = "",
        label,
        sizes,
        value = $bindable(""),
        defaultValue,
        storageKey,
        name = "text-size",
        target,
        sizeLabels = {},
        children,
        onChange,
        open = $bindable(false),
        onOpenChange,
        disabled = false,
        ...restProps
    }: Props = $props();

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    // An author's default below 1rem is refused when the picker is built, on the server as in the browser.
    untrack(() => {
        if (defaultValue) initialSize(sizes, defaultValue);
    });

    const instanceId = $props.id();
    const baseId = `text-size-picker-${instanceId}`;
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

    function labelFor(size: string): string {
        if (size in sizeLabels) return sizeLabels[size];
        return sizeName(size);
    }

    // The size the DOM currently carries. Applying is idempotent: the
    // effect below can run for reasons other than a size change, and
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

    function applySize(slug: string): void {
        if (typeof document === "undefined" || !slug) return;
        if (slug === appliedValue) return;
        appliedValue = slug;
        (target ?? document.documentElement).setAttribute("data-text-size", slug);
        keepChoice(slug);
        onChange?.(slug);
    }

    function setSize(slug: string): void {
        value = slug;
    }

    // ---------------------------------------------------------------
    // Open / close
    // ---------------------------------------------------------------

    function openList(startIndex?: number): void {
        const selected = sizes.indexOf(value);
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        activeIndex = sizes.length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0));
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
            scrollActiveIntoView();
        });
    }

    function closeList(refocus = true): void {
        if (!open) return;
        open = false;
        activeIndex = -1;
        if (refocus) queueMicrotask(() => buttonEl?.focus({ preventScroll: true }));
    }

    function choose(index: number): void {
        const slug = sizes[index];
        if (slug) setSize(slug);
        closeList();
    }

    function scrollActiveIntoView(): void {
        if (activeIndex < 0 || !listEl) return;
        // getElementById, not a `#id` selector: ids here are generated and
        // contain nothing needing escaping, and `CSS` is absent entirely in
        // jsdom — `CSS.escape` there throws inside the keydown handler,
        // after activeIndex is already assigned, so the suite stays green
        // while this path never actually runs.
        const el = document.getElementById(optionId(activeIndex));
        el?.scrollIntoView?.({ block: "nearest" });
    }

    // Arrow/Home/End/PageUp/PageDown/typeahead/Escape/Tab keyboard handling
    // inside the open list is owned by Listbox's "active-descendant" mode
    // (see @lilydesignsystem/svelte-headless); this component only decides
    // what open/close/choose/scroll mean. Keep the highlighted option in
    // view for every reason activeIndex can change.
    $effect(() => {
        activeIndex;
        scrollActiveIntoView();
    });

    function handleTabOut(): void {
        // Tab moves on — but focus goes to the button FIRST, without
        // cancelling the key (Listbox's onTabOut never preventDefaults
        // Tab). Hiding the focused list drops focus to <body>, and the
        // browser then computes the default Tab move from the top of the
        // document, so tabbing out of an open picker teleported the user to
        // the page's first tab stop. From the button, the default Tab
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
                openList(sizes.length - 1);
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
                    if (sizes.includes(stored)) initial = stored;
                } catch {
                    // ignore privacy errors
                }
            }
            if (!initial) initial = initialSize(sizes, defaultValue);
            keptValue = initial;
            if (initial && initial !== current) {
                value = initial;
                return;
            }
        }

        if (current) applySize(current);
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
    class={`text-size-picker ${className}`.trim()}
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
        baseClass="text-size-picker-button"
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
                class="text-size-picker-icon"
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
                <path d="M4 13 7.2 3h1.6L12 13M5.4 9.5h5.2" />
            </svg>
        {/if}
    </IconButton>

    <!-- Purely visual: the same text is already the button's aria-label,
         so it is not wired with aria-describedby (that would announce the
         name twice). -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
        class="text-size-picker-tooltip"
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
        baseClass="text-size-picker-list"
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
        {#each sizes as size, i (size)}
            <!-- The option's keyboard interaction lives on the listbox
                 (aria-activedescendant pattern): the list is the focused
                 element and its keydown handler operates the options, so a
                 per-option key handler would be wrong, not missing. -->
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <li
                class="text-size-picker-option"
                id={optionId(i)}
                role="option"
                aria-selected={size === value}
                data-active={i === activeIndex ? "" : undefined}
                onclick={() => choose(i)}
            >
                {labelFor(size)}
            </li>
        {/each}
    </Listbox>
</div>
