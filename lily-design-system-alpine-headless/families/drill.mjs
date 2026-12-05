// Family: drill navigation (drill-nav; its parts are plain markup, derived from the html-headless snippets).

export default {
    "drill-nav": {
        tag: "nav",
        keyboard:
            "Tab through the level shown; Enter or Space on a drill-button or drill-back-button",
        aria: "aria-label; aria-expanded and aria-controls on each drill-button; the other levels are hidden and focus follows the level",
        markup: `<nav class="drill-nav" aria-label="" x-data="lilyDrillNav([])">
  <ol class="drill-list">
    <li class="drill-list-item"><a href="#one">One</a></li>
    <li class="drill-list-item" data-value="two">
      <button class="drill-button" type="button">Two</button>
      <ol class="drill-list" aria-label="Two">
        <li class="drill-list-item"><button class="drill-back-button" type="button">Back</button></li>
        <li class="drill-list-item"><a href="#two-a">Two A</a></li>
      </ol>
    </li>
  </ol>
</nav>`,
        test: `
  it("shows one level at a time, keeps path, and moves focus with the level", async () => {
    await mount("drill-nav");
    const deeper = el().querySelector(".drill-list .drill-list");
    const open = el().querySelector(".drill-button");
    const back = el().querySelector(".drill-back-button");
    expect(deeper.hidden).toBe(true);
    open.click();
    await tick();
    expect(deeper.hidden).toBe(false);
    expect(window.Alpine.$data(el()).path).toEqual(["two"]);
    expect(document.activeElement).toBe(back);
    back.click();
    await tick();
    expect(document.activeElement).toBe(open);
    window.Alpine.$data(el()).path = ["two"];
    await tick();
    expect(deeper.hidden).toBe(false);
  });`,
        sel: "nav.drill-nav",
    },
};
