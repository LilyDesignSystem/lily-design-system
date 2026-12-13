// The page script of popups-in-a-modal.html (tasks.md P76-T4), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. The dialog and the drawer follow the HTML headless library's dialog.html and drawer.html, the
// combobox is shared/combobox-client.js, the menu keys are shared/menu-keys.ts and the tooltip shared/tooltip-trigger.ts.
// Filtering the clinics and saying what was chosen are the page's.
import { initCombobox } from "../combobox-client.js";
import { attachMenu } from "../menu-keys.js";
import { autoInit as tooltips } from "../tooltip-trigger.js";

const status = document.querySelector(".popups-in-a-modal-status");

// A popover="auto" open inside takes the first Escape: the browser closes it, and the modal stays open (P76-T4a).
function popupTakesEscape(modal) {
    for (const popup of modal.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}

// dialog.html: showModal() opens it; Escape (keydown or the native cancel event) closes it, and the browser returns
// focus to the opener.
const dialog = document.querySelector("dialog.dialog");
const closeDialog = () => dialog.close();
dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !popupTakesEscape(dialog)) {
        e.preventDefault();
        closeDialog();
    }
});
dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialog();
});
document.getElementById("open-dialog").addEventListener("click", () => dialog.showModal());

// drawer.html: data-open is the source of truth; the drawer returns focus to its opener itself.
const drawer = document.querySelector("dialog.drawer");
let opener = null;
new MutationObserver(() => {
    if (drawer.getAttribute("data-open") === "true") {
        if (!drawer.open) {
            opener = document.activeElement;
            drawer.showModal();
        }
    } else {
        if (drawer.open) drawer.close();
        if (opener?.isConnected) opener.focus();
        opener = null;
    }
}).observe(drawer, { attributes: true, attributeFilter: ["data-open"] });
const dismissDrawer = () => drawer.setAttribute("data-open", "false");
drawer.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !popupTakesEscape(drawer)) {
        e.preventDefault();
        dismissDrawer();
    }
});
drawer.addEventListener("cancel", (e) => {
    e.preventDefault();
    dismissDrawer();
});
document
    .getElementById("open-drawer")
    .addEventListener("click", () => drawer.setAttribute("data-open", "true"));

for (const modal of [dialog, drawer]) {
    modal.querySelector("[data-close]").addEventListener("click", () => {
        if (modal === drawer) dismissDrawer();
        else closeDialog();
    });

    // Combobox: the page filters the clinics and says which was chosen.
    const root = modal.querySelector(".combobox");
    const input = root.querySelector("input");
    initCombobox(root);
    input.addEventListener("input", () => {
        const query = input.value.toLowerCase();
        for (const option of root.querySelectorAll('[role="option"]'))
            option.hidden = !option.textContent.toLowerCase().includes(query);
    });
    root.addEventListener("combobox-select", (e) => {
        status.textContent = `Clinic: ${e.detail.value}`;
    });

    // Dropdown menu (dropdown-menu.html): the browser opens and light-dismisses it; follow its toggle event, focus the
    // first item on opening, and give the items their arrow keys.
    const menuButton = modal.querySelector(".dropdown-menu > button");
    const menu = modal.querySelector('.dropdown-menu [role="menu"]');
    attachMenu(menu, "vertical");
    menu.addEventListener("toggle", (e) => {
        const open = e.newState === "open";
        menuButton.setAttribute("aria-expanded", String(open));
        if (open) menu.querySelector('[role="menuitem"]')?.focus();
    });
    menu.addEventListener("click", (e) => {
        const item = e.target.closest('[role="menuitem"]');
        if (!item) return;
        status.textContent = item.dataset.status;
        menu.hidePopover();
        menuButton.focus();
    });

    // Popover (popover.html): keep the trigger's aria-expanded in step.
    const help = modal.querySelector("div.popover");
    const helpButton = modal.querySelector(`[commandfor="${help.id}"]`);
    help.addEventListener("toggle", (e) => {
        helpButton.setAttribute("aria-expanded", String(e.newState === "open"));
    });
}

tooltips();
