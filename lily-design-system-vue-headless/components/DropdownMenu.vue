<script setup lang="ts">
// DropdownMenu component
//
// A dropdown menu triggered by a button that reveals a list of actions or
// options. Combines a toggle button with a conditionally rendered menu panel.
// When the menu opens, focus moves automatically to the first menu item.
// Common use cases include action menus, settings menus, and context-sensitive
// option lists.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the menu button; also displayed as button text.
//   open — boolean, default false. Whether the menu is visible; bindable.
//   default slot. Menu items, each should have role="menuitem" and tabindex="-1".
//   ...restProps — additional HTML attributes spread onto the outer wrapper <div>.
//
// Syntax:
//   <DropdownMenu label="Options" v-model:open>
//     <li role="menuitem" tabindex="-1">Action</li>
//   </DropdownMenu>
//
// Examples:
//   <!-- Basic dropdown menu -->
//   <DropdownMenu label="Options" v-model:open>
//     <li role="menuitem" tabindex="-1">Edit</li>
//     <li role="menuitem" tabindex="-1">Duplicate</li>
//     <li role="menuitem" tabindex="-1">Delete</li>
//   </DropdownMenu>
//
//   <!-- With action handler -->
//   <DropdownMenu label="Actions" v-model:open="menuOpen">
//     <li role="menuitem" tabindex="-1" @click="() => handleAction('edit')">Edit</li>
//     <li role="menuitem" tabindex="-1" @click="() => handleAction('delete')">Delete</li>
//   </DropdownMenu>
//
// Keyboard:
//   - Enter/Space on button: toggles the menu open/closed
//   - ArrowDown: moves focus to the next menu item (wraps to first)
//   - ArrowUp: moves focus to the previous menu item (wraps to last)
//   - Home: moves focus to the first menu item
//   - End: moves focus to the last menu item
//   - Escape: closes the menu
//   - Tab / Shift+Tab: closes the menu; focus goes on from the button, after it or before it (APG menu button)
//   - A letter: moves to the next item that starts with it. Disabled and hidden items are skipped
//
// Accessibility:
//   - aria-haspopup="true" on the trigger button indicates it opens a menu
//   - aria-expanded communicates whether the menu is shown
//   - aria-label on both button and menu provides accessible names
//   - role="menu" on the menu container identifies it as a menu widget
//   - Consumer provides role="menuitem" on each child item
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Auto-focuses first menuitem on open via $effect
//   - Menu items discovered dynamically via querySelectorAll("[role='menuitem']")
//   - Arrow navigation wraps around from last to first and vice versa
//
// References:
//   - WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
//   - WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
//   - WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

import { computed, ref, useId, watchEffect, useAttrs } from "vue";
import { ownItems, popupMenuKeydown } from "./menu-keys";
import { popoverSupported, toggleOpened, usePopoverState } from "./popover";
import { warnMissingName } from "./dev-warning";

/** showPopover's `source` option, newer than TypeScript's own DOM types. */
type SourcePopover = { showPopover(options: { source: HTMLElement | null | undefined }): void };

const props = withDefaults(
    defineProps<{
        /** Accessible name for the menu button. */
        label: string;
        /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .dropdown-menu-subject, that names the menu (aria-labelledby). */
        subjectLabel?: string;
        /**
         * The menu's own name, when it differs from the button's: a trigger that shows the current value ("English") keeps that
         * text in its `label` ("Language: English", WCAG 2.5.3) while the menu is named "Language". Defaults to `label`;
         * `subjectLabel` wins over both (tasks.md P87-T16).
         */
        menuLabel?: string;
        /**
         * Where focus goes when Enter, Space or ArrowDown opens the menu: "checked", the checked radio or checkbox item, or else
         * the first; "first", always the first item, for a menu of actions followed by a group of choices (tasks.md P85-T8).
         */
        initialFocus?: "checked" | "first";
        /**
         * More attributes for the trigger button (.dropdown-menu-trigger): `disabled`, `data-*`, a class, or a style that sets
         * `anchor-name` for CSS anchor positioning. Its class joins the hook; `onClick` and `onKeydown` run after the component's;
         * the ARIA and popover attributes stay the component's (tasks.md P85-T8).
         */
        triggerAttributes?: Record<string, unknown>;
        /**
         * More attributes for the popup (.dropdown-menu-popup), such as a style with `position-anchor`. Its class joins the hook;
         * the role, ARIA and popover attributes stay the component's (tasks.md P85-T8).
         */
        popupAttributes?: Record<string, unknown>;
    }>(),
    {
        menuLabel: undefined,
        initialFocus: "checked",
        triggerAttributes: undefined,
        popupAttributes: undefined,
    },
);

warnMissingName(
    "DropdownMenu",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const open = defineModel<boolean>("open", { default: false });

const uid = useId();
const menuId = `dropdown-menu-${uid}`;
const subjectId = `dropdown-menu-subject-${uid}`;
const menuRef = ref<HTMLElement | undefined>(undefined);
const triggerRef = ref<HTMLButtonElement | undefined>(undefined);

// popover="auto": the trigger's command="toggle-popover" opens and closes the menu, Escape and light dismiss come
// from the browser, and @toggle writes `open` back. Without the API the click toggles `open` and `hidden` follows.
usePopoverState(menuRef, open);

const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";
// Where focus goes when the menu opens (tasks.md P85-T8): "first" is the checked item, or else the first.
let openFocus: "first" | "last" | "menu" = "first";

function focusOnOpen(menu: HTMLElement) {
    const items = ownItems(menu);
    const target =
        openFocus === "menu" || items.length === 0
            ? menu
            : openFocus === "last"
              ? items[items.length - 1]
              : (props.initialFocus === "checked" &&
                    items.find((item) => item.getAttribute("aria-checked") === "true")) ||
                items[0];
    target?.focus();
    openFocus = "first";
}

// The consumer's listeners are called after the component's, so they are not bound with the rest.
const triggerRest = computed(() => {
    const { onClick: _click, onKeydown: _keydown, ...rest } = props.triggerAttributes ?? {};
    return rest;
});
const callOwn = (name: "onClick" | "onKeydown", event: Event) =>
    (props.triggerAttributes?.[name] as ((event: Event) => void) | undefined)?.(event);

function onTriggerKeydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter" || event.key === " ") openFocus = "first";
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openFocus = event.key === "ArrowDown" ? "first" : "last";
        if (open.value) return;
        // `source` makes the trigger the popup's anchor, as a click does, so an ArrowDown opening is placed under it too.
        if (menuRef.value && popoverSupported(menuRef.value))
            (menuRef.value as unknown as SourcePopover).showPopover({ source: triggerRef.value });
        else open.value = true;
    }
}

function toggleMenu(event: MouseEvent) {
    // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
    if (event.detail > 0) openFocus = "menu";
    if (menuRef.value && !popoverSupported(menuRef.value)) open.value = !open.value;
}

// Closing puts focus back on the trigger while it is still in the menu (APG menu button). The browser's own return goes
// to whatever had focus before the menu opened, and in WebKit, which never focuses a clicked button, that is nothing:
// focus stayed on the closed menu (tasks.md P96-T26, P96-T35). Focus an item's action moved elsewhere stays there.
function close() {
    if (menuRef.value?.contains(document.activeElement)) triggerRef.value?.focus();
    open.value = false;
}

// A chosen item closes the menu, by pointer or key (tasks.md P75-T2a).
function onMenuClick(event: MouseEvent) {
    const item = (event.target as Element | null)?.closest?.(ITEMS);
    if (item && item.getAttribute("aria-disabled") !== "true") close();
}
// Tab closes the menu and goes on from the trigger, after it or before it (APG menu button, tasks.md P87-T16).
function leave() {
    triggerRef.value?.focus();
    if (menuRef.value && popoverSupported(menuRef.value)) menuRef.value.hidePopover();
    else open.value = false;
}
function onMenuKeydown(event: KeyboardEvent) {
    if (menuRef.value) popupMenuKeydown(event, menuRef.value, close, leave);
}

watchEffect(() => {
    if (open.value && menuRef.value) focusOnOpen(menuRef.value);
});
</script>

<template>
    <!-- DropdownMenu.vue -->
    <div class="dropdown-menu">
        <button
            class="dropdown-menu-trigger"
            v-bind="triggerRest"
            ref="triggerRef"
            type="button"
            aria-haspopup="true"
            :aria-expanded="open"
            :aria-label="label"
            :aria-controls="menuId"
            command="toggle-popover"
            :commandfor="menuId"
            :popovertarget="menuId"
            @click="
                toggleMenu($event);
                callOwn('onClick', $event);
            "
            @keydown="
                onTriggerKeydown($event);
                callOwn('onKeydown', $event);
            "
        >
            <!-- The trigger slot: an icon, a visually hidden label, or an endonym with its own lang (tasks.md P85-T8). -->
            <slot name="trigger">{{ label }}</slot>
        </button>
        <div
            class="dropdown-menu-popup"
            v-bind="popupAttributes"
            :id="menuId"
            role="menu"
            tabindex="-1"
            :aria-label="subjectLabel ? undefined : (menuLabel ?? label)"
            :aria-labelledby="subjectLabel ? subjectId : undefined"
            popover="auto"
            ref="menuRef"
            @toggle="open = toggleOpened($event)"
            @keydown="onMenuKeydown"
            @click="onMenuClick"
        >
            <div
                v-if="subjectLabel"
                class="dropdown-menu-subject"
                :id="subjectId"
                role="none"
            >
                {{ subjectLabel }}
            </div>
            <slot />
        </div>
    </div>
</template>
