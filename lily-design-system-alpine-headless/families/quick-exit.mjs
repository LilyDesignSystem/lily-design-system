// Family: quick exit (quick-exit-link). The behaviour is quick-exit.js (shared/quick-exit.ts).

export default {
    "quick-exit-link": {
        tag: "a",
        keyboard:
            "Tab to the link and Enter to leave; Shift pressed on its own three times anywhere on the page also leaves",
        aria: 'a native link named by its text; rel="nofollow noreferrer"; leaving replaces the history entry',
        markup: `<a class="quick-exit-link" href="https://www.example.org/" rel="nofollow noreferrer" x-data="lilyQuickExit()">Exit this page</a>`,
        test: `
  it("leaves by replacing the history entry, on click and on Shift three times", async () => {
    const { exitNavigation } = await import("../quick-exit.js");
    const replace = vi.spyOn(exitNavigation, "replace").mockImplementation(() => {});
    await mount("quick-exit-link"); await tick();
    const exited = vi.fn();
    el().addEventListener("exit", exited);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    el().dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(exited).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenLastCalledWith("https://www.example.org/");
    replace.mockClear();
    const key = (k) => document.dispatchEvent(new KeyboardEvent("keydown", { key: k }));
    key("Shift"); key("Shift"); key("a"); key("Shift");
    expect(replace).not.toHaveBeenCalled();
    key("Shift"); key("Shift");
    expect(replace).toHaveBeenCalledWith("https://www.example.org/");
    replace.mockRestore();
  });
  it("lilyQuickExit(false) turns the shortcut off", async () => {
    const { exitNavigation } = await import("../quick-exit.js");
    const replace = vi.spyOn(exitNavigation, "replace").mockImplementation(() => {});
    document.body.innerHTML = "";
    await mount("quick-exit-link", '<a class="quick-exit-link" href="/safe" x-data="lilyQuickExit(false)">Exit</a>');
    await tick();
    const key = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
    key(); key(); key();
    expect(replace).not.toHaveBeenCalled();
    replace.mockRestore();
  });`,
        sel: "a.quick-exit-link",
    },
};
