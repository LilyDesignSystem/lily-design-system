// DropdownMenu component
//
// A dropdown menu triggered by a button that reveals a list of actions or
// options. Combines a toggle button with a conditionally rendered menu panel.
// When the menu opens, focus moves automatically to the first menu item.
// Common use cases include action menus, settings menus, and context-sensitive
// option lists.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the menu button; also displayed as button text.
//   open — boolean, default false. Whether the menu is visible; bindable.
//   trigger — JSX.Element, optional. The trigger button's content (an icon, an endonym with its own lang); label still names it.
//   children — JSX.Element, required. Menu items, each should have role="menuitem" and tabindex="-1".
//   ...restProps — additional HTML attributes spread onto the outer wrapper <div>.
//
// Syntax:
//   <DropdownMenu label="Options" open={open} onChange={setOpen}>
//     <li role="menuitem" tabindex="-1">Action</li>
//   </DropdownMenu>
//
// Examples:
//
//   <DropdownMenu label="Options" open={open} onChange={setOpen}>
//     <li role="menuitem" tabindex="-1">Edit</li>
//     <li role="menuitem" tabindex="-1">Duplicate</li>
//     <li role="menuitem" tabindex="-1">Delete</li>
//   </DropdownMenu>
//
//
//   <DropdownMenu label="Actions" open={menuOpen} onChange={setMenuOpen}>
//     <li role="menuitem" tabindex="-1" onClick={() => handleAction('edit')}>Edit</li>
//     <li role="menuitem" tabindex="-1" onClick={() => handleAction('delete')}>Delete</li>
//   </DropdownMenu>
//
// Keyboard (opening focus policy, tasks.md P85-T8, APG menu button):
//   - Enter/Space/ArrowDown on button: opens the menu on its checked item, or its first
//   - ArrowUp on button: opens the menu on its last item
//   - A pointer opening focuses the menu itself, so no item shows a focus ring; the arrow keys then move to an item
//   - ArrowDown: moves focus to the next menu item (wraps to first)
//   - ArrowUp: moves focus to the previous menu item (wraps to last)
//   - Home: moves focus to the first menu item
//   - End: moves focus to the last menu item
//   - Escape: closes the menu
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
//   - Auto-focuses first menuitem on open, by a createEffect
//   - Menu items discovered dynamically via querySelectorAll("[role='menuitem']")
//   - Arrow navigation wraps around from last to first and vice versa
//
// References:
//   - WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
//   - WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
//   - WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

import type { JSX } from "@solidjs/web";
import { omit, createEffect, createSignal, createUniqueId } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { popoverSupported, usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";

export interface DropdownMenuProps {
    class?: string;
    /** Accessible name for the menu button. */
    label: string;
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .dropdown-menu-subject, that names the menu (aria-labelledby). */
    subjectLabel?: string;
    /** Whether the menu is open. Bindable. */
    open?: boolean;
    /**
     * The trigger button's content: an icon, a visually hidden label, or an endonym with its own `lang`
     * (tasks.md P85-T8). `label` still names the button.
     */
    trigger?: JSX.Element;
    /** Menu items. */
    children: JSX.Element;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function DropdownMenu(props: DropdownMenuProps) {
    const p = withDefaults({ class: "" as const, open: false }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "subjectLabel",
        "open",
        "onChange",
        "trigger",
        "children",
    );
    warnMissingName("DropdownMenu", p.label, p["aria-label"], p["aria-labelledby"]);
    const reactId = createUniqueId();
    const menuId = () => `dropdown-menu-${reactId}`;
    const subjectId = () => `dropdown-menu-subject-${reactId}`;
    const [open, setOpen] = createSignal(() => p.open);
    const menuRef: { current: HTMLDivElement | null } = { current: null };
    const triggerRef: { current: HTMLButtonElement | null } = { current: null };

    function change(value: boolean) {
        setOpen(value);
        p.onChange?.(value);
    }
    // popover="auto": the trigger's command="toggle-popover" opens and closes the menu, and Escape and light dismiss
    // come from the browser; the toggle event reports each change. Without the API the click toggles and `hidden`
    // shows or hides the menu.
    usePopoverState(menuRef, open, () => change);

    const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";
    // Where focus goes when the menu opens (tasks.md P85-T8): "first" is the checked item, or else the first.
    const openFocus = { current: "first" as "first" | "last" | "menu" };
    function focusOnOpen() {
        const menu = menuRef.current;
        if (!menu) return;
        const items = Array.from(menu.querySelectorAll<HTMLElement>(ITEMS));
        const target =
            openFocus.current === "menu"
                ? menu
                : openFocus.current === "last"
                  ? items[items.length - 1]
                  : (items.find((item) => item.getAttribute("aria-checked") === "true") ??
                    items[0]);
        target?.focus();
        openFocus.current = "first";
    }

    // When the menu opens, focus moves into it (WAI-ARIA menu button), so the arrow keys work at once.
    createEffect(open, (isOpen) => {
        if (isOpen) focusOnOpen();
    });

    function onTriggerKeydown(event: KeyboardEvent) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") openFocus.current = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openFocus.current = event.key === "ArrowDown" ? "first" : "last";
            if (open()) return;
            if (menuRef.current && popoverSupported(menuRef.current)) menuRef.current.showPopover();
            else change(true);
        }
    }

    function toggleMenu(event: MouseEvent) {
        // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
        if (event.detail > 0) openFocus.current = "menu";
        if (menuRef.current && !popoverSupported(menuRef.current)) change(!open());
    }

    // Closing puts focus back on the trigger while it is still in the menu (APG menu button). The browser's own return
    // goes to whatever had focus before the menu opened, and in WebKit, which never focuses a clicked button, that is
    // nothing: focus stayed on the closed menu (tasks.md P96-T26, P96-T35). Focus an item's action moved elsewhere stays.
    function close() {
        if (menuRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
        change(false);
    }

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a).
    function onMenuClick(event: MouseEvent) {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (item && item.getAttribute("aria-disabled") !== "true") close();
    }
    function onMenuKeydown(event: KeyboardEvent) {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (!menuRef.current) return;
        const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>(ITEMS));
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
                close();
                break;
            }
        }
    }

    return (
        <div
            class={`dropdown-menu ${p.class}`}
            {...restProps}
        >
            <button
                ref={(el) => (triggerRef.current = el)}
                type="button"
                class="dropdown-menu-trigger"
                aria-haspopup="true"
                aria-expanded={attr(open())}
                aria-label={p.label}
                aria-controls={menuId()}
                popovertarget={menuId()}
                {...{ command: "toggle-popover", commandfor: menuId() }}
                onClick={toggleMenu}
                onKeyDown={onTriggerKeydown}
            >
                {p.trigger ?? p.label}
            </button>
            <div
                id={menuId()}
                class="dropdown-menu-popup"
                role="menu"
                aria-label={p.subjectLabel ? undefined : p.label}
                aria-labelledby={p.subjectLabel ? subjectId() : undefined}
                tabindex={-1}
                popover="auto"
                ref={(el) => (menuRef.current = el)}
                onKeyDown={onMenuKeydown}
                onClick={onMenuClick}
            >
                {p.subjectLabel ? (
                    <div
                        class="dropdown-menu-subject"
                        id={subjectId()}
                        role="none"
                    >
                        {p.subjectLabel}
                    </div>
                ) : null}
                {p.children}
            </div>
        </div>
    );
}
