// ContextMenu component
//
// A menu that appears on right-click or long-press: a <div role="menu">,
// shown/hidden via its own `open` attribute (bindable —
// `el.toggleAttribute("open")` works both ways, matching Dialog's `open`
// idiom in this catalog). The custom element stands in for the wrapper div
// directly (see lib/dom-utils.applySelfClassName). The consumer triggers
// opening externally (e.g. via a contextmenu event handler) and supplies
// role="menuitem" children (ContextMenuItem).
//
// Attributes:
//   label — REQUIRED. Accessible name for the menu, via aria-label.
//   open — presence-based boolean; bindable. Absent by default (starts
//     hidden).
//   ...rest — spread onto the container.
//
// Keyboard:
//   ArrowDown — move focus to the next menu item (wraps to first)
//   ArrowUp — move focus to the previous menu item (wraps to last)
//   Home — move focus to the first menu item
//   End — move focus to the last menu item
//   Escape — close the menu (removes `open`) and fire a bubbling, composed
//     "lily-close" CustomEvent, matching Dialog/TourList's contract in
//     this catalog.
//
// Accessibility: focus is automatically moved to the first [role=menuitem]
// when the menu transitions to open.
//
// References:
//   - components/context-menu/index.md (canonical contract)
//   - WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/

import { applySelfClassName, nextId } from "../lib/dom-utils.js";
import { ownItems, popupMenuKeydown } from "../lib/menu-keys.js";
import { syncPopover, toggleOpened } from "./popover.js";
import { keepOpenThroughOpeningRelease } from "../lib/context-menu-release.js";

/** Keep one non-interactive first part, .context-menu-subject, holding `subject-label`, and name the menu by it. */
function syncSubject(
    menu: HTMLElement,
    text: string | null,
    id: string,
    label: string | null,
): void {
    let subject = menu.querySelector<HTMLElement>(":scope > .context-menu-subject");
    if (!text) {
        subject?.remove();
        menu.removeAttribute("aria-labelledby");
        if (label !== null) menu.setAttribute("aria-label", label);
        return;
    }
    if (!subject) {
        subject = document.createElement("div");
        subject.className = "context-menu-subject";
        subject.id = id;
        subject.setAttribute("role", "none");
        menu.prepend(subject);
    }
    subject.textContent = text;
    menu.removeAttribute("aria-label");
    menu.setAttribute("aria-labelledby", subject.id);
}

const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

export class ContextMenu extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "subject-label", "open"];
    }

    #built = false;
    #wasOpen = false;
    // Undoes the close a right-click's own release causes while the menu is open (tasks.md P75-T1).
    #stopReleaseWatch: (() => void) | null = null;
    #subjectId = nextId("lily-context-menu-subject");

    connectedCallback(): void {
        if (!this.#built) {
            this.#built = true;
            applySelfClassName(this, "context-menu");
            this.setAttribute("role", "menu");
            // Not a tab stop, but focusable: it takes focus when no item can be used (tasks.md P85-T17).
            if (!this.hasAttribute("tabindex")) this.tabIndex = -1;
            // popover="auto" with no declarative trigger (a right-click or long-press opens it, tasks.md P18-T11):
            // `open` shows it with showPopover() in the top layer; Escape and light dismiss come from the browser and
            // the toggle event writes `open` back. Positioning at the pointer stays the consumer's CSS.
            this.setAttribute("popover", "auto");
            this.addEventListener("keydown", this.#onKeydown);
            this.addEventListener("click", this.#onMenuClick);
            this.addEventListener("toggle", this.#onPopoverToggle);
        }
        this.#sync();
    }

    disconnectedCallback(): void {
        this.#stopWatching();
        this.#wasOpen = false;
    }

    #stopWatching(): void {
        this.#stopReleaseWatch?.();
        this.#stopReleaseWatch = null;
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        if (!this.#built) return;
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
        // subject-label: whose record or what the menu acts on; a non-interactive first part that names the menu.
        syncSubject(this, this.getAttribute("subject-label"), this.#subjectId, label);
        const open = this.hasAttribute("open");
        syncPopover(this, open);
        if (open && !this.#wasOpen) {
            this.#stopReleaseWatch = keepOpenThroughOpeningRelease(this);
            (ownItems(this)[0] ?? this).focus();
        }
        if (!open && this.#wasOpen) this.#stopWatching();
        this.#wasOpen = open;
    }

    #onPopoverToggle = (event: Event): void => {
        // The menu's own items fire no toggle events, so this is the menu itself.
        if (event.target === this) this.toggleAttribute("open", toggleOpened(event));
    };

    // Escape, a chosen item, and Tab, whose own move goes on from what had focus before the menu (tasks.md P87-T16).
    #close = (): void => {
        this.removeAttribute("open");
        this.dispatchEvent(new CustomEvent("lily-close", { bubbles: true, composed: true }));
    };

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a). The browser hands focus back.
    #onMenuClick = (event: MouseEvent): void => {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (!item || item.getAttribute("aria-disabled") === "true") return;
        this.#close();
    };

    #onKeydown = (event: KeyboardEvent): void => {
        popupMenuKeydown(event, this, this.#close, this.#close);
    };
}
