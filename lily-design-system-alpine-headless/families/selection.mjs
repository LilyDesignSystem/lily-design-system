// Family: selection. lilyListbox (listbox), lilySegmentGroup (segment-group),
// lilyAutosuggest (autosuggest),
// lilyCombobox (combobox), lilyCommand (command), lilyTransferList (transfer-list).

const press = `const press = async (target, key, init = {}) => {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
  await tick();
};`;

const compositionTest = (slug) => `
  it("keeps the highlighted option during IME candidate selection", async () => {
    await mount("${slug}");
    ${slug === "autosuggest" ? "await suggest(fruit);" : "await label();"}
    await press(input(), "ArrowDown");
    const activeId = input().getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    for (const key of ["ArrowDown", "Enter", "Escape"]) {
      await press(input(), key, { keyCode: 229 });
      expect(input().getAttribute("aria-activedescendant")).toBe(activeId);
    }
  });`;

const options = (slug, n, attrs) =>
    Array.from(
        { length: n },
        (_, i) =>
            `    <div class="${slug}-option" x-bind="${attrs}('${slug}-option-${i + 1}')"><!-- Consumer provides option --></div>`,
    ).join("\n");

export default {
    listbox: {
        tag: "div",
        keyboard: "ArrowDown/ArrowUp move focus (wrapping), Home/End jump, Enter or Space selects",
        aria: 'role="listbox" with aria-label; options are role="option" with aria-selected and roving tabindex',
        markup: `<div class="listbox" aria-label="" x-data="lilyListbox(false)" x-bind="listbox">
${Array.from({ length: 3 }, (_, i) => `  <div class="listbox-option" x-bind="option('${["one", "two", "three"][i]}')"><!-- Consumer provides option --></div>`).join("\n")}
</div>`,
        sel: "div.listbox",
        extra: `const opts = () => [...document.querySelectorAll(".listbox-option")];\n${press}`,
        test: `
  it('is role="listbox" with role="option" children and one tab stop', async () => {
    await mount("listbox");
    expect(el().getAttribute("role")).toBe("listbox");
    expect(opts().map((o) => o.getAttribute("role"))).toEqual(["option", "option", "option"]);
    expect(opts().map((o) => o.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    expect(opts().map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "false", "false"]);
  });
  it("leaves selection and focus alone during composition, shortcuts and cancelled keys", async () => {
    await mount("listbox");
    const first = opts()[0];
    first.focus();
    for (const key of ["ArrowDown", "Enter", " "]) {
      for (const mods of [{ isComposing: true }, { keyCode: 229 }, { ctrlKey: true }, {}]) {
        const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...mods });
        const cancelled = !Object.keys(mods).length;
        if (cancelled) event.preventDefault();
        first.dispatchEvent(event);
        await tick();
        expect(document.activeElement).toBe(first);
        expect(first.getAttribute("aria-selected")).toBe("false");
        expect(event.defaultPrevented).toBe(cancelled);
      }
    }
    await press(first, " ");
    expect(first.getAttribute("aria-selected")).toBe("true");
  });
  it("arrows wrap and Home/End jump", async () => {
    await mount("listbox");
    opts()[0].focus();
    await press(opts()[0], "ArrowUp");
    expect(document.activeElement).toBe(opts()[2]);
    await press(opts()[2], "ArrowDown");
    expect(document.activeElement).toBe(opts()[0]);
    await press(opts()[0], "End");
    expect(document.activeElement).toBe(opts()[2]);
    await press(opts()[2], "Home");
    expect(document.activeElement).toBe(opts()[0]);
  });
  it("clicking or pressing Enter selects one option at a time", async () => {
    await mount("listbox");
    opts()[1].click(); await tick();
    expect(opts().map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "true", "false"]);
    await press(opts()[2], "Enter");
    expect(opts().map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "false", "true"]);
    expect(opts().map((o) => o.getAttribute("tabindex"))).toEqual(["-1", "-1", "0"]);
  });
  it("announces the selection with lily:select", async () => {
    await mount("listbox");
    const seen = vi.fn();
    el().addEventListener("lily:select", (e) => seen(e.detail));
    opts()[0].click(); await tick();
    expect(seen).toHaveBeenCalledWith({ selected: ["one"] });
  });

  // Option groups (tasks.md P40-T4): options inside role="group" elements are found in document order, so the arrows
  // cross from one group to the next; a group's heading is not an option.
  it("option groups: the arrows cross from one group to the next, and headings are not options", async () => {
    await mount(
      "listbox",
      \`<div class="listbox" aria-label="Codes" x-data="lilyListbox(false)" x-bind="listbox">
        <div role="group" aria-labelledby="g-common"><div role="presentation" id="g-common">Common</div>
          <div class="listbox-option" x-bind="option('apple')">Apple</div>
          <div class="listbox-option" x-bind="option('avocado')">Avocado</div></div>
        <div role="group" aria-labelledby="g-lab"><div role="presentation" id="g-lab">Lab</div>
          <div class="listbox-option" x-bind="option('banana')">Banana</div>
          <div class="listbox-option" x-bind="option('cherry')">Cherry</div></div>
      </div>\`,
    );
    const options = opts();
    expect(options.map((o) => o.textContent)).toEqual(["Apple", "Avocado", "Banana", "Cherry"]);
    options[1].focus();
    await press(options[1], "ArrowDown");
    expect(document.activeElement).toBe(options[2]);
    await press(options[2], "ArrowUp");
    expect(document.activeElement).toBe(options[1]);
  });`,
    },

    "segment-group": {
        tag: "div",
        keyboard:
            "ArrowLeft/ArrowRight (and Up/Down) move focus and select, wrapping; Home/End jump; Tab leaves the group",
        aria: 'role="radiogroup" with aria-label; segments are role="radio" buttons with aria-checked and roving tabindex',
        markup: `<div class="segment-group" role="radiogroup" aria-label="" x-data="lilySegmentGroup('one')" x-bind="group">
  <button class="segment-group-item" x-bind="segment('one')"><!-- Consumer provides label --></button>
  <button class="segment-group-item" x-bind="segment('two')"><!-- Consumer provides label --></button>
  <button class="segment-group-item" x-bind="segment('three')"><!-- Consumer provides label --></button>
</div>`,
        sel: "div.segment-group",
        extra: `const segs = () => [...document.querySelectorAll(".segment-group-item")];\n${press}`,
        test: `
  it("starts with the initial segment checked and tabbable", async () => {
    await mount("segment-group");
    expect(el().getAttribute("role")).toBe("radiogroup");
    expect(segs().map((s) => s.getAttribute("role"))).toEqual(["radio", "radio", "radio"]);
    expect(segs().map((s) => s.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);
    expect(segs().map((s) => s.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
  });
  it("arrows move focus and select, wrapping", async () => {
    await mount("segment-group");
    segs()[0].focus();
    await press(segs()[0], "ArrowRight");
    expect(document.activeElement).toBe(segs()[1]);
    expect(segs().map((s) => s.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    await press(segs()[1], "ArrowLeft");
    await press(segs()[0], "ArrowLeft");
    expect(document.activeElement).toBe(segs()[2]);
    expect(segs()[2].getAttribute("aria-checked")).toBe("true");
    expect(segs().map((s) => s.getAttribute("tabindex"))).toEqual(["-1", "-1", "0"]);
  });
  it("clicking selects and Home/End jump", async () => {
    await mount("segment-group");
    segs()[2].click(); await tick();
    expect(segs()[2].getAttribute("aria-checked")).toBe("true");
    segs()[2].focus();
    await press(segs()[2], "Home");
    expect(segs()[0].getAttribute("aria-checked")).toBe("true");
  });`,
    },

    autosuggest: {
        tag: "div",
        keyboard:
            "ArrowDown/ArrowUp open the list and move the highlight (wrapping); Home/End jump while open; Enter chooses; Escape closes; blur closes",
        aria: 'role="combobox" on the input with aria-autocomplete="list", aria-expanded, aria-controls and aria-activedescendant; the list is role="listbox" of the consumer\'s role="option" items, the highlighted one aria-selected="true"',
        markup: `<div class="autosuggest" x-data="lilyAutosuggest()">
  <input class="autosuggest-input" type="text" aria-label="" aria-controls="autosuggest-list-1" x-bind="input">
  <ul class="autosuggest-list" id="autosuggest-list-1" aria-label="" x-ref="list" x-bind="listbox">
    <!-- On lily:input, render the suggestions here as <li class="autosuggest-option" role="option" data-value="…">…</li> -->
  </ul>
</div>`,
        sel: "div.autosuggest",
        extra: `const input = () => document.querySelector(".autosuggest-input");
const list = () => document.querySelector(".autosuggest-list");
const opts = () => [...document.querySelectorAll(".autosuggest-option")];
const active = () => opts().findIndex((o) => o.id === input().getAttribute("aria-activedescendant"));
const suggest = async (values) => {
  list().innerHTML = values.map((v) => \`<li class="autosuggest-option" role="option" data-value="\${v}">\${v.toUpperCase()}</li>\`).join("");
  await tick();
};
const type = async (text) => { input().value = text; input().dispatchEvent(new Event("input", { bubbles: true })); await tick(); };
const fruit = ["apple", "apricot", "avocado"];
${press}`,
        test: `${compositionTest("autosuggest")}
  it("resets the query before Enter and keeps newer navigation and input", async () => {
    await mount("autosuggest", "<form>" + snippet("autosuggest").replace("lilyAutosuggest()", "lilyAutosuggest('a')") + "</form>");
    const form = input().form;
    await type("old"); await suggest(fruit);
    await press(input(), "ArrowDown");
    form.reset();
    await press(input(), "Enter");
    expect(input().value).toBe("a");
    expect(active()).toBe(-1);
    await press(input(), "ArrowDown");
    form.reset();
    await press(input(), "ArrowDown");
    await tick();
    expect(active()).toBe(0);
    form.reset();
    await type("fresh");
    await tick();
    expect(input().value).toBe("fresh");
    expect(list().hidden).toBe(false);
  });
  it("follows a reordered suggestion and forgets a removed one before Enter", async () => {
    await mount("autosuggest"); await suggest(fruit);
    await press(input(), "ArrowDown");
    list().append(opts()[0]);
    await press(input(), "Enter");
    expect(input().value).toBe("apple");
    await press(input(), "ArrowDown");
    opts()[0].remove();
    await press(input(), "Enter");
    expect(input().value).toBe("apple");
  });
  it("starts closed with the combobox contract on the input", async () => {
    await mount("autosuggest");
    expect(input().getAttribute("role")).toBe("combobox");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(input().getAttribute("aria-autocomplete")).toBe("list");
    expect(input().getAttribute("aria-controls")).toBe(list().id);
    expect(list().getAttribute("role")).toBe("listbox");
    expect(list().hidden).toBe(true);
  });
  it("typing announces lily:input and opens once suggestions are rendered", async () => {
    await mount("autosuggest");
    const seen = vi.fn();
    el().addEventListener("lily:input", (e) => seen(e.detail));
    await type("ap");
    expect(seen).toHaveBeenCalledWith({ value: "ap" });
    expect(input().getAttribute("aria-expanded")).toBe("false");
    await suggest(fruit);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(list().hidden).toBe(false);
  });
  it("ArrowDown and ArrowUp move the highlight, wrapping", async () => {
    await mount("autosuggest"); await suggest(fruit);
    await press(input(), "ArrowDown");
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(active()).toBe(0);
    expect(opts()[0].getAttribute("aria-selected")).toBe("true");
    await press(input(), "ArrowDown");
    expect(active()).toBe(1);
    await press(input(), "ArrowUp"); await press(input(), "ArrowUp");
    expect(active()).toBe(2);
    await press(input(), "ArrowDown");
    expect(active()).toBe(0);
  });
  it("Home and End jump to the first and last option", async () => {
    await mount("autosuggest"); await suggest(fruit);
    await press(input(), "ArrowDown");
    await press(input(), "End");
    expect(active()).toBe(2);
    await press(input(), "Home");
    expect(active()).toBe(0);
  });
  it("Enter chooses the highlighted option, fills the input, closes and announces lily:select", async () => {
    await mount("autosuggest"); await suggest(fruit);
    const seen = vi.fn();
    el().addEventListener("lily:select", (e) => seen(e.detail));
    await press(input(), "ArrowDown"); await press(input(), "ArrowDown");
    await press(input(), "Enter");
    expect(seen).toHaveBeenCalledWith({ value: "apricot" });
    expect(input().value).toBe("apricot");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(input().hasAttribute("aria-activedescendant")).toBe(false);
  });
  it("Escape closes without choosing", async () => {
    await mount("autosuggest"); await type("ap"); await suggest(fruit);
    const seen = vi.fn();
    el().addEventListener("lily:select", seen);
    await press(input(), "ArrowDown");
    await press(input(), "Escape");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(seen).not.toHaveBeenCalled();
    expect(input().value).toBe("ap");
  });
  it("pressing an option keeps focus in the input (mousedown is cancelled)", async () => {
    await mount("autosuggest"); await type("a"); await suggest(fruit);
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    opts()[0].dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
  it("clicking an option chooses it; blur closes the list", async () => {
    await mount("autosuggest"); await type("a"); await suggest(fruit);
    opts()[2].click(); await tick();
    expect(input().value).toBe("avocado");
    await type("av");
    input().dispatchEvent(new Event("blur")); await tick();
    expect(input().getAttribute("aria-expanded")).toBe("false");
  });`,
    },

    combobox: {
        tag: "div",
        keyboard:
            "type to filter; ArrowDown/ArrowUp open and move (wrapping); Enter chooses; Escape closes",
        aria: 'role="combobox" on the input with aria-expanded, aria-controls, aria-autocomplete="list" and aria-activedescendant; the popup is role="listbox"',
        notes: [
            "Field wiring (tasks.md P96-T17): a field's description and error ids go in aria-describedby on the <input>,",
            '  and aria-invalid="true" goes on the <input> while an error is shown; never on the wrapper <div>:',
            '    <input ... aria-describedby="person-hint person-error" aria-invalid="true" />',
            "Form value (tasks.md P96-T45): to send the chosen option with a form, put",
            '  <input type="hidden" name="fruit" x-bind="field"> inside the combobox and give the text input no name: it',
            "  sends the option's data-value (else its text), never the words typed; typing clears it, and a form reset puts",
            "  the text and the selection back to what they were first (lilyCombobox(value, open, selected)).",
        ],
        markup: `<div class="combobox" x-data="lilyCombobox()" x-bind="root">
  <input class="combobox-input" type="text" aria-label="" aria-controls="combobox-listbox-1" x-bind="input">
  <div class="combobox-listbox" id="combobox-listbox-1" aria-label="" x-bind="listbox">
${options("combobox", 3, "option")}
  </div>
</div>`,
        sel: "div.combobox",
        extra: `const input = () => document.querySelector(".combobox-input");
const listbox = () => document.querySelector(".combobox-listbox");
const opts = () => [...document.querySelectorAll(".combobox-option")];
const label = async () => { ["Apple", "Banana", "Cherry"].forEach((t, i) => (opts()[i].textContent = t)); await tick(); };
const type = async (text) => { input().value = text; input().dispatchEvent(new Event("input", { bubbles: true })); await tick(); };
${press}`,
        test: `${compositionTest("combobox")}
  it("starts closed with the combobox contract on the input", async () => {
    await mount("combobox");
    expect(input().getAttribute("role")).toBe("combobox");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(input().getAttribute("aria-autocomplete")).toBe("list");
    expect(input().getAttribute("aria-controls")).toBe(listbox().id);
    expect(listbox().getAttribute("role")).toBe("listbox");
    expect(listbox().hidden).toBe(true);
  });
  it("typing opens the list and filters the options", async () => {
    await mount("combobox"); await label();
    await type("an");
    expect(listbox().hidden).toBe(false);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(opts().map((o) => o.hidden)).toEqual([true, false, true]);
  });
  it("arrows move the active descendant and Enter chooses it", async () => {
    await mount("combobox"); await label();
    await press(input(), "ArrowDown");
    expect(listbox().hidden).toBe(false);
    expect(input().getAttribute("aria-activedescendant")).toBe(opts()[0].id);
    await press(input(), "ArrowUp");
    expect(input().getAttribute("aria-activedescendant")).toBe(opts()[2].id);
    await press(input(), "Enter");
    expect(input().value).toBe("Cherry");
    expect(listbox().hidden).toBe(true);
    expect(input().hasAttribute("aria-activedescendant")).toBe(false);
  });
  it("clicking an option chooses it", async () => {
    await mount("combobox"); await label();
    await press(input(), "ArrowDown");
    opts()[1].click(); await tick();
    expect(input().value).toBe("Banana");
    expect(listbox().hidden).toBe(true);
  });
  it("Escape and an outside click close it", async () => {
    await mount("combobox");
    await press(input(), "ArrowDown");
    await press(input(), "Escape");
    expect(listbox().hidden).toBe(true);
    await press(input(), "ArrowDown");
    document.body.click(); await tick();
    expect(listbox().hidden).toBe(true);
  });
  it("documents describedby and invalid on the input (P96-T17)", async () => {
    const { readFileSync } = await import("node:fs");
    const text = readFileSync("components/combobox.html", "utf8");
    expect(text).toContain('aria-describedby="person-hint person-error" aria-invalid="true"');
  });

  it("keeps the consumer's aria-describedby and aria-invalid on the input (P96-T17)", async () => {
    const html = snippet("combobox").replace(
      'class="combobox-input"',
      'class="combobox-input" aria-describedby="person-hint person-error" aria-invalid="true"',
    );
    await mount("combobox", html);
    expect(input().getAttribute("aria-describedby")).toBe("person-hint person-error");
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(el().hasAttribute("aria-describedby")).toBe(false);
  });
  it("with a hidden field, sends the chosen option's value, clears it on typing, and a reset restores it", async () => {
    await mount(
      "combobox",
      '<form id="f"><div class="combobox" x-data="lilyCombobox()" x-bind="root"><input class="combobox-input" type="text" aria-label="Fruit" aria-controls="fruit-list" x-bind="input"><input type="hidden" name="fruit" x-bind="field"><div class="combobox-listbox" id="fruit-list" aria-label="Fruit" x-bind="listbox"><div class="combobox-option" data-value="apple" x-bind="option(\\'fruit-1\\')">Apple</div></div></div></form>',
    );
    const form = document.getElementById("f");
    expect(new FormData(form).get("fruit")).toBe("");
    await press(input(), "ArrowDown");
    await press(input(), "Enter");
    expect(input().value).toBe("Apple");
    expect(new FormData(form).get("fruit")).toBe("apple");
    await type("x");
    expect(new FormData(form).get("fruit")).toBe("");
    await press(input(), "ArrowDown");
    await press(input(), "Enter");
    form.reset();
    form.addEventListener("reset", event => event.preventDefault(), {once:true});
    form.reset(); await tick(); await tick();
    expect(new FormData(form).get("fruit")).toBe("");
    expect(input().value).toBe("");
    form.reset();
    await type("later"); await tick();
    expect(input().value).toBe("later");
    form.reset();
    document.querySelector(".combobox-option").click();
    await tick(); await tick();
    expect(new FormData(form).get("fruit")).toBe("apple");
    form.reset(); await tick(); await tick();
    expect(new FormData(form).get("fruit")).toBe("");
    expect(input().value).toBe("");
  });

  describe("combobox reset and immediate keys", () => {
      const key = (key) =>
          input().dispatchEvent(
              new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
          );
      const setup = async (named) => {
          const field = named ? '<input type="hidden" name="fruit" x-bind="field">' : "";
          const html = snippet("combobox").replace(
              /<input\\s+class="combobox-input"/,
              (input) => field + input,
          );
          await mount("combobox", \`<form>\${html}</form>\`);
          await label();
          const form = input().form;
          expect(!!form.querySelector("input[type=hidden]")).toBe(named);
          return form;
      };

      it.each([false, true])("discards an old highlight before Enter (named %s)", async (named) => {
          const form = await setup(named);
          const choose = vi.fn();
          form.addEventListener("lily:select", choose);
          await press(input(), "ArrowDown");
          form.reset();
          expect(key("Enter")).toBe(true);
          await tick();
          expect(choose).not.toHaveBeenCalled();
          expect(input().hasAttribute("aria-activedescendant")).toBe(false);
          expect(input().getAttribute("aria-expanded")).toBe("false");
      });

      it.each([false, true])(
          "navigates the restored options, then honours a cancelled reset (named %s)",
          async (named) => {
              const form = await setup(named);
              await type("cher");
              await press(input(), "ArrowDown");
              form.reset();
              key("ArrowDown");
              key("Enter");
              await tick();
              expect(input().value).toBe("Apple");
              if (named) expect(new FormData(form).get("fruit")).toBe("Apple");
              await press(input(), "ArrowDown");
              form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
              form.reset();
              expect(key("Enter")).toBe(false);
              await tick();
              expect(input().value).toBe("Apple");
          },
      );

      it("an unnamed combobox resets its filter, text and active option without another key", async () => {
          const form = await setup(false);
          await type("ban");
          await press(input(), "ArrowDown");
          form.reset();
          await tick();
          expect(input().value).toBe("");
          expect(input().getAttribute("aria-expanded")).toBe("false");
          expect(opts().map((option) => option.hidden)).toEqual([false, false, false]);
          expect(input().hasAttribute("aria-activedescendant")).toBe(false);
      });
  });

  it("combobox reset follows a reassigned owner and keeps a newer edit", async () => {
      await mount(
          "combobox",
          \`<form id="first">\${snippet("combobox")}</form><form id="second"></form>\`,
      );
      await label();
      const first = input().form;
      const second = document.querySelector("#second");
      await type("ban");
      input().setAttribute("form", "second");
      first.reset();
      await tick();
      expect(input().value).toBe("ban");
      second.reset();
      await type("app");
      expect(input().value).toBe("app");
      expect(input().getAttribute("aria-expanded")).toBe("true");
      second.reset();
      await tick();
      expect(input().value).toBe("");
      expect(input().getAttribute("aria-expanded")).toBe("false");
  });`,
    },

    command: {
        tag: "div",
        keyboard:
            "type to filter; ArrowDown/ArrowUp move the active result (wrapping); Enter activates it",
        aria: 'role="search" with aria-label; a type="search" input with aria-activedescendant; results are a role="listbox" of role="option"',
        markup: `<div class="command" role="search" aria-label="" x-data="lilyCommand()">
  <input class="command-input" type="search" autocomplete="off" aria-label="" aria-controls="command-listbox-1" x-bind="input">
  <div class="command-listbox" id="command-listbox-1" role="listbox" aria-label="">
${options("command", 3, "option")}
  </div>
</div>`,
        sel: "div.command",
        extra: `const input = () => document.querySelector(".command-input");
const opts = () => [...document.querySelectorAll(".command-option")];
const label = async () => { ["Open file", "Open folder", "Save all"].forEach((t, i) => (opts()[i].textContent = t)); await tick(); };
const type = async (text) => { input().value = text; input().dispatchEvent(new Event("input", { bubbles: true })); await tick(); };
${press}`,
        test: `${compositionTest("command")}
  it("is a search landmark holding a search input and a listbox", async () => {
    await mount("command");
    expect(el().getAttribute("role")).toBe("search");
    expect(input().type).toBe("search");
    expect(input().getAttribute("autocomplete")).toBe("off");
    expect(document.querySelector(".command-listbox").getAttribute("role")).toBe("listbox");
    expect(opts().map((o) => o.getAttribute("role"))).toEqual(["option", "option", "option"]);
  });
  it("typing filters the results", async () => {
    await mount("command"); await label();
    await type("open");
    expect(opts().map((o) => o.hidden)).toEqual([false, false, true]);
    await type("save");
    expect(opts().map((o) => o.hidden)).toEqual([true, true, false]);
  });
  it("arrows move the active result among the visible ones, wrapping", async () => {
    await mount("command"); await label();
    await type("open");
    await press(input(), "ArrowDown");
    expect(input().getAttribute("aria-activedescendant")).toBe(opts()[0].id);
    await press(input(), "ArrowDown");
    expect(input().getAttribute("aria-activedescendant")).toBe(opts()[1].id);
    await press(input(), "ArrowDown");
    expect(input().getAttribute("aria-activedescendant")).toBe(opts()[0].id);
    expect(opts()[0].getAttribute("aria-selected")).toBe("true");
  });
  it("Enter activates the active result with a click", async () => {
    await mount("command"); await label();
    const clicked = vi.fn();
    opts()[1].addEventListener("click", clicked);
    await press(input(), "ArrowDown");
    await press(input(), "ArrowDown");
    await press(input(), "Enter");
    expect(clicked).toHaveBeenCalledTimes(1);
  });`,
    },
    "transfer-list": {
        tag: "div",
        keyboard:
            "None of its own: the consumer's listboxes and move buttons have the keys. After a move, focus stays on a move button marked data-transfer-to while it still has work, and follows the items into that list when the move disables it",
        aria: 'role="group" with aria-label; the source and target are <section>s with aria-label',
        markup: `<div class="transfer-list" role="group" aria-label="" x-data="lilyTransferList()" x-bind="group">
  <section class="transfer-list-source" aria-label="">
    <!-- Consumer provides the source list (typically a listbox) -->
  </section>
  <div class="transfer-list-actions">
    <!-- Consumer provides the move buttons, each marked data-transfer-to="target" or "source" -->
  </div>
  <section class="transfer-list-target" aria-label="">
    <!-- Consumer provides the target list (typically a listbox) -->
  </section>
</div>`,
        sel: "div.transfer-list",
        extra: `const fill = () => {
  el().querySelector(".transfer-list-source").innerHTML = '<ul role="listbox" tabindex="0" aria-label="Available"><li role="option">Admin</li></ul>';
  el().querySelector(".transfer-list-actions").innerHTML = '<button type="button" data-transfer-to="target">Add</button>';
  el().querySelector(".transfer-list-target").innerHTML = '<ul role="listbox" tabindex="0" aria-label="Selected"></ul>';
  return el().querySelector("[data-transfer-to]");
};
const later = () => new Promise((r) => setTimeout(r, 5));`,
        test: `
  it('is role="group" with a source and a target section', async () => {
    await mount("transfer-list");
    expect(el().getAttribute("role")).toBe("group");
    expect(el().querySelector("section.transfer-list-source")).not.toBeNull();
    expect(el().querySelector("section.transfer-list-target")).not.toBeNull();
  });
  it("a move button removed during its click still sends focus to the destination", async () => {
      await mount("transfer-list");
      const button = fill();
      const target = el().querySelector('.transfer-list-target [role="listbox"]');
      const icon = button.appendChild(document.createElement("span"));
      button.addEventListener("click", () => button.remove());
      button.focus();
      icon.click();
      await later();
      expect(document.activeElement).toBe(target);
  });

  it("a move leaves focus on an outside control chosen by the app", async () => {
      await mount("transfer-list");
      const button = fill();
      const outside = document.body.appendChild(document.createElement("button"));
      try {
          button.focus();
          button.addEventListener("click", () => {
              button.disabled = true;
              outside.focus();
          });
          button.click();
          await later();
          expect(document.activeElement).toBe(outside);
      } finally {
          outside.remove();
      }
  });
  it("P75-T6 focus stays on the move button while it still has work", async () => {
    await mount("transfer-list");
    const button = fill();
    button.focus();
    button.click();
    await later();
    expect(document.activeElement).toBe(button);
  });
  it("P75-T6 focus follows the items when the move leaves the button disabled", async () => {
    await mount("transfer-list");
    const button = fill();
    button.addEventListener("click", () => (button.disabled = true));
    button.focus();
    button.click();
    await later();
    expect(document.activeElement).toBe(el().querySelector('.transfer-list-target [role="listbox"]'));
  });`,
    },
};
