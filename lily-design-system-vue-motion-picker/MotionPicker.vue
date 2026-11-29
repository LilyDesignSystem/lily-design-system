<script lang="ts">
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

/** Arguments passed to the default scoped slot (the button icon). */
export type SlotArgs = {
    /** Currently selected motion slug. */
    value: string;
    /** Is the listbox open? */
    open: boolean;
    /** Resolve a slug to its display label. */
    labelFor: (motion: string) => string;
};

/** Alias matching the canonical Svelte helper's type name. */
export type ChildArgs = SlotArgs;

/** Public props for MotionPicker. See `spec/index.md` §4 for the contract. */
export type Props = {
    /** Accessible name for the button and the listbox. */
    label: string;
    /** Available motion slugs, e.g. ["no-preference","reduce"]. */
    motions: string[];
    /** Currently selected motion slug. Two-way bindable via v-model:value. */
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
    /** Disables the button; an open popup closes. The popup's open state is `v-model:open`. */
    disabled?: boolean;
    /** Extra CSS class on the root element. */
    class?: string;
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
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextMotionPickerId(): string {
    uid += 1;
    return `motion-picker-${uid}`;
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
    name: "motion",
    target: undefined,
    motionLabels: () => ({}),
    class: "",
});

const emit = defineEmits<{
    (event: "update:value", value: string): void;
    (event: "change", value: string): void;
}>();

const baseId = nextMotionPickerId();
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

function labelFor(motion: string): string {
    const overrides = props.motionLabels ?? {};
    if (motion in overrides) return overrides[motion];
    return motionName(motion);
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

function applyMotion(slug: string): void {
    if (typeof document === "undefined" || !slug) return;
    (props.target ?? document.documentElement).setAttribute("data-motion", slug);
    keepChoice(slug);
    emit("change", slug);
}

// Internal source of truth so the picker works both controlled
// (consumer drives `v-model:value`) and uncontrolled (no binding —
// the picker resolves and applies a default itself, per spec §7.6).
const current = ref(props.value ?? "");

function setMotion(slug: string): void {
    current.value = slug;
    emit("update:value", slug);
}

// Mirror an externally-controlled `value` into internal state.
watch(
    () => props.value,
    (next) => {
        if (next !== undefined && next !== current.value) current.value = next;
    },
);

// Apply whenever the resolved value changes. Vue's reactivity system
// does not fire a watcher when the new value strictly equals the old
// one, so this is already idempotent — no separate applied-value guard
// needed (contrast the Svelte/React ports, whose effect can re-run for
// reasons other than a value change and so guard explicitly).
watch(current, (next, prev) => {
    if (next && next !== prev) applyMotion(next);
});

// ---------------------------------------------------------------
// Open / close
// ---------------------------------------------------------------

async function openList(startIndex?: number): Promise<void> {
    const selected = props.motions.indexOf(current.value);
    // An empty list has no option to activate; -1 keeps
    // aria-activedescendant off rather than pointing at an id that
    // does not exist.
    activeIndex.value =
        props.motions.length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0));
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
    const slug = props.motions[index];
    if (slug) setMotion(slug);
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
            void openList(props.motions.length - 1);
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
// Initial value resolution + apply
// ---------------------------------------------------------------

onMounted(() => {
    document.addEventListener("click", onDocumentClick);

    let initial = current.value;
    if (!initial && props.storageKey) {
        try {
            const stored = localStorage.getItem(props.storageKey) ?? "";
            if (props.motions.includes(stored)) initial = stored;
        } catch {
            // ignore privacy errors
        }
    }
    if (!initial) {
        // Unlike text-size-picker's "medium" default, motion has a
        // real external signal to defer to: the platform's own
        // (prefers-reduced-motion: reduce) media query.
        const osPreferred = prefersReducedMotion() ? "reduce" : "no-preference";
        initial =
            props.defaultValue ??
            (props.motions.includes(osPreferred) ? osPreferred : undefined) ??
            props.motions[0] ??
            "";
    }
    kept = initial;
    if (initial && initial !== current.value) {
        current.value = initial;
        emit("update:value", initial);
        return;
    }
    if (initial) applyMotion(initial);
});

onBeforeUnmount(() => {
    document.removeEventListener("click", onDocumentClick);
});
</script>

<template>
    <div
        ref="rootEl"
        :class="`motion-picker ${props.class}`.trim()"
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
            baseClass="motion-picker-button"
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
            </slot>
        </IconButton>

        <!-- Purely visual: the same text is already the button's aria-label,
             so it is not wired with aria-describedby (that would announce
             the name twice). -->
        <div
            class="motion-picker-tooltip"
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
            baseClass="motion-picker-list"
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
                v-for="(motion, i) in motions"
                :key="motion"
                class="motion-picker-option"
                :id="optionId(i)"
                role="option"
                :aria-selected="motion === current ? 'true' : 'false'"
                :data-active="i === activeIndex ? '' : undefined"
                @click="choose(i)"
            >
                {{ labelFor(motion) }}
            </li>
        </Listbox>
    </div>
</template>
