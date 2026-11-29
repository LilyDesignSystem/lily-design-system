<script lang="ts">
import { defaultLocaleLabels, RTL_LANGUAGE_TAGS, RTL_SCRIPT_SUBTAGS } from "./locales.js";

/**
 * Default button icon: a bundled SVG (globe outline), not a Unicode
 * character. Reversed 2026-09-16 from the font-dependent-glyph
 * convention (was U+1F310 GLOBE WITH MERIDIANS + U+FE0E, exported as
 * `GLOBE_WITH_MERIDIANS` — removed, not renamed). The old glyph needed
 * VS15 to force text presentation and still risked the colour-emoji
 * font on stacks that ignore the selector; a bundled outline SVG has
 * no such risk and renders identically everywhere, matching the other
 * four picker icons as one monochrome family. Override via the default
 * scoped slot, same as before.
 */

/** Arguments passed to the default scoped slot (the button icon). */
export type SlotArgs = {
    /** Currently selected locale code (consumer form, not BCP 47-normalised). */
    value: string;
    /** Is the listbox open? */
    open: boolean;
    /** Resolve a locale code to its display label. */
    labelFor: (locale: string) => string;
};

/** Alias matching the canonical Svelte helper's type name. */
export type ChildArgs = SlotArgs;

/** Public props for LocalePicker. See `spec/index.md` §4 for the contract. */
export type Props = {
    /** Accessible name for the button and the listbox. */
    label: string;
    /** Available locale codes. */
    locales: string[];
    /** Currently selected locale code. Two-way bindable via v-model:value. */
    value?: string;
    /** Initial locale when nothing else is supplied. */
    defaultValue?: string;
    /** If set, persist the selection to localStorage under this key. */
    storageKey?: string;
    /** Resolve `navigator.languages` to a supported locale on first visit. */
    detectFromNavigator?: boolean;
    /** `name` of the hidden input that carries the value in a form. */
    name?: string;
    /** Element that receives `lang` and `dir`. Defaults to document.documentElement. */
    target?: HTMLElement | null;
    /** If false, the select only writes `lang` and never touches `dir`. */
    applyDir?: boolean;
    /** Optional pretty labels per locale code. */
    localeLabels?: Record<string, string>;
    /** Disables the button; an open popup closes. The popup's open state is `v-model:open`. */
    disabled?: boolean;
    /** Extra CSS class on the root element. */
    class?: string;
};

// ---------------------------------------------------------------
// Pure helpers (exported so consumers can reuse them)
// ---------------------------------------------------------------

/** Convert a locale code to its BCP 47 hyphen form. */
export function bcp47LocaleTag(locale: string): string {
    return locale.replace(/_/g, "-");
}

/** Detect whether a locale is right-to-left. See spec/index.md §5.6. */
export function isRtlLocale(locale: string): boolean {
    if (!locale) return false;
    const parts = locale.split(/[-_]/);
    for (const part of parts) {
        if (RTL_SCRIPT_SUBTAGS.has(part.toLowerCase())) return true;
    }
    const base = parts[0]?.toLowerCase() ?? "";
    return RTL_LANGUAGE_TAGS.has(base);
}

/** Resolve a locale code to its English name via the built-in table. */
export function localeName(locale: string): string {
    return defaultLocaleLabels[locale] ?? locale;
}

/**
 * Self-names the runtime's `Intl.DisplayNames` data gets wrong: for these it answers
 * with a fallback-language name ("Wu Chinese", "Naijíriá Píjin") rather than the one speakers use.
 */
const ENDONYM_OVERRIDES: Record<string, string> = { wuu: "吴语", pcm: "Naijá" };

/**
 * The language's own name for itself — "de" → "Deutsch", "cy" →
 * "Cymraeg" — from `Intl.DisplayNames` asked *in that language*.
 *
 * Endonyms are the right default for a language menu: the user who
 * needs it most is the one lost in a UI that is not in their
 * language, and they recognise "Cymraeg" where "Welsh" means
 * nothing to them. Deterministic (no `navigator` dependency), so
 * the server and the client render the same label. Returns "" when
 * the runtime has no data — some runtimes echo the tag back instead
 * of failing, and an echo is not a name.
 */
export function localeEndonym(locale: string): string {
    try {
        const tag = bcp47LocaleTag(locale);
        const override = ENDONYM_OVERRIDES[tag.split("-")[0].toLowerCase()];
        if (override) return override;
        const dn = new Intl.DisplayNames([tag], { type: "language" });
        const found = dn.of(tag) ?? "";
        return found && found.toLowerCase() !== tag.toLowerCase() ? found : "";
    } catch {
        return "";
    }
}

/** Re-export the built-in label table and RTL sets for convenience. */
export { defaultLocaleLabels, RTL_LANGUAGE_TAGS, RTL_SCRIPT_SUBTAGS };

/** Opportunistic Intl.DisplayNames lookup; never throws. */
function intlDisplayName(locale: string): string {
    try {
        // Where there is no navigator (server rendering), name the language in itself (its endonym), not in English
        // (tasks.md P17-T12: no single-region default).
        const env =
            typeof navigator !== "undefined" && navigator.language
                ? navigator.language
                : bcp47LocaleTag(locale);
        const dn = new Intl.DisplayNames([env], { type: "language" });
        return dn.of(bcp47LocaleTag(locale)) ?? "";
    } catch {
        return "";
    }
}

/** Match a navigator preference against a supported-locales list. */
export function matchNavigatorLanguage(
    navLangs: readonly string[],
    locales: readonly string[],
): string | "" {
    const lc = (s: string) => s.toLowerCase().replace(/_/g, "-");
    const localesLc = locales.map(lc);
    for (const raw of navLangs) {
        const nav = lc(raw);
        const exactIndex = localesLc.indexOf(nav);
        if (exactIndex !== -1) return locales[exactIndex];
        const navBase = nav.split("-")[0];
        for (let i = 0; i < locales.length; i++) {
            const base = localesLc[i].split("-")[0];
            if (base === navBase) return locales[i];
        }
    }
    return "";
}

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextLocalePickerId(): string {
    uid += 1;
    return `locale-picker-${uid}`;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { IconButton, Listbox } from "@lilydesignsystem/vue-headless";

const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    value: "",
    defaultValue: undefined,
    storageKey: undefined,
    detectFromNavigator: false,
    name: "locale",
    target: undefined,
    applyDir: true,
    localeLabels: () => ({}),
    class: "",
});

const emit = defineEmits<{
    (event: "update:value", value: string): void;
    (event: "change", value: string): void;
}>();

const baseId = nextLocalePickerId();
const listId = `${baseId}-list`;
const optionId = (i: number) => `${baseId}-option-${i}`;

/** Is the popup open? Bindable: `v-model:open` (the picker keeps its own state when none is bound). */
const open = defineModel<boolean>("open", { default: false });

// A disabled picker cannot stay open.
watch(
    () => props.disabled,
    (disabled) => {
        if (disabled) open.value = false;
    },
    { immediate: true },
);

const tooltipId = `${baseId}-tooltip`;

// Tooltip: shown while the pointer is over the button or the tooltip
// itself (hoverable, WCAG 1.4.13) or while the button has keyboard focus;
// Escape dismisses it without moving focus; never shown while the popup is
// open, since the popup then explains the control.
const hoverButton = ref(false);
const hoverTooltip = ref(false);
const focusButton = ref(false);
const dismissed = ref(false);
const tooltipVisible = computed(
    () =>
        !open.value &&
        !dismissed.value &&
        (hoverButton.value || hoverTooltip.value || focusButton.value),
);

function onTooltipButtonEnter(): void {
    hoverButton.value = true;
    dismissed.value = false;
}

function onTooltipButtonLeave(): void {
    hoverButton.value = false;
}

function onTooltipButtonFocus(event: FocusEvent): void {
    // Keyboard focus only: a mouse click also focuses the button in
    // Chromium, and the tooltip should not stick after a click.
    try {
        focusButton.value = (event.currentTarget as HTMLElement).matches(":focus-visible");
    } catch {
        focusButton.value = true; // engine without :focus-visible, err towards showing
    }
}

function onTooltipButtonBlur(): void {
    focusButton.value = false;
    dismissed.value = false;
}

function onTooltipKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && tooltipVisible.value) dismissed.value = true;
}

// WCAG 1.4.13: while the tooltip is visible, Escape dismisses it wherever
// focus is (hover alone leaves focus elsewhere). The document listener
// exists only while visible; never preventDefault/stopPropagation, no
// focus move. SSR-safe: watch callbacks run client-side only.
function onTooltipDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") dismissed.value = true;
}
let tooltipDocListening = false;
function setTooltipDocListener(on: boolean): void {
    if (typeof document === "undefined" || on === tooltipDocListening) return;
    tooltipDocListening = on;
    if (on) document.addEventListener("keydown", onTooltipDocumentKeydown);
    else document.removeEventListener("keydown", onTooltipDocumentKeydown);
}
watch(tooltipVisible, (visible) => setTooltipDocListener(visible), { flush: "sync" });
onBeforeUnmount(() => setTooltipDocListener(false));
const activeIndex = ref(-1);
// IconButton/Listbox are compositions: a template ref on them resolves
// to whatever they defineExpose (`{ el }`), not the raw DOM node.
const buttonEl = ref<{ el?: HTMLButtonElement } | null>(null);
const listEl = ref<{ el?: HTMLElement } | null>(null);
const rootEl = ref<HTMLDivElement | null>(null);

function labelFor(locale: string): string {
    const overrides = props.localeLabels ?? {};
    if (locale in overrides) return overrides[locale];
    // Endonym first: a language menu names each language in itself,
    // because the user who needs the menu is the one who cannot read
    // the page's language. The English table and the environment
    // lookup are fallbacks for runtimes without DisplayNames data.
    const endonym = localeEndonym(locale);
    if (endonym) return endonym;
    if (locale in defaultLocaleLabels) return defaultLocaleLabels[locale];
    const intl = intlDisplayName(locale);
    if (intl) return intl;
    return locale;
}

/**
 * The `lang` attribute for one option — a claim about the language
 * of the option's TEXT, made only when the text is the endonym we
 * derived ourselves. A consumer label or the English fallback is in
 * whatever language the consumer's UI speaks, and claiming otherwise
 * sends a screen reader's speech engine to the wrong voice: the
 * English word "Arabic" read out by an Arabic synthesizer.
 */
function optionLang(locale: string): string | undefined {
    const overrides = props.localeLabels ?? {};
    if (locale in overrides) return undefined;
    return localeEndonym(locale) ? bcp47LocaleTag(locale) : undefined;
}

// Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written, so a
// first visit stores nothing until the person chooses.
let kept = "";

function keepChoice(choice: string): void {
    if (choice === kept) return;
    kept = choice;
    if (props.storageKey) {
        try {
            localStorage.setItem(props.storageKey, choice);
        } catch {
            // ignore quota / privacy errors
        }
    }
}

function applyLocale(code: string): void {
    if (typeof document === "undefined" || !code) return;
    const root = props.target ?? document.documentElement;
    root.setAttribute("lang", bcp47LocaleTag(code));
    if (props.applyDir) {
        root.setAttribute("dir", isRtlLocale(code) ? "rtl" : "ltr");
    }
    keepChoice(code);
    emit("change", code);
}

// Internal source of truth so the select works both controlled
// (consumer drives `v-model:value`) and uncontrolled (no binding —
// the select resolves and applies a default itself, per spec §7.4).
const current = ref(props.value ?? "");

function setLocale(code: string): void {
    current.value = code;
    emit("update:value", code);
}

// Mirror an externally-controlled `value` into internal state.
watch(
    () => props.value,
    (next) => {
        if (next !== undefined && next !== current.value) current.value = next;
    },
);

// Apply whenever the resolved value changes.
watch(current, (next, prev) => {
    if (next && next !== prev) applyLocale(next);
});

// ---------------------------------------------------------------
// Open / close
// ---------------------------------------------------------------

async function openList(startIndex?: number): Promise<void> {
    const selected = props.locales.indexOf(current.value);
    // An empty list has no option to activate; -1 keeps
    // aria-activedescendant off rather than pointing at an id that
    // does not exist.
    activeIndex.value =
        props.locales.length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0));
    open.value = true;
    // Focus moves to the listbox; the active option is conveyed via
    // aria-activedescendant, per the APG listbox pattern. Wait for the
    // DOM flush first — a `hidden` element cannot take focus.
    await nextTick();
    listEl.value?.el?.focus({ preventScroll: true });
}

async function closeList(refocus = true): Promise<void> {
    if (!open.value) return;
    open.value = false;
    activeIndex.value = -1;
    if (refocus) {
        await nextTick();
        buttonEl.value?.el?.focus({ preventScroll: true });
    }
}

function choose(index: number): void {
    const code = props.locales[index];
    if (code) setLocale(code);
    void closeList();
}

function scrollActiveIntoView(): void {
    if (activeIndex.value < 0 || !listEl.value?.el) return;
    // Look the option up by id rather than by selector: ids need no CSS
    // escaping this way, and `CSS.escape` is not present in every jsdom.
    const el = document.getElementById(optionId(activeIndex.value));
    // jsdom does not implement scrollIntoView; call it only if present.
    el?.scrollIntoView?.({ block: "nearest" });
}

// Arrow/Home/End/PageUp/PageDown/typeahead/Escape/Tab keyboard handling
// inside the open list is owned by Listbox's "active-descendant" mode
// (see @lilydesignsystem/vue-headless); this component only decides
// what open/close/choose/scroll mean. Keep the highlighted option in
// view for every reason activeIndex can change.
watch(activeIndex, () => scrollActiveIntoView());

function handleTabOut(): void {
    // Tab moves on — but focus goes to the button FIRST, without
    // cancelling the key (Listbox's tab-out emit never preventDefaults
    // Tab). Hiding the focused list drops focus to <body>, and the
    // browser then computes the default Tab move from the top of the
    // document, so tabbing out of an open picker teleported the user to
    // the page's first tab stop. From the button, the default Tab lands
    // exactly where leaving the picker should.
    buttonEl.value?.el?.focus?.({ preventScroll: true });
    void closeList(false);
}

function onButtonClick(): void {
    hoverButton.value = false;
    void (open.value ? closeList() : openList());
}

function onButtonKeydown(event: KeyboardEvent): void {
    onTooltipKeydown(event);
    switch (event.key) {
        case "ArrowDown":
        case "Enter":
        case " ":
            event.preventDefault();
            void openList();
            break;
        case "ArrowUp":
            event.preventDefault();
            void openList(props.locales.length - 1);
            break;
    }
}

function onRootFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && rootEl.value?.contains(next)) return;
    void closeList(false);
}

function onDocumentClick(event: MouseEvent): void {
    if (!open.value) return;
    const t = event.target as Node | null;
    if (t && rootEl.value && !rootEl.value.contains(t)) void closeList(false);
}

// ---------------------------------------------------------------
// Initial value resolution + apply (unchanged from the select era)
// ---------------------------------------------------------------

onMounted(() => {
    document.addEventListener("click", onDocumentClick);

    let initial = current.value;

    if (!initial && props.storageKey) {
        try {
            const stored = localStorage.getItem(props.storageKey) ?? "";
            if (props.locales.includes(stored)) initial = stored;
        } catch {
            // ignore privacy errors
        }
    }

    if (!initial && props.detectFromNavigator && typeof navigator !== "undefined") {
        const navLangs =
            navigator.languages && navigator.languages.length > 0
                ? Array.from(navigator.languages)
                : navigator.language
                  ? [navigator.language]
                  : [];
        initial = matchNavigatorLanguage(navLangs, props.locales);
    }

    if (!initial) {
        initial =
            props.defaultValue ?? (props.locales.includes("en") ? "en" : props.locales[0]) ?? "";
    }

    kept = initial;
    if (initial && initial !== current.value) {
        current.value = initial;
        emit("update:value", initial);
        return;
    }
    if (initial) applyLocale(initial);
});

onBeforeUnmount(() => {
    document.removeEventListener("click", onDocumentClick);
});
</script>

<template>
    <div
        ref="rootEl"
        :class="`locale-picker ${props.class}`.trim()"
        @focusout="onRootFocusOut"
    >
        <input
            type="hidden"
            :name="name"
            :value="current"
        />

        <IconButton
            :disabled="disabled"
            ref="buttonEl"
            baseClass="locale-picker-button"
            :label="label"
            aria-haspopup="listbox"
            :aria-expanded="open ? 'true' : 'false'"
            :aria-controls="listId"
            @click="onButtonClick"
            @keydown="onButtonKeydown"
            @mouseenter="onTooltipButtonEnter"
            @mouseleave="onTooltipButtonLeave"
            @focus="onTooltipButtonFocus"
            @blur="onTooltipButtonBlur"
        >
            <slot v-bind="{ value: current, open, labelFor }">
                <svg
                    class="locale-picker-icon"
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
                        stroke-width="1.1"
                        d="M2 8h12M8 2v12M3.35 4.3a8 8 0 0 0 9.3 0M12.65 11.7a8 8 0 0 0-9.3 0M7.54 2.15a7.7 7.7 0 0 0 0 11.7M8.46 13.85a7.7 7.7 0 0 0 0-11.7"
                    />
                </svg>
            </slot>
        </IconButton>

        <!-- Purely visual: the same text is already the button's aria-label,
             so it is not wired with aria-describedby (that would announce
             the name twice). -->
        <div
            class="locale-picker-tooltip"
            role="tooltip"
            :id="tooltipId"
            :hidden="tooltipVisible ? undefined : true"
            @mouseenter="hoverTooltip = true"
            @mouseleave="hoverTooltip = false"
        >
            {{ label }}
        </div>

        <Listbox
            ref="listEl"
            as="ul"
            baseClass="locale-picker-list"
            :id="listId"
            :label="label"
            navigation="active-descendant"
            clamp
            typeahead
            :pageSize="10"
            v-model:activeIndex="activeIndex"
            :hidden="open ? undefined : true"
            @activate="choose"
            @escape="() => closeList()"
            @tab-out="handleTabOut"
        >
            <li
                v-for="(locale, i) in locales"
                :key="locale"
                class="locale-picker-option"
                :id="optionId(i)"
                role="option"
                :aria-selected="locale === current ? 'true' : 'false'"
                :data-active="i === activeIndex ? '' : undefined"
                :lang="optionLang(locale)"
                @click="choose(i)"
            >
                {{ labelFor(locale) }}
            </li>
        </Listbox>
    </div>
</template>
