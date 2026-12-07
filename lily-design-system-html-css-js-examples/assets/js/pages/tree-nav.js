// The page script of tree-nav.html (tasks.md P70-T2), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. The WAI-ARIA tree keys, as tree-list and tree-list-item give them in the other catalogs: up and down
// move over the items shown (wrapping), Home and End jump, right opens a branch or enters it, left closes it or moves to
// its parent (swapped in right-to-left), Enter or Space follows the item's link, a letter jumps.
import { activateItem, typeaheadTarget } from "../menu-keys.js";

const tree = document.querySelector(".tree-nav-demo [role='tree']");
const heading = document.getElementById("tree-nav-demo-heading");
const trail = document.getElementById("tree-nav-demo-trail");

const shown = () =>
    [...tree.querySelectorAll("[role='treeitem']")].filter(
        (el) => !el.parentElement.closest("[role='treeitem'][aria-expanded='false']"),
    );
const linkOf = (item) => item.querySelector(":scope > .tree-link");
const groupOf = (item) => item.querySelector(":scope > [role='group']");

function setOpen(item, open) {
    item.setAttribute("aria-expanded", String(open));
    groupOf(item).hidden = !open;
}

tree.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const item = event.target.closest("[role='treeitem']");
    if (!item || event.target !== item) return;
    const items = shown();
    const index = items.indexOf(item);
    const rtl = getComputedStyle(item).direction === "rtl";
    const branch = item.hasAttribute("aria-expanded");
    const open = item.getAttribute("aria-expanded") === "true";
    let next;
    switch (event.key) {
        case "ArrowDown":
            next = items[(index + 1) % items.length];
            break;
        case "ArrowUp":
            next = items[(index - 1 + items.length) % items.length];
            break;
        case "Home":
            next = items[0];
            break;
        case "End":
            next = items[items.length - 1];
            break;
        case rtl ? "ArrowLeft" : "ArrowRight":
            if (branch && !open) {
                event.preventDefault();
                setOpen(item, true);
                return;
            }
            if (open) next = groupOf(item).querySelector("[role='treeitem']");
            break;
        case rtl ? "ArrowRight" : "ArrowLeft":
            if (open) {
                event.preventDefault();
                setOpen(item, false);
                return;
            }
            next = item.parentElement.closest("[role='treeitem']");
            break;
        default:
            if (activateItem(event, item)) return;
            next = typeaheadTarget(items, item, event);
    }
    if (next) {
        event.preventDefault();
        next.focus();
    }
});

// A click on the item itself (Enter or Space above) follows its own link; the toggle opens a branch without following.
tree.addEventListener("click", (event) => {
    const toggle = event.target.closest(".tree-nav-demo-toggle");
    if (toggle) {
        const item = toggle.parentElement;
        setOpen(item, item.getAttribute("aria-expanded") !== "true");
        return;
    }
    if (event.target.matches("[role='treeitem']")) {
        linkOf(event.target).click();
        return;
    }
    const link = event.target.closest(".tree-link");
    if (!link) return;
    // The followed page becomes the current one, and the tree's one Tab stop.
    for (const other of tree.querySelectorAll(".tree-link[aria-current]"))
        other.removeAttribute("aria-current");
    link.setAttribute("aria-current", "page");
    for (const item of tree.querySelectorAll("[role='treeitem']")) item.tabIndex = -1;
    link.parentElement.tabIndex = 0;
    heading.textContent = link.textContent;
    const names = [];
    for (
        let item = link.parentElement;
        item;
        item = item.parentElement.closest("[role='treeitem']")
    )
        names.unshift(linkOf(item).textContent);
    trail.textContent = "In: " + names.join(" › ");
});
