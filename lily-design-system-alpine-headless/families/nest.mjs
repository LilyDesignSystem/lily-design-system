// Family: nest navigation (nest-nav; its parts are plain markup, derived from the html-headless snippets).

export default {
    "nest-nav": {
        tag: "nav",
        keyboard:
            "Tab through the level shown; Enter or Space on a nest-button or nest-back-button",
        aria: "aria-label; aria-expanded and aria-controls on each nest-button; the other levels are hidden and focus follows the level",
        markup: `<nav class="nest-nav" aria-label="" x-data="lilyNestNav([])">
  <ol class="nest-list">
    <li class="nest-list-item"><a href="#one">One</a></li>
    <li class="nest-list-item" data-value="two">
      <button class="nest-button" type="button">Two</button>
      <ol class="nest-list" aria-label="Two">
        <li class="nest-list-item"><button class="nest-back-button" type="button">Back</button></li>
        <li class="nest-list-item"><a href="#two-a">Two A</a></li>
      </ol>
    </li>
  </ol>
</nav>`,
        test: `
  it("ignores synthetic presses in collapsed lists and skips an inert back row", async () => {
      await mount("nest-nav");
      const back = el().querySelector(".nest-back-button");
      const open = el().querySelector(".nest-button");
      back.click();
      await tick();
      expect(el().hasAttribute("data-direction")).toBe(false);
      back.closest("li").setAttribute("inert", "");
      open.click();
      await tick();
      expect(document.activeElement).toBe(el().querySelector('a[href="#two-a"]'));
      expect(window.Alpine.$data(el()).path).toEqual(["two"]);
  });

  it("shows one level at a time, keeps path, and moves focus with the level", async () => {
    await mount("nest-nav");
    const deeper = el().querySelector(".nest-list .nest-list");
    const open = el().querySelector(".nest-button");
    const back = el().querySelector(".nest-back-button");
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
        sel: "nav.nest-nav",
    },
};
