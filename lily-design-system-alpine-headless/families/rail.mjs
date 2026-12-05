// Family: rail navigation (rail-nav; rail-link is plain markup, derived from the html-headless snippet).

export default {
    "rail-nav": {
        tag: "nav",
        keyboard:
            "Tab to the fold button and each link; Enter or Space folds or expands and keeps focus; Escape hides a label",
        aria: "aria-label names the nav; data-state is for CSS; the fold button's text is its name in each state",
        markup: `<nav class="rail-nav" aria-label="" x-data="lilyRailNav()">
  <button type="button" class="rail-nav-toggle" data-expand-label="Expand navigation" data-collapse-label="Collapse navigation"><span class="rail-nav-toggle-label"></span></button>
  <div class="tooltip rail-nav-tooltip" popover="manual" aria-hidden="true"></div>
  <ul>
    <li>
      <a class="rail-link" href="#roadmaps" aria-current="page"><span class="rail-link-icon" aria-hidden="true">Ro</span> <span class="rail-link-label">Roadmaps</span></a>
      <div class="tooltip rail-link-tooltip" popover="manual" aria-hidden="true">Roadmaps</div>
    </li>
  </ul>
</nav>`,
        test: `
  it("folds and expands with focus kept, and follows expanded", async () => {
    await mount("rail-nav"); await tick();
    const button = el().querySelector(".rail-nav-toggle");
    expect(el().getAttribute("data-state")).toBe("expanded");
    expect(button.textContent.trim()).toBe("Collapse navigation");
    button.focus();
    button.click(); await tick();
    expect(el().getAttribute("data-state")).toBe("compact");
    expect(button.textContent.trim()).toBe("Expand navigation");
    expect(document.activeElement).toBe(button);
    expect(window.Alpine.$data(el()).expanded).toBe(false);
    window.Alpine.$data(el()).expanded = true; await tick();
    expect(el().getAttribute("data-state")).toBe("expanded");
  });
  it("reveals a compact link's label on hover, and Escape hides it", async () => {
    await mount("rail-nav"); await tick();
    el().querySelector(".rail-nav-toggle").click(); await tick();
    const link = el().querySelector(".rail-link");
    const tip = link.nextElementSibling;
    link.dispatchEvent(new Event("pointerenter"));
    expect(tip.hidden).toBe(false);
    link.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(tip.hidden).toBe(true);
  });`,
        sel: "nav.rail-nav",
    },
};
