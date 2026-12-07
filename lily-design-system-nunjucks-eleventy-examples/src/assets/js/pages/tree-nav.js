// The page script of tree-nav.njk (tasks.md P70-T2). The tree's keys are the headless tree.js's; a click on an item,
// which Enter and Space make, follows its own link, the toggle opens a branch without following, and the followed page
// becomes the current one.
import { initTreeList } from "/assets/js/headless/tree-list/tree.js";

const tree = document.querySelector(".tree-nav-demo [role='tree']");
const heading = document.getElementById("tree-nav-demo-heading");
const trail = document.getElementById("tree-nav-demo-trail");
const linkOf = (item) => item.querySelector(":scope > .tree-link");

initTreeList(tree);

tree.addEventListener("click", (event) => {
    const toggle = event.target.closest(".tree-nav-demo-toggle");
    if (toggle) {
        const item = toggle.parentElement;
        item.setAttribute("aria-expanded", String(item.getAttribute("aria-expanded") !== "true"));
        return;
    }
    if (event.target.matches("[role='treeitem']")) {
        linkOf(event.target).click();
        return;
    }
    const link = event.target.closest(".tree-link");
    if (!link) return;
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
