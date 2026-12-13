// The page script of sortable-priorities.html, in a file so a strict Content Security Policy needs no 'unsafe-inline'.
// The list moves its own items (assets/js/sortable-list.js); the page only says each move, in its own words.
import { attach } from "../sortable-list.js";

const list = document.querySelector("ol.sortable-list");
const status = document.querySelector(".sortable-priorities-status");
attach(list);
list.addEventListener("move", (event) => {
    const { to } = event.detail;
    const items = list.querySelectorAll(":scope > li");
    const topic = items[to].querySelector(".sortable-priorities-topic").textContent;
    status.textContent = `${topic} moved to position ${to + 1} of ${items.length}.`;
});
