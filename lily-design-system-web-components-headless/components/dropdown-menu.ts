// DropdownMenu component
//
// A menu that opens below a trigger button: a <div> wrapper containing a
// <button> trigger and a <div role="menu"> panel. The custom element
// stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName) since <div> has no native behaviour
// worth preserving as a separate element. Bindable on `open`.
//
// Attributes:
//   label — REQUIRED. Accessible name for the menu button; also displayed
//     as the button's visible text (per the canonical contract).
//   open — presence-based boolean; bindable.
//   ...rest — spread onto the outer wrapper.
//
// Keyboard:
//   Enter/Space on the button — toggles the menu open/closed (native
//     <button> behaviour)
//   ArrowDown — move focus to the next menu item (wraps to first)
//   ArrowUp — move focus to the previous menu item (wraps to last)
//   Home — move focus to the first menu item
//   End — move focus to the last menu item
//   Escape — close the menu and, while focus is in it, return focus to the trigger button, firing
//     a bubbling, composed "lily-close" CustomEvent (matching Dialog's
//     contract in this catalog)
//
// Accessibility: focus is automatically moved to the first [role=menuitem]
// when the menu transitions to open.
//
// References:
//   - components/dropdown-menu/index.md (canonical contract)
//   - WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
//   - WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
//   - WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

import { applySelfClassName, moveChildrenInto, nextId } from "../lib/dom-utils.js";

/** Keep one non-interactive first part, .dropdown-menu-subject, holding `subject-label`, and name the menu by it. */
function syncSubject(
    menu: HTMLElement,
    text: string | null,
    id: string,
    label: string | null,
): void {
    let subject = menu.querySelector<HTMLElement>(":scope > .dropdown-menu-subject");
    if (!text) {
        subject?.remove();
        menu.removeAttribute("aria-labelledby");
        if (label !== null) menu.setAttribute("aria-label", label);
        return;
    }
    if (!subject) {
        subject = document.createElement("div");
        subject.className = "dropdown-menu-subject";
        subject.id = id;
        subject.setAttribute("role", "none");
        menu.prepend(subject);
    }
    subject.textContent = text;
    menu.removeAttribute("aria-label");
    menu.setAttribute("aria-labelledby", subject.id);
}

import { popoverSupported, syncPopover, toggleOpened } from "./popover.js";

const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

export class DropdownMenu extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "subject-label", "open"];
    }

    #built = false;
    #wasOpen = false;
    #button: HTMLButtonElement | null = null;
    #menu: HTMLDivElement | null = null;
    #menuId = nextId("lily-dropdown-menu");
    // Content from a child marked slot="trigger": an icon or an endonym with its own lang (tasks.md P85-T8).
    #customTrigger = false;
    // Where focus goes when the menu opens (tasks.md P85-T8): "first" is the checked item, or else the first.
    #openFocus: "first" | "last" | "menu" = "first";

    connectedCallback(): void {
        if (!this.#built) {
            this.#built = true;
            applySelfClassName(this, "dropdown-menu");

            const button = document.createElement("button");
            button.type = "button";
            button.className = "dropdown-menu-trigger";
            const trigger = this.querySelector<HTMLElement>(':scope > [slot="trigger"]');
            if (trigger) {
                trigger.removeAttribute("slot");
                button.appendChild(trigger);
                this.#customTrigger = true;
            }
            button.addEventListener("keydown", this.#onTriggerKeydown);
            // popover="auto" (tasks.md P18-T11): command="toggle-popover" opens and closes the menu, Escape and light
            // dismiss come from the browser, and the toggle event writes `open` back. Without the API the click
            // toggles `open` and syncPopover sets `hidden`.
            button.setAttribute("aria-controls", this.#menuId);
            button.setAttribute("command", "toggle-popover");
            button.setAttribute("commandfor", this.#menuId);
            button.setAttribute("popovertarget", this.#menuId);
            button.addEventListener("click", this.#onToggle);

            const menu = document.createElement("div");
            menu.id = this.#menuId;
            menu.className = "dropdown-menu-popup";
            menu.setAttribute("role", "menu");
            // A pointer opening focuses the menu itself, which is not a tab stop (tasks.md P85-T8).
            menu.tabIndex = -1;
            menu.setAttribute("popover", "auto");
            menu.addEventListener("keydown", this.#onKeydown);
            menu.addEventListener("click", this.#onMenuClick);
            menu.addEventListener("toggle", this.#onPopoverToggle);

            moveChildrenInto(this, menu);
            this.appendChild(button);
            this.appendChild(menu);
            this.#button = button;
            this.#menu = menu;
        }
        this.#sync();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        const button = this.#button;
        const menu = this.#menu;
        if (!button || !menu) return;

        const label = this.getAttribute("label") ?? "";
        button.setAttribute("aria-haspopup", "true");
        button.setAttribute("aria-label", label);
        if (!this.#customTrigger) button.textContent = label;
        menu.setAttribute("aria-label", label);
        // subject-label: whose record or what the menu acts on; a non-interactive first part that names the menu.
        syncSubject(menu, this.getAttribute("subject-label"), `${this.#menuId}-subject`, label);

        const open = this.hasAttribute("open");
        button.setAttribute("aria-expanded", open ? "true" : "false");
        syncPopover(menu, open);

        if (open && !this.#wasOpen) {
            const items = this.#items();
            const target =
                this.#openFocus === "menu"
                    ? menu
                    : this.#openFocus === "last"
                      ? items[items.length - 1]
                      : (items.find((item) => item.getAttribute("aria-checked") === "true") ??
                        items[0]);
            target?.focus();
            this.#openFocus = "first";
        }
        this.#wasOpen = open;
    }

    #items(): HTMLElement[] {
        return Array.from(this.#menu?.querySelectorAll<HTMLElement>(ITEMS) ?? []);
    }

    // Enter, Space and ArrowDown open on the checked or first item, ArrowUp on the last (APG menu button).
    #onTriggerKeydown = (event: KeyboardEvent): void => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") this.#openFocus = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            this.#openFocus = event.key === "ArrowDown" ? "first" : "last";
            if (!this.hasAttribute("open")) this.setAttribute("open", "");
        }
    };

    #onToggle = (event: MouseEvent): void => {
        // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
        if (event.detail > 0) this.#openFocus = "menu";
        if (this.#menu && !popoverSupported(this.#menu)) this.toggleAttribute("open");
    };

    #onPopoverToggle = (event: Event): void => {
        this.toggleAttribute("open", toggleOpened(event));
    };

    // Closing puts focus back on the trigger while it is still in the menu (APG menu button), then fires lily-close.
    // Focus an item's action moved elsewhere, such as a dialog it opened, stays there (tasks.md P96-T26, P96-T35).
    #close(): void {
        if (this.#menu?.contains(document.activeElement)) this.#button?.focus();
        this.removeAttribute("open");
        this.dispatchEvent(new CustomEvent("lily-close", { bubbles: true, composed: true }));
    }

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a).
    #onMenuClick = (event: MouseEvent): void => {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (!item || item.getAttribute("aria-disabled") === "true") return;
        this.#close();
    };

    #onKeydown = (event: KeyboardEvent): void => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const items = this.#items();
        const current = document.activeElement as HTMLElement | null;
        const index = current ? items.indexOf(current) : -1;

        switch (event.key) {
            case "ArrowDown": {
                event.preventDefault();
                items[index < items.length - 1 ? index + 1 : 0]?.focus();
                break;
            }
            case "ArrowUp": {
                event.preventDefault();
                items[index > 0 ? index - 1 : items.length - 1]?.focus();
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
                // APG menu button: Enter (and Space) activate the focused item and close the menu (tasks.md P75-T2a). The items
                // are role="menuitem" elements, not buttons, so the key does nothing by itself.
                if (index === -1 || !current) break;
                event.preventDefault();
                current.click();
                break;
            }
            case "Escape": {
                event.preventDefault();
                this.#close();
                break;
            }
        }
    };
}
