// Family: button. The HTML snippet's script makes a focusable disabled button; here the plugin's
// x-lily-disabled-focusable directive does (tasks.md P85-T15), so the snippet is markup.

export default {
    button: {
        tag: "button",
        keyboard: "Tab to focus, Enter or Space to activate",
        aria: "Implicit button role, aria-label for accessible name",
        notes: [
            'Focusable while disabled: add x-lily-disabled-focusable and set aria-disabled="true", not the native',
            "  disabled. The button stays in the tab order, and a click, Enter, Space or a form's implicit submission does",
            "  nothing until aria-disabled is removed",
        ],
        markup: `<button
  class="button"
  aria-label=""
>
  <!-- Consumer provides button content -->
</button>`,
        sel: "button.button",
        test: `
  it("uses the button element", async () => {
    await mount("button");
    expect(el().tagName.toLowerCase()).toBe("button");
  });

  it("x-lily-disabled-focusable refuses a click while aria-disabled, before the page's own handlers", async () => {
    await mount(
      "button",
      '<div x-data="{ busy: true, clicks: 0, submits: 0 }"><form @submit.prevent="submits++">' +
        '<button class="button" @click="clicks++" x-lily-disabled-focusable :aria-disabled="busy">' +
        "Save</button></form></div>",
    );
    const state = window.Alpine.$data(document.querySelector("[x-data]"));
    const outer = vi.fn();
    document.querySelector("form").addEventListener("click", outer);
    el().click();
    await tick();
    expect([state.clicks, state.submits, outer.mock.calls.length]).toEqual([0, 0, 0]);
    expect(el().disabled).toBe(false);
    state.busy = false;
    await tick();
    el().click();
    await tick();
    expect([state.clicks, state.submits, outer.mock.calls.length]).toEqual([1, 1, 1]);
  });`,
    },
};
