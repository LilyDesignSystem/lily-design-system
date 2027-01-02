// ContextMenu component
//
// A headless context menu that displays a list of actions relevant to the current
// context, typically triggered by a right-click or long-press. When opened, focus
// moves to the first menu item automatically. Arrow keys navigate between items
// with wrapping, and Escape closes the menu. Consumers trigger opening externally
// and provide role="menuitem" children. Used with ContextMenuItem children.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the context menu via aria-label.
//   open — boolean, default false. Whether the menu is visible; bindable for two-way control.
//   children — JSX.Element, required. Menu item content (should include role="menuitem" elements).
//   ...restProps — additional HTML attributes spread onto the menu <div>.
//
// Syntax:
//   <ContextMenu label="Actions" open={open} onChange={setOpen}>
//     <ContextMenuItem>Cut</ContextMenuItem>
//   </ContextMenu>
//
// Examples:
//
//   <ContextMenu label="Actions" open={open} onChange={setOpen}>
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
//   - Tab / Shift+Tab: closes the menu; focus goes on from what opened it
//   - A letter: moves to the next item that starts with it. Disabled and hidden items are skipped
//
// Accessibility:
//   - role="menu" identifies the container as a menu widget
//   - aria-label provides an accessible name for the menu
//   - Focus is automatically moved to the first menuitem when opened, by a createEffect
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

import type { JSX } from "@solidjs/web";
import { omit, createEffect, createUniqueId } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { ownItems, popupMenuKeydown } from "./menu-keys";
import { popoverSupported, usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";
import { keepOpenThroughOpeningRelease } from "./context-menu-release";

const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

export interface ContextMenuProps {
    class?: string;
    /** Accessible name for the context menu. */
    label: string;
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .context-menu-subject, that names the menu (aria-labelledby). */
    subjectLabel?: string;
    /** Whether the menu is visible. Bindable for two-way control. */
    open?: boolean;
    /** Menu item content rendered inside the menu list. */
    children: JSX.Element;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function ContextMenu(props: ContextMenuProps) {
    const p = withDefaults({ class: "" as const, open: false }, props);
    const restProps = omit(p, "class", "label", "subjectLabel", "open", "onChange", "children");
    const subjectId = `context-menu-subject-${createUniqueId()}`;
    warnMissingName(
        "ContextMenu",
        p.label || p.subjectLabel,
        p["aria-label"],
        p["aria-labelledby"],
    );
    const menuRef: { current: HTMLDivElement | null } = { current: null };
    // popover="auto" with no declarative trigger (a right-click or long-press opens it): `open` shows it with
    // showPopover() in the top layer; Escape and light dismiss come from the browser and are reported through
    // p.onChange. Positioning at the pointer stays the consumer's CSS.
    usePopoverState(
        menuRef,
        () => p.open,
        () => p.onChange,
    );

    // A right-click's own release does not close the menu it opened (macOS fires contextmenu on the press; tasks.md
    // P75-T1). Watched only while the menu is open.
    createEffect(
        followed(() => p.open),
        (isOpen) => {
            if (isOpen && menuRef.current) return keepOpenThroughOpeningRelease(menuRef.current);
        },
    );

    // When the menu opens, focus moves to its first usable item (WAI-ARIA menu pattern), so the arrow keys work at once.
    createEffect(
        followed(() => p.open),
        (isOpen) => {
            if (isOpen && menuRef.current)
                (ownItems(menuRef.current)[0] ?? menuRef.current).focus();
        },
    );

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a). The browser hands focus back to the opener.
    function onMenuClick(event: MouseEvent) {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (item && item.getAttribute("aria-disabled") !== "true") p.onChange?.(false);
    }
    // Tab closes the menu first: the browser hands focus back to what had it, and its own Tab goes on from there.
    function leave() {
        if (menuRef.current && popoverSupported(menuRef.current)) menuRef.current.hidePopover();
        else p.onChange?.(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
        if (menuRef.current)
            popupMenuKeydown(event, menuRef.current, () => p.onChange?.(false), leave);
    }

    return (
        <div
            class={`context-menu ${p.class}`}
            role="menu"
            tabindex={-1}
            aria-label={p.subjectLabel ? undefined : p.label}
            aria-labelledby={p.subjectLabel ? subjectId : undefined}
            popover="auto"
            ref={(el) => (menuRef.current = el)}
            onKeyDown={handleKeyDown}
            onClick={onMenuClick}
            {...restProps}
        >
            {p.subjectLabel ? (
                <div
                    class="context-menu-subject"
                    id={subjectId}
                    role="none"
                >
                    {p.subjectLabel}
                </div>
            ) : null}
            {p.children}
        </div>
    );
}
