// Family: sortable list (sortable-list, sortable-list-item). The moving is sortable-list.js (shared/sortable-list.ts).

const item = (name, first, last) => `  <li class="sortable-list-item">${name}
    <button type="button" class="sortable-list-item-up" aria-label="Move ${name} up"${first ? ' aria-disabled="true"' : ""}>Move ${name} up</button>
    <button type="button" class="sortable-list-item-down" aria-label="Move ${name} down"${last ? ' aria-disabled="true"' : ""}>Move ${name} down</button>
  </li>`;

export default {
    "sortable-list": {
        tag: "ol",
        keyboard:
            "Tab to each item's move buttons; Enter or Space moves the item one place and focus stays on the button",
        aria: 'an <ol> named by aria-label; each move button names its item; the ends are aria-disabled="true"',
        markup: `<ol class="sortable-list" aria-label="Your priorities" x-data="lilySortableList()">
${item("Milk", true, false)}
${item("Eggs", false, true)}
</ol>`,
        test: `
  it("a move button moves its item, keeps the ends right and records the move", async () => {
    await mount("sortable-list"); await tick();
    const down = el().querySelector('[aria-label="Move Milk down"]');
    down.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    down.click(); await tick();
    expect([...el().querySelectorAll("li")].map((li) => li.firstChild.textContent.trim())).toEqual(["Eggs", "Milk"]);
    expect(down.getAttribute("aria-disabled")).toBe("true");
    expect(window.Alpine.$data(el()).lastMove).toEqual({ from: 0, to: 1 });
  });`,
        sel: "ol.sortable-list",
    },
    "sortable-list-item": {
        tag: "li",
        keyboard:
            "Tab to the move buttons; Enter or Space moves the item one place (the enclosing sortable-list moves it)",
        aria: 'each move button names its item; at an end the button is aria-disabled="true". Optional: a .sortable-list-item-first button before up and a .sortable-list-item-last button after down move the item to the top or the bottom',
        markup: `<ol class="sortable-list" aria-label="Your priorities">
${item("Milk", true, true)}
</ol>`,
        sel: "li.sortable-list-item",
    },
};
