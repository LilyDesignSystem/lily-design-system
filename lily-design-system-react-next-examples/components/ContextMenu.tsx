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
//   children — ReactNode, required. Menu item content (should include role="menuitem" elements).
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
//   - Focus is automatically moved to the first menuitem when opened via useEffect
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

import React, { useEffect, useId, useRef } from "react";

import { ownItems, popupMenuKeydown } from "./menu-keys";
import { popoverSupported, usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";
import { keepOpenThroughOpeningRelease } from "./context-menu-release";

import { choseItem, currentFocus, returnFocus, watchOutside } from "./menu-popup";

export interface ContextMenuProps {
    className?: string;
    /** Accessible name for the context menu. */
    label: string;
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .context-menu-subject, that names the menu (aria-labelledby). */
    subjectLabel?: string;
    /** Whether the menu is visible. Bindable for two-way control. */
    open?: boolean;
    /** Menu item content rendered inside the menu list. */
    children: React.ReactNode;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    [key: string]: unknown;
}

export default function ContextMenu({
    className = "",
    label,
    subjectLabel,
    open = false,
    onChange,
    onKeyDown,
    onClick,
    children,
    ...restProps
}: ContextMenuProps) {
    const subjectId = `context-menu-subject-${useId()}`;
    warnMissingName(
        "ContextMenu",
        label || subjectLabel,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const menuRef = useRef<HTMLDivElement>(null);
    // popover="auto" with no declarative trigger (a right-click or long-press opens it): `open` shows it with
    // showPopover() in the top layer; Escape and light dismiss come from the browser and are reported through
    // onChange. Positioning at the pointer stays the consumer's CSS.
    usePopoverState(menuRef, open, onChange);

    // A right-click's own release does not close the menu it opened (macOS fires contextmenu on the press; tasks.md
    // P75-T1). Watched only while the menu is open.
    useEffect(() => {
        if (open && menuRef.current) return keepOpenThroughOpeningRelease(menuRef.current);
    }, [open]);

    const opener = useRef<HTMLElement | null>(null);
    useEffect(() => {
        const menu = menuRef.current;
        if (!menu || !open) {
            opener.current = null;
            return;
        }
        const focused = currentFocus(menu);
        if (!menu.contains(focused)) opener.current = focused;
        (ownItems(menu)[0] ?? menu).focus();
    }, [open]);

    useEffect(() => {
        const menu = menuRef.current;
        if (open && menu && !popoverSupported(menu))
            return watchOutside(menu, () => onChange?.(false));
    }, [open, onChange]);

    function close() {
        const menu = menuRef.current;
        if (menu && !popoverSupported(menu)) returnFocus(menu, opener.current);
        onChange?.(false);
    }

    function onMenuClick(event: React.MouseEvent<HTMLDivElement>) {
        onClick?.(event);
        if (open && !event.defaultPrevented && choseItem(event.nativeEvent, event.currentTarget))
            close();
    }

    // Tab continues from the opener after the popup closes.
    function leave() {
        if (menuRef.current && popoverSupported(menuRef.current)) menuRef.current.hidePopover();
        else close();
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        onKeyDown?.(event);
        if (open && !event.defaultPrevented)
            popupMenuKeydown(event.nativeEvent, event.currentTarget, close, leave);
    }

    return (
        <div
            className={`context-menu ${className}`}
            role="menu"
            tabIndex={-1}
            aria-label={subjectLabel ? undefined : label}
            aria-labelledby={subjectLabel ? subjectId : undefined}
            popover="auto"
            ref={menuRef}
            onKeyDown={handleKeyDown}
            onClick={onMenuClick}
            {...restProps}
        >
            {subjectLabel ? (
                <div
                    className="context-menu-subject"
                    id={subjectId}
                    role="none"
                >
                    {subjectLabel}
                </div>
            ) : null}
            {children}
        </div>
    );
}
