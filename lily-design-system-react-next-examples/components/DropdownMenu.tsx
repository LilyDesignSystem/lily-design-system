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
//   trigger — ReactNode, optional. The trigger button's content (an icon, an endonym with its own lang); label still names it.
//   children — ReactNode, required. Menu items, each should have role="menuitem" and tabindex="-1".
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
//   - Auto-focuses first menuitem on open via useEffect
//   - Menu items discovered dynamically via querySelectorAll("[role='menuitem']")
//   - Arrow navigation wraps around from last to first and vice versa
//
// References:
//   - WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
//   - WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
//   - WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

import React, { useEffect, useId, useRef } from "react";
import { useFollowedProp } from "./followed-prop";

import { popoverSupported, usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";
import { ownItems, typeaheadTarget } from "./menu-keys";

/** showPopover's `source` option, newer than TypeScript's own DOM types. */
type SourcePopover = { showPopover(options: { source: HTMLElement | null }): void };
type DataAttributes = { [key: `data-${string}`]: unknown };

export interface DropdownMenuProps {
    className?: string;
    /** Accessible name for the menu button. */
    label: string;
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .dropdown-menu-subject, that names the menu (aria-labelledby). */
    subjectLabel?: string;
    /**
     * The menu's own name, when it differs from the button's: a trigger that shows the current value ("English") keeps
     * that text in its `label` ("Language: English", WCAG 2.5.3) while the menu is named "Language". Defaults to `label`;
     * `subjectLabel` wins over both (tasks.md P87-T16).
     */
    menuLabel?: string;
    /** Whether the menu is open. Bindable. */
    open?: boolean;
    /**
     * The trigger button's content: an icon, a visually hidden label, or an endonym with its own `lang`
     * (tasks.md P85-T8). `label` still names the button.
     */
    trigger?: React.ReactNode;
    /**
     * Where focus goes when Enter, Space or ArrowDown opens the menu: "checked", the checked radio or checkbox item, or
     * else the first; "first", always the first item, for a menu of actions followed by a group of choices (tasks.md P85-T8).
     */
    initialFocus?: "checked" | "first";
    /**
     * More attributes for the trigger button (.dropdown-menu-trigger): `disabled`, `data-*`, a class, or a style that sets
     * `anchorName` for CSS anchor positioning. Its class joins the hook; `onClick` and `onKeyDown` run after the
     * component's; the ARIA and popover attributes stay the component's (tasks.md P85-T8).
     */
    triggerAttributes?: React.ButtonHTMLAttributes<HTMLButtonElement> & DataAttributes;
    /**
     * More attributes for the popup (.dropdown-menu-popup), such as a style with `positionAnchor`. Its class joins the
     * hook; the role, ARIA, popover attributes and handlers stay the component's (tasks.md P85-T8).
     */
    popupAttributes?: React.HTMLAttributes<HTMLDivElement> & DataAttributes;
    /** Menu items. */
    children: React.ReactNode;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function DropdownMenu({
    className = "",
    label,
    subjectLabel,
    menuLabel,
    open: openProp = false,
    onChange,
    trigger,
    initialFocus = "checked",
    triggerAttributes,
    popupAttributes,
    children,
    ...restProps
}: DropdownMenuProps) {
    warnMissingName("DropdownMenu", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const reactId = useId();
    const menuId = `dropdown-menu-${reactId}`;
    const subjectId = `dropdown-menu-subject-${reactId}`;
    const [open, setOpen] = useFollowedProp(openProp, openProp);
    const menuRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    function change(value: boolean) {
        setOpen(value);
        onChange?.(value);
    }
    // popover="auto": the trigger's command="toggle-popover" opens and closes the menu, and Escape and light dismiss
    // come from the browser; the toggle event reports each change. Without the API the click toggles and `hidden`
    // shows or hides the menu.
    usePopoverState(menuRef, open, change);

    const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";
    // Where focus goes when the menu opens (tasks.md P85-T8): "first" is the checked item, or else the first.
    const openFocus = useRef<"first" | "last" | "menu">("first");
    function focusOnOpen() {
        const menu = menuRef.current;
        if (!menu) return;
        // The usable items: the menu's own, not a nested submenu's, and not disabled, hidden or inert. With none, focus
        // stays on the menu itself, and Escape still closes it.
        const items = ownItems(menu);
        const target =
            openFocus.current === "menu" || items.length === 0
                ? menu
                : openFocus.current === "last"
                  ? items[items.length - 1]
                  : (initialFocus === "checked" &&
                        items.find((item) => item.getAttribute("aria-checked") === "true")) ||
                    items[0];
        target.focus();
        openFocus.current = "first";
    }

    // When the menu opens, focus moves into it (WAI-ARIA menu button), so the arrow keys work at once.
    useEffect(() => {
        if (open) focusOnOpen();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    function onTriggerKeydown(event: React.KeyboardEvent) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") openFocus.current = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openFocus.current = event.key === "ArrowDown" ? "first" : "last";
            if (open) return;
            // `source` makes the trigger the popup's implicit anchor, as a click through commandfor does, so CSS anchor
            // positioning puts an ArrowDown opening under the button too. A browser without the option ignores it.
            if (menuRef.current && popoverSupported(menuRef.current))
                (menuRef.current as SourcePopover).showPopover({ source: triggerRef.current });
            else change(true);
        }
    }

    function toggleMenu(event: React.MouseEvent) {
        // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
        if (event.detail > 0) openFocus.current = "menu";
        if (menuRef.current && !popoverSupported(menuRef.current)) change(!open);
    }

    // Closing puts focus back on the trigger while it is still in the menu (APG menu button). The browser's own return
    // goes to whatever had focus before the menu opened, and in WebKit, which never focuses a clicked button, that is
    // nothing: focus stayed on the closed menu (tasks.md P96-T26, P96-T35). Focus an item's action moved elsewhere stays.
    function close() {
        if (menuRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
        change(false);
    }

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a).
    function onMenuClick(event: React.MouseEvent) {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (item && item.getAttribute("aria-disabled") !== "true") close();
    }

    function onMenuKeydown(event: React.KeyboardEvent) {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (!menuRef.current) return;
        const items = ownItems(menuRef.current);
        const current = document.activeElement as HTMLElement;
        const index = items.indexOf(current);

        switch (event.key) {
            case "Tab": {
                // APG menu button: Tab closes the menu and goes on from the button. Focus returns to the trigger first,
                // then the browser's own Tab moves it, so it lands after the button (or before it, with Shift) and never
                // on the page's first control (tasks.md P87-T16).
                triggerRef.current?.focus();
                if (popoverSupported(menuRef.current)) menuRef.current.hidePopover();
                else change(false);
                break;
            }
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
                // nothing by itself. A disabled item is never clicked: it has no native disabled to stop its onClick.
                if (current.matches(ITEMS) && current.closest('[role="menu"]') === menuRef.current)
                    event.preventDefault();
                if (index === -1) break;
                current.click();
                break;
            }
            case "Escape": {
                event.preventDefault();
                close();
                break;
            }
            default: {
                // APG type-ahead: a printable character moves to the next item whose name starts with it.
                const match = typeaheadTarget(items, current, event.nativeEvent);
                if (match) {
                    event.preventDefault();
                    match.focus();
                }
            }
        }
    }

    return (
        <div
            className={`dropdown-menu ${className}`}
            {...restProps}
        >
            <button
                {...triggerAttributes}
                ref={triggerRef}
                type="button"
                className={["dropdown-menu-trigger", triggerAttributes?.className]
                    .filter(Boolean)
                    .join(" ")}
                aria-haspopup="true"
                aria-expanded={open}
                aria-label={label}
                aria-controls={menuId}
                popoverTarget={menuId}
                {...{ command: "toggle-popover", commandfor: menuId }}
                onClick={(event) => {
                    toggleMenu(event);
                    triggerAttributes?.onClick?.(event);
                }}
                onKeyDown={(event) => {
                    onTriggerKeydown(event);
                    triggerAttributes?.onKeyDown?.(event);
                }}
            >
                {trigger ?? label}
            </button>
            <div
                {...popupAttributes}
                id={menuId}
                className={["dropdown-menu-popup", popupAttributes?.className]
                    .filter(Boolean)
                    .join(" ")}
                role="menu"
                aria-label={subjectLabel ? undefined : (menuLabel ?? label)}
                aria-labelledby={subjectLabel ? subjectId : undefined}
                tabIndex={-1}
                popover="auto"
                ref={menuRef}
                onKeyDown={onMenuKeydown}
                onClick={onMenuClick}
            >
                {subjectLabel ? (
                    <div
                        className="dropdown-menu-subject"
                        id={subjectId}
                        role="none"
                    >
                        {subjectLabel}
                    </div>
                ) : null}
                {children}
            </div>
        </div>
    );
}
