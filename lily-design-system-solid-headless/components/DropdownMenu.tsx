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
//   - Tab / Shift+Tab: closes the menu; focus goes on from what opened it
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
//   - Auto-focuses first menuitem on open, by a createEffect
//   - Menu items discovered dynamically via querySelectorAll("[role='menuitem']")
//   - Arrow navigation wraps around from last to first and vice versa
//
// References:
//   - WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
//   - WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
//   - WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

import type { JSX } from "@solidjs/web";
import { omit, createEffect, createSignal, createUniqueId, createMemo } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { ownItems, popupMenuKeydown } from "./menu-keys";
import { popoverSupported, usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";

/** showPopover's `source` option, newer than TypeScript's own DOM types. */
type SourcePopover = { showPopover(options: { source: HTMLElement | null | undefined }): void };
type DataAttributes = { [key: `data-${string}`]: unknown };
type PartHandler = ((event: Event) => void) | undefined;

export interface DropdownMenuProps {
    class?: string;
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
     * `anchor-name` for CSS anchor positioning. Its class joins the hook; `onClick` and `onKeyDown` run after the component's;
     * the ARIA and popover attributes stay the component's (tasks.md P85-T8).
     */
    triggerAttributes?: JSX.ButtonHTMLAttributes<HTMLButtonElement> & DataAttributes;
    /**
     * More attributes for the popup (.dropdown-menu-popup), such as a style with `position-anchor`. Its class joins the hook;
     * the role, ARIA and popover attributes stay the component's (tasks.md P85-T8).
     */
    popupAttributes?: JSX.HTMLAttributes<HTMLDivElement> & DataAttributes;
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
    const p = withDefaults(
        { class: "" as const, open: false, initialFocus: "checked" as const },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "subjectLabel",
        "menuLabel",
        "initialFocus",
        "triggerAttributes",
        "popupAttributes",
        "open",
        "onChange",
        "trigger",
        "children",
    );
    warnMissingName("DropdownMenu", p.label, p["aria-label"], p["aria-labelledby"]);
    const reactId = createUniqueId();
    const menuId = () => `dropdown-menu-${reactId}`;
    const subjectId = () => `dropdown-menu-subject-${reactId}`;
    const [open, setOpen] = createSignal(createMemo(() => p.open));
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
        const items = ownItems(menu);
        const target =
            openFocus.current === "menu" || items.length === 0
                ? menu
                : openFocus.current === "last"
                  ? items[items.length - 1]
                  : (p.initialFocus === "checked" &&
                        items.find((item) => item.getAttribute("aria-checked") === "true")) ||
                    items[0];
        target?.focus();
        openFocus.current = "first";
    }

    // When the menu opens, focus moves into it (WAI-ARIA menu button), so the arrow keys work at once.
    createEffect(followed(open), (isOpen) => {
        if (isOpen) focusOnOpen();
    });

    function onTriggerKeydown(event: KeyboardEvent) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") openFocus.current = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openFocus.current = event.key === "ArrowDown" ? "first" : "last";
            if (open()) return;
            // `source` makes the trigger the popup's anchor, as a click does, so an ArrowDown opening is placed under it too.
            if (menuRef.current && popoverSupported(menuRef.current))
                (menuRef.current as unknown as SourcePopover).showPopover({
                    source: triggerRef.current,
                });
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
    // Tab closes the menu and goes on from the trigger, after it or before it (APG menu button, tasks.md P87-T16).
    function leave() {
        triggerRef.current?.focus();
        if (menuRef.current && popoverSupported(menuRef.current)) menuRef.current.hidePopover();
        else change(false);
    }
    function onMenuKeydown(event: KeyboardEvent) {
        if (menuRef.current) popupMenuKeydown(event, menuRef.current, close, leave);
    }

    return (
        <div
            class={`dropdown-menu ${p.class}`}
            {...restProps}
        >
            <button
                {...p.triggerAttributes}
                ref={(el) => (triggerRef.current = el)}
                type="button"
                class={`dropdown-menu-trigger ${p.triggerAttributes?.class ?? ""}`.trim()}
                aria-haspopup="true"
                aria-expanded={attr(open())}
                aria-label={p.label}
                aria-controls={menuId()}
                popovertarget={menuId()}
                {...{ command: "toggle-popover", commandfor: menuId() }}
                onClick={(event) => {
                    toggleMenu(event);
                    (p.triggerAttributes?.onClick as PartHandler)?.(event);
                }}
                onKeyDown={(event) => {
                    onTriggerKeydown(event);
                    (p.triggerAttributes?.onKeyDown as PartHandler)?.(event);
                }}
            >
                {p.trigger ?? p.label}
            </button>
            <div
                {...p.popupAttributes}
                id={menuId()}
                class={`dropdown-menu-popup ${p.popupAttributes?.class ?? ""}`.trim()}
                role="menu"
                aria-label={p.subjectLabel ? undefined : (p.menuLabel ?? p.label)}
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
