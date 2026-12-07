// The page script of rail-nav.html (tasks.md P70-T2), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. The rail's folding and revealed labels are railController's; the search, the folded search button and
// the drawer are this page's.
import { attach, railController } from "../tooltip-trigger.js";

const sidebar = document.getElementById("sidebar-rail");
const sidebarList = document.getElementById("sidebar-list");
const searchOpen = sidebar.querySelector(".rail-demo-search");
const searchFolded = sidebar.querySelector(".rail-demo-search-folded");
const fields = [...document.querySelectorAll(".rail-demo-search-field")];
const drawer = document.getElementById("menu-drawer");
let query = "";

// Folded, there is no field to read the filter from, so every destination shows.
function filter() {
    const expanded = sidebar.getAttribute("data-state") !== "compact";
    const wanted = query.toLocaleLowerCase();
    for (const list of document.querySelectorAll(".rail-demo-list")) {
        const all = list === sidebarList && !expanded;
        for (const item of list.children) {
            const name = item.querySelector(".rail-link-label").textContent.toLocaleLowerCase();
            item.hidden = !all && !name.includes(wanted);
        }
    }
}

function shown(expanded) {
    searchOpen.hidden = !expanded;
    searchFolded.hidden = expanded;
    filter();
}

const rail = railController(sidebar, { onChange: shown });
attach(document.getElementById("sidebar-search-tooltip"), "sidebar-search-button");

for (const field of fields) {
    field.addEventListener("input", () => {
        query = field.value;
        for (const other of fields) if (other !== field) other.value = query;
        filter();
    });
}

// One action: expand the rail, then put the caret in the field it now shows.
document.getElementById("sidebar-search-button").addEventListener("click", () => {
    rail.setExpanded(true);
    shown(true);
    document.getElementById("sidebar-search").focus();
});

document.getElementById("open-menu").addEventListener("click", () => drawer.showModal());

// A link opened in a new tab or window leaves the drawer as it is.
for (const link of document.querySelectorAll(".rail-link")) {
    link.addEventListener("click", (event) => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && drawer.open) drawer.close();
    });
}
