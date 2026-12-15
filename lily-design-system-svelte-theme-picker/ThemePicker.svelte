<script
    lang="ts"
    module
>
    import type { Snippet } from "svelte";
    import { IconButton, Listbox } from "@lilydesignsystem/svelte-headless";

    /**
     * Default button icon: a bundled SVG (contrast/half-circle), not a
     * Unicode character. Reversed 2026-09-16 from the font-dependent-glyph
     * convention (was U+25D1 CIRCLE WITH RIGHT HALF BLACK, exported as
     * `CIRCLE_WITH_RIGHT_HALF_BLACK` — removed, not renamed, since there is
     * no longer a single swappable character value). A bundled outline SVG
     * renders identically across every font stack and platform, where the
     * Unicode glyph depended on the consumer's fonts resolving U+25D1 to a
     * visually similar shape at all. `viewBox="0 0 16 16"`, stroke-based
     * (`stroke-width="1.6"`, round caps/joins) to match the other four
     * picker icons as one visual family. Override via `children`, same as
     * before.
     */

    /** Arguments passed to a custom `children` snippet (the button glyph). */
    export type ChildArgs = {
        /** Currently selected theme slug. */
        value: string;
        /** Is the listbox open? */
        open: boolean;
        /** Resolve a slug to its display label. */
        labelFor: (theme: string) => string;
    };

    /** Public props for ThemePicker. See `spec/index.md` §4 for the contract. */
    export type Props = {
        /** Accessible name for the button and the listbox. */
        label: string;
        /** Base URL of the themes directory, e.g. "/assets/themes/". */
        themesUrl: string;
        /** Available theme slugs. */
        themes: string[];
        /** Currently selected theme slug. Two-way bindable. */
        value?: string;
        /** Initial theme when nothing else is supplied. */
        defaultValue?: string;
        /**
         * The localStorage key that keeps the choice. Default `lily-{name}` (`lily-theme`); `""` keeps nothing there.
         * Written only when the choice changes, never on first load.
         */
        storageKey?: string;
        /** Resolve `prefers-color-scheme` to a supported theme on first visit. */
        detectFromSystem?: boolean;
        /**
         * The visible name of a first option, value `"system"` (`SYSTEM_THEME`), that follows the device: it applies
         * `systemThemes.light` or `systemThemes.dark` from `prefers-color-scheme`, and changes when the device does,
         * for example "Follow this device". Without it there is no such option. No English default.
         */
        systemLabel?: string;
        /** The themes the `"system"` option applies. Default `{ light: "light", dark: "dark" }`. */
        systemThemes?: { light: string; dark: string };
        /**
         * The first-party cookie that keeps the choice (`Path=/`, `SameSite=Lax`, `Secure` on https, 400 days), so a
         * server can read it and send the page in the right theme (`readThemeCookie`). Off by default (tasks.md P41-T5c): give a name, such as `lily-theme`, to keep the choice in a cookie too. Written only when the choice changes, never on first load.
         */
        cookieName?: string;
        /**
         * Also set `<meta name="theme-color">` from the theme's `--lily-brand` once its stylesheet has loaded, so the
         * browser chrome follows the theme. Off by default; a theme without `--lily-brand` leaves the tag alone.
         */
        themeColor?: boolean;
        /**
         * Wrap each theme change in document.startViewTransition() when the browser has it and the user has not asked for
         * reduced motion, so the consumer's ::view-transition-* CSS can animate it. Off by default; the theme applies the same
         * either way.
         */
        viewTransition?: boolean;
        /** Discriminates the managed <link>; also the hidden input's `name`. */
        name?: string;
        /** File extension appended to each slug when constructing the URL. */
        extension?: string;
        /** Element that receives `data-theme`. Defaults to document.documentElement. */
        target?: HTMLElement | null;
        /** Optional pretty labels per slug. */
        themeLabels?: Record<string, string>;
        /**
         * List the themes alphabetically by the name shown, in the page's language (`<html lang>`). Default true. Pass `false`
         * to keep the order of `themes`, for an editorial order. "Follow this device" is first either way.
         */
        sortThemes?: boolean;
        /** Replaces the default half-circle icon inside the button. */
        children?: Snippet<[ChildArgs]>;
        /**
         * Called after the control applies a new theme, with the choice that applied it: the same slug, or
         * `"system"` when it follows the device.
         */
        onChange?: (theme: string, choice: string) => void;
        /** Is the popup open? Bindable. */
        open?: boolean;
        /** Fires whenever the open state changes, by the user or from outside. */
        onOpenChange?: (open: boolean) => void;
        /** Disables the button; an open popup closes. */
        disabled?: boolean;
        /**
         * Which control renders. `"listbox"` (default): the icon button and
         * APG listbox. `"select"` (opt-in, RFC 3 prototype, 2026-10-29): a
         * native `<select class="theme-picker-select">`, so keyboard, mobile
         * picker and screen-reader behaviour are the platform's. `open` and
         * `onOpenChange` do not apply to it (a native select's popup state is
         * not observable) and it renders no tooltip (it shows the current
         * theme's name as visible text). Styling it with
         * `appearance: base-select` belongs in theme CSS — see
         * `docs/styling.md`.
         */
        variant?: "listbox" | "select";
        /** Extra CSS class on the root. */
        class?: string;
        /** Spread props onto the root element. */
        [key: string]: unknown;
    };

    /**
     * Resolve a theme slug to its display label: each hyphen-separated
     * word title-cased, so a slug like
     * "united-kingdom-national-health-service-england-for-patients"
     * renders as "United Kingdom National Health Service England For
     * Patients". Mirrors `localeName` in locale-picker.
     */
    export function themeName(theme: string): string {
        return theme
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    }

    /**
     * Resolve the OS colour-scheme preference to a supported theme slug.
     * Mirrors `matchNavigatorLanguage` in locale-picker. Returns "" when
     * the preferred scheme is not in `themes`, or when matchMedia is
     * unavailable (SSR).
     */
    export function matchSystemTheme(themes: readonly string[]): string {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
            return "";
        }
        const wanted = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        return themes.includes(wanted) ? wanted : "";
    }

    /** Normalise the themes directory URL to end with exactly one "/". */
    export function normaliseThemesUrl(themesUrl: string): string {
        return themesUrl.endsWith("/") ? themesUrl : themesUrl + "/";
    }

    /** Construct the href for a given theme slug. */
    export function themeHref(themesUrl: string, slug: string, extension: string): string {
        return normaliseThemesUrl(themesUrl) + slug + extension;
    }

    let uid = 0;
    /** @deprecated Not SSR-safe: the counter runs on across server requests while the browser starts again, so ids from it do
     *  not hydrate. The component no longer uses it (P86-T1, `$props.id()`); kept so existing imports still work. */
    export function nextThemePickerId(): string {
        uid += 1;
        return `theme-picker-${uid}`;
    }
</script>

<script lang="ts">
    import { untrack } from "svelte";
    import { applyThemeColorWhenLoaded } from "./theme-color.js";
    import { linkSettled, withViewTransition } from "./view-transition.js";
    import {
        SYSTEM_THEME,
        pageLanguage,
        prefersDarkScheme,
        readDocumentThemeCookie,
        resolveTheme,
        sortThemes as sortThemeSlugs,
        themeChoices,
        watchColorScheme,
        writeDocumentThemeCookie,
    } from "./theme-choice.js";
    let {
        class: className = "",
        label,
        themesUrl,
        themes,
        value = $bindable(""),
        defaultValue,
        storageKey: storageKeyProp,
        detectFromSystem = false,
        systemLabel,
        systemThemes = { light: "light", dark: "dark" },
        cookieName: cookieNameProp,
        themeColor = false,
        viewTransition = false,
        name = "theme",
        extension = ".css",
        target,
        themeLabels = {},
        sortThemes = true,
        children,
        onChange,
        open = $bindable(false),
        onOpenChange,
        disabled = false,
        variant = "listbox",
        ...restProps
    }: Props = $props();

    // localStorage is on by default, under `lily-{name}` (an empty string turns it off); the cookie only when `cookieName`
    // names one (tasks.md P41-T5c).
    const storageKey = $derived(storageKeyProp ?? `lily-${name}`);
    const cookieName = $derived(cookieNameProp ?? "");

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const baseId = `theme-picker-${instanceId}`;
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

    // The page's language, kept current so a language change sorts the names again.
    let language = $state(pageLanguage());
    $effect(() => {
        language = pageLanguage();
        const observer = new MutationObserver(() => {
            language = pageLanguage();
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
        return () => observer.disconnect();
    });

    // The choices offered: "system" first when it has a label, then the themes in alphabetical order of the name shown.
    const options = $derived(
        themeChoices(sortThemes ? sortThemeSlugs(themes, labelFor, language) : themes, systemLabel),
    );

    // The device's colour scheme, read at once (no light flash before a dark device is seen) and kept current
    // while "system" is chosen, so the page follows the device when it switches.
    let prefersDark = $state(prefersDarkScheme());
    $effect(() => {
        if (value !== SYSTEM_THEME) return;
        prefersDark = prefersDarkScheme();
        return watchColorScheme((dark) => {
            prefersDark = dark;
        });
    });

    function labelFor(theme: string): string {
        if (theme === SYSTEM_THEME && systemLabel) return systemLabel;
        if (theme in themeLabels) return themeLabels[theme];
        return themeName(theme);
    }

    function getManagedLink(): HTMLLinkElement {
        const selector = `link[data-lily-theme-picker="${name}"]`;
        let link = document.head.querySelector<HTMLLinkElement>(selector);
        if (!link) {
            link = document.createElement("link");
            link.rel = "stylesheet";
            link.setAttribute("data-lily-theme-picker", name);
            document.head.appendChild(link);
        }
        return link;
    }

    // The slug the DOM currently carries. Applying is idempotent: the
    // effect below can run for reasons other than a theme change, and
    // re-applying would re-fire `onChange`. A consumer whose onChange
    // writes reactive state then re-enters this effect, and Svelte stops
    // updating the component altogether (effect_update_depth_exceeded) —
    // the listbox freezes mid-open with a stale aria-expanded. Guarding
    // here also matches §5.4: other prop changes are not retroactive.
    let appliedValue = "";

    function applyTheme(slug: string, choice: string = slug): void {
        if (typeof document === "undefined" || !slug) return;
        if (slug === appliedValue) return;
        const first = appliedValue === "";
        appliedValue = slug;
        const link = getManagedLink();
        withViewTransition(viewTransition && !first, async () => {
            link.href = themeHref(themesUrl, slug, extension);
            if (themeColor) applyThemeColorWhenLoaded(link);
            (target ?? document.documentElement).setAttribute("data-theme", slug);
            if (viewTransition) await linkSettled(link);
        });
        onChange?.(slug, choice);
    }

    // The choice is kept, not the theme it applies: "system" stays "system", so the next visit follows the device
    // again. Kept once per change of choice, which is not always a change of applied theme ("dark" to "system" on
    // a dark device applies nothing new). The starting choice is not written: nothing is stored until the choice
    // changes, so a first visit sets no cookie.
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
        if (cookieName) writeDocumentThemeCookie(cookieName, choice);
    }

    function setTheme(slug: string): void {
        value = slug;
    }

    // ---------------------------------------------------------------
    // Open / close
    // ---------------------------------------------------------------

    function openList(startIndex?: number): void {
        const selected = options.indexOf(value);
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        activeIndex = options.length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0));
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
        const slug = options[index];
        if (slug) setTheme(slug);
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
        // Guard the METHOD, not just the element: jsdom implements no
        // scrollIntoView, so `el?.scrollIntoView(...)` throws once `el`
        // exists — and it throws after activeIndex is already assigned,
        // which is why the suite stayed green while this path never ran.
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
                openList(options.length - 1);
                break;
        }
    }

    function onRootFocusOut(event: FocusEvent): void {
        const next = event.relatedTarget as Node | null;
        if (next && rootEl?.contains(next)) return;
        closeList(false);
    }

    // ---------------------------------------------------------------
    // Initial value resolution + apply (unchanged from the select era)
    // ---------------------------------------------------------------

    let initialised = false;

    $effect(() => {
        const current = value;

        if (!initialised) {
            initialised = true;
            let initial = current;
            if (!initial && cookieName) initial = readDocumentThemeCookie(cookieName, options);
            if (!initial && storageKey) {
                try {
                    const stored = localStorage.getItem(storageKey) ?? "";
                    if (options.includes(stored)) initial = stored;
                } catch {
                    // ignore privacy errors
                }
            }
            if (!initial && detectFromSystem) {
                initial = matchSystemTheme(themes);
            }

            // With a "system" option, following the device is the natural start.
            if (!initial) {
                initial =
                    defaultValue ??
                    (systemLabel ? SYSTEM_THEME : themes.includes("light") ? "light" : themes[0]) ??
                    "";
            }
            keptValue = initial;
            if (initial && initial !== current) {
                value = initial;
                return;
            }
        }

        if (current) {
            applyTheme(resolveTheme(current, prefersDark, systemThemes), current);
            keepChoice(current);
        }
    });
</script>

<svelte:document
    onclick={(event) => {
        if (!open) return;
        const t = event.target as Node | null;
        if (t && rootEl && !rootEl.contains(t)) closeList(false);
    }}
/>

{#if variant === "select"}
    <!-- RFC 3 prototype: the platform's own select. Keyboard, typeahead,
         the mobile picker and the screen-reader announcement are the
         browser's; the component only applies the chosen theme. `selected`
         on each option (not bind:value) keeps the server-rendered markup
         correct before hydration. -->
    <div
        class={`theme-picker ${className}`.trim()}
        data-variant="select"
        {...restProps}
    >
        <select
            class="theme-picker-select"
            {name}
            aria-label={label}
            {disabled}
            onchange={(event) => setTheme(event.currentTarget.value)}
        >
            {#each options as theme (theme)}
                <option
                    class={theme === SYSTEM_THEME
                        ? "theme-picker-option theme-picker-option-system"
                        : "theme-picker-option"}
                    value={theme}
                    selected={theme === value}
                >
                    {labelFor(theme)}
                </option>
                {#if theme === SYSTEM_THEME}
                    <hr class="theme-picker-separator" />
                {/if}
            {/each}
        </select>
    </div>
{:else}
    <div
        bind:this={rootEl}
        class={`theme-picker ${className}`.trim()}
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
            baseClass="theme-picker-button"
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
                    class="theme-picker-icon"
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
                    <circle
                        cx="8"
                        cy="8"
                        r="6"
                    />
                    <path
                        d="M8 2a6 6 0 0 1 0 12z"
                        fill="currentColor"
                        stroke="none"
                    />
                </svg>
            {/if}
        </IconButton>

        <!-- Purely visual: the same text is already the button's aria-label,
         so it is not wired with aria-describedby (that would announce the
         name twice). -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
            class="theme-picker-tooltip"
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
            baseClass="theme-picker-list"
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
            {#each options as theme, i (theme)}
                <!-- The option's keyboard interaction lives on the listbox
                 (aria-activedescendant pattern): the list is the focused
                 element and its keydown handler operates the options, so a
                 per-option key handler would be wrong, not missing. -->
                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- The "system" option carries its own class hook: a listbox may hold only options and groups, so
                 the line between it and the themes is the theme's CSS (a border on this option), not an element. -->
                <li
                    class={theme === SYSTEM_THEME
                        ? "theme-picker-option theme-picker-option-system"
                        : "theme-picker-option"}
                    id={optionId(i)}
                    role="option"
                    aria-selected={theme === value}
                    data-active={i === activeIndex ? "" : undefined}
                    onclick={() => choose(i)}
                >
                    {labelFor(theme)}
                </li>
            {/each}
        </Listbox>
    </div>
{/if}
