<script setup lang="ts">
// ContextMenu component
//
// A headless context menu that displays a list of actions relevant to the current
// context, typically triggered by a right-click or long-press. When opened, focus
// moves to the first menu item automatically. Arrow keys navigate between items
// with wrapping, and Escape closes the menu. Consumers trigger opening externally
// and provide role="menuitem" children. Used with ContextMenuItem children.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the context menu via aria-label.
//   open — boolean, default false. Whether the menu is visible; bindable for two-way control.
//   default slot. Menu item content (should include role="menuitem" elements).
//   ...restProps — additional HTML attributes spread onto the menu <div>.
//
// Syntax:
//   <ContextMenu label="Actions" v-model:open>
//     <ContextMenuItem>Cut</ContextMenuItem>
//   </ContextMenu>
//
// Examples:
//   <!-- Context menu with multiple actions -->
//   <ContextMenu label="Actions" v-model:open>
//     <li role="menuitem" tabindex="-1">Cut</li>
//     <li role="menuitem" tabindex="-1">Copy</li>
//     <li role="menuitem" tabindex="-1">Paste</li>
//   </ContextMenu>
//
// Keyboard:
//   - ArrowDown: Move focus to the next menu item (wraps to first)
//   - ArrowUp: Move focus to the previous menu item (wraps to last)
//   - Home: Move focus to the first menu item
//   - End: Move focus to the last menu item
//   - Escape: Close the menu
//
// Accessibility:
//   - role="menu" identifies the container as a menu widget
//   - aria-label provides an accessible name for the menu
//   - Focus is automatically moved to the first menuitem when opened via $effect
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//   - All menu item content is provided by consumers through children
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Compound component: use with ContextMenuItem for individual entries
//   - Consumer triggers opening externally (e.g., via contextmenu event handler)
//
// References:
//   - WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/

import { ref, useId, watchEffect, useAttrs } from "vue";
import { toggleOpened, usePopoverState } from "./popover";
import { warnMissingName } from "./dev-warning";
import { keepOpenThroughOpeningRelease } from "./context-menu-release";

const props = defineProps<{
    /** Accessible name for the context menu. */
    label: string;
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .context-menu-subject, that names the menu (aria-labelledby). */
    subjectLabel?: string;
}>();

const subjectId = `context-menu-subject-${useId()}`;

warnMissingName(
    "ContextMenu",
    props.label || props.subjectLabel,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const open = defineModel<boolean>("open", { default: false });

const menuRef = ref<HTMLElement | undefined>(undefined);

// popover="auto" with no declarative trigger (a right-click or long-press opens it): `open` shows it with
// showPopover() in the top layer; Escape and light dismiss come from the browser and @toggle writes `open` back.
// Positioning at the pointer stays the consumer's CSS.
usePopoverState(menuRef, open);

// A chosen item closes the menu, by pointer or key (tasks.md P75-T2a). The browser hands focus back to the opener.
function onMenuClick(event: MouseEvent) {
    const item = (event.target as Element | null)?.closest?.("[role='menuitem']");
    if (item && item.getAttribute("aria-disabled") !== "true") open.value = false;
}
function onkeydown(event: KeyboardEvent) {
    // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!menuRef.value) return;
    const items = Array.from(menuRef.value.querySelectorAll<HTMLElement>("[role='menuitem']"));
    const current = document.activeElement as HTMLElement;
    const index = items.indexOf(current);

    switch (event.key) {
        case "ArrowDown": {
            event.preventDefault();
            const next = index < items.length - 1 ? index + 1 : 0;
            items[next]?.focus();
            break;
        }
        case "ArrowUp": {
            event.preventDefault();
            const prev = index > 0 ? index - 1 : items.length - 1;
            items[prev]?.focus();
            break;
        }
        case "Home": {
            event.preventDefault();
            items[0]?.focus();
            break;
        }
        case "End": {
            event.preventDefault();
            items[items.length - 1]?.focus();
            break;
        }
        case "Enter":
        case " ": {
            // APG menu button: Enter (and Space) activate the focused item and close the menu, and focus goes back to
            // what opened it (tasks.md P75-T2a). The items are role="menuitem" elements, not buttons, so the key does
            // nothing by itself.
            if (index === -1) break;
            event.preventDefault();
            current.click();
            break;
        }
        case "Escape": {
            event.preventDefault();
            open.value = false;
            break;
        }
    }
}

// A right-click's own release does not close the menu it opened (macOS fires contextmenu on the press; tasks.md P75-T1).
// Watched only while the menu is open.
watchEffect((onCleanup) => {
    if (open.value && menuRef.value) onCleanup(keepOpenThroughOpeningRelease(menuRef.value));
});

watchEffect(() => {
    if (open.value && menuRef.value) {
        const firstItem = menuRef.value.querySelector<HTMLElement>("[role='menuitem']");
        firstItem?.focus();
    }
});
</script>

<template>
    <div
        class="context-menu"
        role="menu"
        :aria-label="subjectLabel ? undefined : label"
        :aria-labelledby="subjectLabel ? subjectId : undefined"
        popover="auto"
        ref="menuRef"
        @toggle="open = toggleOpened($event)"
        @keydown="onkeydown"
        @click="onMenuClick"
    >
        <div
            v-if="subjectLabel"
            class="context-menu-subject"
            :id="subjectId"
            role="none"
        >
            {{ subjectLabel }}
        </div>
        <slot />
    </div>
</template>
