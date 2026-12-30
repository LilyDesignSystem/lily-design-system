// Family: value controls. slider and angle (native range), dial and
// color-radio-group (role="slider" divs), splitter (role="separator" with keys and
// drag), scroll-bar (role="scrollbar" with keys), slider-button (slide to confirm), tool-bar (an APG toolbar), tile-map (focusable tiles), resizable and scroll-area
// (named regions the consumer's CSS sizes).

const press = `const press = async (target, key, init = {}) => {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
  await tick();
};`;

// The same value-movement tests for any role="slider" div.
const sliderKeys = (slug, readout) => `
  it("Right/Up raise and Left/Down lower by one step", async () => {
    await mount("${slug}");
    el().focus();
    await press(el(), "ArrowRight");
    expect(${readout}).toBe("51");
    await press(el(), "ArrowUp");
    expect(${readout}).toBe("52");
    await press(el(), "ArrowLeft");
    await press(el(), "ArrowDown");
    expect(${readout}).toBe("50");
  });
  it("Shift moves ten steps and the value stays inside the bounds", async () => {
    await mount("${slug}");
    await press(el(), "ArrowRight", { shiftKey: true });
    expect(${readout}).toBe("60");
    await press(el(), "ArrowRight", { shiftKey: true }); await press(el(), "ArrowRight", { shiftKey: true });
    await press(el(), "ArrowRight", { shiftKey: true }); await press(el(), "ArrowRight", { shiftKey: true });
    expect(${readout}).toBe("100");
    await press(el(), "ArrowRight");
    expect(${readout}).toBe("100");
  });
  it("Home and End jump to the bounds", async () => {
    await mount("${slug}");
    await press(el(), "Home");
    expect(${readout}).toBe("0");
    await press(el(), "End");
    expect(${readout}).toBe("100");
  });`;

const splitterTests = `
  const parent = () => el().parentElement;
  const rect = (width, height) => { parent().getBoundingClientRect = () => ({ left: 0, top: 0, width, height }); };
  // The drag listeners are on the separator, which holds pointer capture, so the moves arrive there (tasks.md P85-T9).
  const fire = (type, init) => el().dispatchEvent(new MouseEvent(type, { bubbles: true, ...init }));
  it("is a focusable separator reporting its position and orientation", async () => {
    await mount("splitter");
    expect(el().getAttribute("role")).toBe("separator");
    expect(el().getAttribute("tabindex")).toBe("0");
    expect(el().getAttribute("aria-orientation")).toBe("vertical");
    expect(["aria-valuenow", "aria-valuemin", "aria-valuemax"].map((a) => el().getAttribute(a))).toEqual(["50", "0", "100"]);
    expect(el().style.getPropertyValue("--splitter-position")).toBe("50%");
  });
  it("Left/Right move a side-by-side splitter; Up/Down do nothing", async () => {
    await mount("splitter");
    await press(el(), "ArrowRight");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
    await press(el(), "ArrowLeft", { shiftKey: true });
    expect(el().getAttribute("aria-valuenow")).toBe("41");
    await press(el(), "ArrowUp");
    expect(el().getAttribute("aria-valuenow")).toBe("41");
    expect(el().style.getPropertyValue("--splitter-position")).toBe("41%");
  });
  it("Up/Down move a stacked splitter; Home and End jump", async () => {
    await mount("splitter", snippet("splitter").replace("'vertical'", "'horizontal'"));
    expect(el().getAttribute("aria-orientation")).toBe("horizontal");
    await press(el(), "ArrowDown");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
    await press(el(), "ArrowLeft");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
    await press(el(), "End");
    expect(el().getAttribute("aria-valuenow")).toBe("100");
    await press(el(), "Home");
    expect(el().getAttribute("aria-valuenow")).toBe("0");
  });
  it("dragging maps the pointer onto the parent and stops on release", async () => {
    await mount("splitter");
    // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
    el().setPointerCapture = () => {};
    rect(200, 100);
    const seen = vi.fn();
    parent().addEventListener("lily:change", (e) => seen(e.detail));
    el().dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, cancelable: true }));
    fire("pointermove", { clientX: 50 }); await tick();
    expect(el().getAttribute("aria-valuenow")).toBe("25");
    fire("pointermove", { clientX: 400 }); await tick();
    expect(el().getAttribute("aria-valuenow")).toBe("100");
    fire("pointerup", {});
    fire("pointermove", { clientX: 20 }); await tick();
    expect(el().getAttribute("aria-valuenow")).toBe("100");
    expect(seen).toHaveBeenCalledWith({ value: 25 });
  });`;

export default {
    "angle-slider-range-input": {
        tag: "input",
        keyboard: "native range keys including arrows, Home and End",
        aria: "native range with the selected angle and a customizable unit in aria-valuetext",
        markup: `<input class="angle-slider-range-input" type="range" aria-label="" min="0" max="360" step="1" value="0" x-data="lilySlider()" x-bind="slider" :aria-valuetext="value + suffix">`,
        sel: "input.angle-slider-range-input",
        test: `
  it("announces the numeric value and follows an external reset and a later edit", async () => {
    await mount("angle-slider-range-input");
    const field = el();
    expect(field.type).toBe("range");
    expect(field.getAttribute("aria-valuetext")).toBe("0°");
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "rotation";
    field.setAttribute("form", form.id);
    field.name = "angle";
    const read = () => [new FormData(form).get("angle"), field.getAttribute("aria-valuetext")];
    const move = value => {
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };
    window.Alpine.$data(field).suffix = " degrees";
    move("240");
    await tick();
    expect(read()).toEqual(["240", "240 degrees"]);
    form.addEventListener("reset", event => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(read()).toEqual(["240", "240 degrees"]);
    form.reset();
    move("195");
    await tick();
    expect(read()).toEqual(["195", "195 degrees"]);
    form.reset();
    await tick();
    expect(read()).toEqual(["0", "0 degrees"]);
  });`,
    },
    slider: {
        tag: "input",
        keyboard:
            "native range: arrows change by a step, Home/End jump, Page Up/Down change by more",
        aria: "native input type=range named by aria-label, with the current number in data-value",
        markup: `<input class="slider" type="range" min="0" max="100" aria-label="" value="50" x-data="lilySlider()" x-bind="slider">`,
        sel: "input.slider",
        test: `
  it("is a native range input at its initial value", async () => {
    await mount("slider");
    expect(el().type).toBe("range");
    expect(el().value).toBe("50");
    expect(el().getAttribute("data-value")).toBe("50");
  });
  it("two-way binds its value into data-value", async () => {
    await mount("slider");
    el().value = "80";
    el().dispatchEvent(new Event("input", { bubbles: true })); await tick();
    expect(el().getAttribute("data-value")).toBe("80");
  });
  it("tracks an external reset after mounting and preserves immediate edits", async () => {
    await mount("slider");
    const field = el();
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "volume";
    field.name = "level";
    field.setAttribute("form", form.id);
    const move = (value) => {
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const read = () => [field.dataset.value, new FormData(form).get("level")];
    move("80");
    await tick();
    form.addEventListener("reset", event => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(read()).toEqual(["80","80"]);
    form.reset();
    move("70");
    await tick();
    expect(read()).toEqual(["70","70"]);
    form.reset();
    await tick();
    expect(read()).toEqual(["50","50"]);
  });
  it("follows a new owner and a tighter minimum on reset in the same task as an edit", async () => {
    await mount("slider");
    const field = el();
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    first.id = "first";
    second.id = "second";
    field.setAttribute("form", first.id);
    field.min = "60";
    field.value = "75";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.setAttribute("form", second.id);
    first.reset();
    await tick();
    expect(field.dataset.value).toBe("75");
    field.value = "85";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    second.reset();
    await tick();
    expect([field.value, field.dataset.value]).toEqual(["60","60"]);
  });
  it("keeps programmatic updates inside the native range without changing the reset default", async () => {
    await mount("slider");
    const field = el();
    const model = window.Alpine.$data(field);
    field.max = "75";
    model.value = 90;
    await tick();
    expect([model.value, field.value, field.dataset.value]).toEqual([75,"75","75"]);
    expect(field.defaultValue).toBe("50");
  });
  it("ignores a disabled edit", async () => {
    await mount("slider");
    const field = el();
    field.disabled = true;
    field.value = "80";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
    expect(field.dataset.value).toBe("50");
  });`,
    },

    dial: {
        tag: "div",
        keyboard:
            "Right/Up raise, Left/Down lower (Left and Right swap in right-to-left), Shift moves ten steps, Home and End jump to the bounds",
        aria: 'role="slider" with aria-label, aria-valuenow/min/max; tabindex 0 (or -1) and aria-disabled only when disabled',
        markup: `<div class="dial" aria-label="" x-data="lilyDial(50, 0, 100, 1)" x-bind="dial">
  <!-- Consumer provides the dial face -->
</div>`,
        sel: "div.dial",
        extra: `import { snippet } from "../test/mount.js";\n${press}`,
        test: `
  it('is role="slider" reporting value and bounds, focusable', async () => {
    await mount("dial");
    expect(el().getAttribute("role")).toBe("slider");
    expect(["aria-valuenow", "aria-valuemin", "aria-valuemax"].map((a) => el().getAttribute(a))).toEqual(["50", "0", "100"]);
    expect(el().getAttribute("tabindex")).toBe("0");
    expect(el().hasAttribute("aria-disabled")).toBe(false);
  });${sliderKeys("dial", 'el().getAttribute("aria-valuenow")')}
  it("uses exact decimal steps and leaves nested, composing and cancelled keys alone", async () => {
    await mount("dial", snippet("dial").replace("lilyDial(50, 0, 100, 1)", "lilyDial(0.2, 0, 1, 0.1)"));
    const seen = vi.fn();
    el().addEventListener("lily:change", seen);
    await press(el().appendChild(document.createElement("input")), "Home");
    await press(el(), "End", { keyCode: 229 });
    el().addEventListener("keydown", event => event.preventDefault(), { capture:true, once:true });
    await press(el(), "End");
    await press(el(), "ArrowUp");
    expect(el().getAttribute("aria-valuenow")).toBe("0.3");
    expect(seen).toHaveBeenCalledTimes(1);
  });
  it("announces each change with lily:change", async () => {
    await mount("dial");
    const seen = vi.fn();
    el().addEventListener("lily:change", (e) => seen(e.detail));
    await press(el(), "ArrowRight");
    expect(seen).toHaveBeenCalledWith({ value: 51 });
  });
  it("when disabled it is not tabbable, says so, and ignores keys", async () => {
    await mount("dial", snippet("dial").replace("lilyDial(50, 0, 100, 1)", "lilyDial(50, 0, 100, 1, true)"));
    expect(el().getAttribute("tabindex")).toBe("-1");
    expect(el().getAttribute("aria-disabled")).toBe("true");
    await press(el(), "ArrowRight");
    expect(el().getAttribute("aria-valuenow")).toBe("50");
  });
  it("right-to-left swaps the left and right arrows, not up and down (tasks.md P68-T2)", async () => {
    await mount("dial");
    el().style.direction = "rtl";
    await press(el(), "ArrowLeft");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
    await press(el(), "ArrowRight");
    expect(el().getAttribute("aria-valuenow")).toBe("50");
    await press(el(), "ArrowUp");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
  });
  it("--dial-value is the position within the range, and the page's style is kept", async () => {
    await mount("dial");
    el().style.color = "red";
    expect(el().style.getPropertyValue("--dial-value")).toBe("50");
    await press(el(), "ArrowRight");
    expect(el().style.getPropertyValue("--dial-value")).toBe("51");
    expect(el().style.color).toBe("red");
  });
  it("--dial-value is 0 when the range is one point", async () => {
    await mount("dial", snippet("dial").replace("lilyDial(50, 0, 100, 1)", "lilyDial(5, 5, 5, 1)"));
    expect(el().style.getPropertyValue("--dial-value")).toBe("0");
  });`,
    },

    splitter: {
        tag: "div",
        keyboard:
            "Left/Right (side by side) or Up/Down (stacked) move it, Shift moves ten, Home/End jump, Enter collapses or restores. Drag with a pointer.",
        aria: 'role="separator" with aria-label, aria-orientation and aria-valuenow/min/max as a percentage; tabindex 0',
        notes: [
            "Options: lilySplitter(value, orientation, min, max, step, unitSize). With unitSize, the pixels in one unit of",
            "  the value, --splitter-position is in pixels instead of a percentage",
        ],
        markup: `<div x-data="lilySplitter(50, 'vertical')">
  <!-- Consumer provides the first pane -->
  <div class="splitter" aria-label="" x-bind="separator"></div>
  <!-- Consumer provides the second pane -->
</div>`,
        sel: "div.splitter",
        extra: `import { snippet } from "../test/mount.js";\n${press}`,
        storyMarkup: `<div x-data="lilySplitter(50, 'vertical')">
  <div class="splitter" aria-label="Resize panels" x-bind="separator"></div>
</div>`,
        test: splitterTests,
    },

    resizable: {
        tag: "div",
        keyboard: "None (passive element)",
        aria: 'role="region" with aria-label; tabindex 0; data-resize says which way the consumer\'s CSS lets it resize',
        markup: `<div class="resizable" role="region" tabindex="0" aria-label="" data-resize="both">
  <!-- Consumer provides content -->
</div>`,
        sel: "div.resizable",
        test: `
  it("is a focusable named region carrying its resize direction", async () => {
    await mount("resizable");
    expect(el().getAttribute("role")).toBe("region");
    expect(el().getAttribute("tabindex")).toBe("0");
    expect(el().hasAttribute("aria-label")).toBe(true);
    expect(el().getAttribute("data-resize")).toBe("both");
  });`,
    },

    "scroll-area": {
        tag: "div",
        keyboard: "Tab focuses it; arrows, Page Up/Down, Home/End scroll natively",
        aria: 'role="region" with aria-label; tabindex 0 so the keyboard can scroll it',
        markup: `<div class="scroll-area" role="region" tabindex="0" aria-label="">
  <!-- Consumer provides content; consumer CSS sets the overflow and size -->
</div>`,
        sel: "div.scroll-area",
        test: `
  it("is a focusable named region", async () => {
    await mount("scroll-area");
    expect(el().getAttribute("role")).toBe("region");
    expect(el().getAttribute("tabindex")).toBe("0");
    expect(el().hasAttribute("aria-label")).toBe(true);
  });`,
    },

    "slider-button": {
        tag: "button",
        keyboard:
            "ArrowRight/ArrowLeft move the slider by step (default 10), Home returns it to 0, End/Enter/Space complete it; reaching 100 dispatches lily:confirm",
        aria: 'role="slider" with aria-label, aria-valuenow (the position), aria-valuemin 0, aria-valuemax 100',
        markup: `<button class="slider-button" aria-label="" x-data="lilySliderButton(10)" x-bind="button">
  <!-- Consumer provides the track and thumb; it hears lily:confirm -->
</button>`,
        sel: "button.slider-button",
        extra: `${press}
const now = () => el().getAttribute("aria-valuenow");`,
        test: `

    it("repeated, composing and handled keys cannot confirm and Escape cancels partial progress", async () => {
        await mount("slider-button");
    const button = el();
    let count = 0;
    button.addEventListener("lily:confirm", () => count++);
        for (const init of [{ repeat:true }, { isComposing:true }, { keyCode:229 }, {}]) {
            const event = new KeyboardEvent("keydown", { key:"Enter", bubbles:true, cancelable:true, ...init });
            if (!Object.keys(init).length) event.preventDefault();
            button.dispatchEvent(event);
        }
        expect(count).toBe(0);
        await press(button,"ArrowUp");
        expect(now()).toBe("10");
        await press(button,"Escape");
        expect(now()).toBe("0");
        await press(button,"End");
        expect(count).toBe(1);
    });
  // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
  it("swaps the left and right arrows in right-to-left", async () => {
    await mount("slider-button");
    el().style.direction = "rtl";
    await press(el(), "ArrowLeft");
    expect(now()).toBe("10");
    await press(el(), "ArrowRight");
    expect(now()).toBe("0");
  });
  it("is a button with role slider at 0 of 100", async () => {
    await mount("slider-button");
    expect(el().getAttribute("type")).toBe("button");
    expect(el().getAttribute("role")).toBe("slider");
    expect([now(), el().getAttribute("aria-valuemin"), el().getAttribute("aria-valuemax")]).toEqual(["0", "0", "100"]);
  });
  it("ArrowRight and ArrowLeft move by the step; Home returns to 0", async () => {
    await mount("slider-button");
    await press(el(), "ArrowRight");
    await press(el(), "ArrowRight");
    expect(now()).toBe("20");
    await press(el(), "ArrowLeft");
    expect(now()).toBe("10");
    await press(el(), "Home");
    expect(now()).toBe("0");
    await press(el(), "ArrowLeft");
    expect(now()).toBe("0");
  });
  it("reaching 100 dispatches lily:confirm once and resets", async () => {
    await mount("slider-button");
    const confirmed = vi.fn();
    el().addEventListener("lily:confirm", confirmed);
    for (let i = 0; i < 9; i++) await press(el(), "ArrowRight");
    expect(confirmed).not.toHaveBeenCalled();
    await press(el(), "ArrowRight");
    expect(confirmed).toHaveBeenCalledTimes(1);
    expect(now()).toBe("0");
  });
  it("End, Enter and Space confirm at once; a disabled button ignores the keys", async () => {
    await mount("slider-button");
    const confirmed = vi.fn();
    el().addEventListener("lily:confirm", confirmed);
    for (const key of ["End", "Enter", " "]) await press(el(), key);
    expect(confirmed).toHaveBeenCalledTimes(3);
    el().disabled = true;
    await press(el(), "End");
    await press(el(), "ArrowRight");
    expect(confirmed).toHaveBeenCalledTimes(3);
    expect(now()).toBe("0");
  });`,
    },

    "tool-bar": {
        tag: "div",
        keyboard:
            'ArrowRight/ArrowLeft move focus among the enabled buttons and wrap (swapped in right-to-left; ArrowDown/ArrowUp with aria-orientation="vertical"), Home/End jump; one tab stop, which follows focus',
        aria: 'role="toolbar" with aria-label',
        markup: `<div class="tool-bar" aria-label="" x-data="lilyToolBar()" x-bind="bar">
  <!-- Consumer provides tool-bar-button buttons -->
</div>`,
        sel: "div.tool-bar",
        extra: `${press}
const fill = () => {
  el().innerHTML = '<button>Bold</button><button disabled>Italic</button><button>Link</button><span role="button" tabindex="0">More</span>';
};
const focused = () => document.activeElement.textContent;`,
        test: `
  it('is role="toolbar" with an accessible name', async () => {
    await mount("tool-bar");
    expect(el().getAttribute("role")).toBe("toolbar");
    expect(el().hasAttribute("aria-label")).toBe(true);
  });
  it("ArrowRight moves to the next item, skips disabled buttons and wraps", async () => {
    await mount("tool-bar");
    fill();
    el().querySelector("button").focus();
    await press(document.activeElement, "ArrowRight");
    expect(focused()).toBe("Link");
    await press(document.activeElement, "ArrowRight");
    expect(focused()).toBe("More");
    await press(document.activeElement, "ArrowRight");
    expect(focused()).toBe("Bold");
  });
  it("ArrowLeft moves to the previous item and wraps", async () => {
    await mount("tool-bar");
    fill();
    el().querySelector("button").focus();
    await press(document.activeElement, "ArrowLeft");
    expect(focused()).toBe("More");
    await press(document.activeElement, "ArrowLeft");
    expect(focused()).toBe("Link");
  });
  it("Home and End jump; the keys it handles are cancelled, others are not", async () => {
    await mount("tool-bar");
    fill();
    el().querySelector("button").focus();
    await press(document.activeElement, "End");
    expect(focused()).toBe("More");
    await press(document.activeElement, "Home");
    expect(focused()).toBe("Bold");
    const prevented = ["ArrowRight", "ArrowDown", "Tab"].map((key) => {
      const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      document.activeElement.dispatchEvent(e);
      return e.defaultPrevented;
    });
    expect(prevented).toEqual([true, false, false]);
  });
  it("right-to-left swaps the arrows", async () => {
    await mount("tool-bar");
    fill();
    el().setAttribute("dir", "rtl");
    el().style.direction = "rtl";
    el().querySelector("button").focus();
    await press(document.activeElement, "ArrowLeft");
    expect(focused()).toBe("Link");
  });
  it("one tab stop, which follows focus", async () => {
    await mount("tool-bar");
    fill();
    const link = el().querySelectorAll("button")[2];
    link.focus();
    const stops = [...el().querySelectorAll("button, [role='button']")]
      .filter((item) => !item.disabled)
      .map((item) => item.tabIndex);
    expect(stops).toEqual([-1, 0, -1]);
  });`,
    },

    "tile-map": {
        tag: "div",
        keyboard:
            "ArrowRight/ArrowLeft step through the tiles, ArrowDown/ArrowUp go to the nearest tile in the next or previous row, Enter/Space activate (tile-activate), Escape deselects",
        aria: 'role="group" with aria-label and aria-roledescription="tile map"',
        markup: `<div class="tile-map" role="group" aria-label="" aria-roledescription="tile map" x-data="lilyTileMap()" x-bind="map">
  <!-- Consumer provides focusable [data-tile] elements (tabindex="0") and positions them; it hears tile-activate -->
</div>`,
        sel: "div.tile-map",
        extra: `${press}
// A 3 x 2 grid: a b c / d e f. jsdom has no layout, so each tile reports its own box.
const fill = () => {
  el().innerHTML = ["a", "b", "c", "d", "e", "f"].map((t) => '<div data-tile tabindex="0">' + t + "</div>").join("");
  [...el().querySelectorAll("[data-tile]")].forEach((tile, i) => {
    const left = (i % 3) * 10, top = Math.floor(i / 3) * 10;
    tile.getBoundingClientRect = () => ({ left, top, width: 10, height: 10, right: left + 10, bottom: top + 10 });
  });
  el().querySelector("[data-tile]").focus();
};
const tile = (t) => [...el().querySelectorAll("[data-tile]")].find((e) => e.textContent === t);
const focused = () => document.activeElement.textContent;`,
        test: `
  it('is role="group" named as a tile map', async () => {
    await mount("tile-map");
    expect(el().getAttribute("role")).toBe("group");
    expect(el().getAttribute("aria-roledescription")).toBe("tile map");
  });
  it("P80-T9 reads every place and its value without the drawing: a labelled group, never an img", async () => {
    await mount("tile-map");
    el().innerHTML = '<button data-tile>North, 12</button><button data-tile aria-label="South, 7">S</button>';
    expect(el().getAttribute("role")).toBe("group");
    expect(el().closest('[role="img"]')).toBeNull();
    const names = [...el().querySelectorAll("[data-tile]")].map((t) => t.getAttribute("aria-label") ?? t.textContent.trim());
    expect(names).toEqual(["North, 12", "South, 7"]);
  });
  it("ArrowRight and ArrowLeft step through the tiles and stop at the ends", async () => {
    await mount("tile-map");
    fill();
    await press(document.activeElement, "ArrowLeft");
    expect(focused()).toBe("a");
    await press(document.activeElement, "ArrowRight");
    await press(document.activeElement, "ArrowRight");
    expect(focused()).toBe("c");
    tile("f").focus();
    await press(document.activeElement, "ArrowRight");
    expect(focused()).toBe("f");
  });
  it("ArrowDown and ArrowUp go to the nearest tile in the next or previous row", async () => {
    await mount("tile-map");
    fill();
    tile("b").focus();
    await press(document.activeElement, "ArrowDown");
    expect(focused()).toBe("e");
    await press(document.activeElement, "ArrowDown");
    expect(focused()).toBe("e");
    tile("f").focus();
    await press(document.activeElement, "ArrowUp");
    expect(focused()).toBe("c");
  });
  it("a nearer row wins over a tile further down that is directly below", async () => {
    await mount("tile-map");
    fill();
    // "b" sits one row down, slightly to the right; "f" sits two rows down, directly below "a".
    const box = (left, top) => () => ({ left, top, width: 10, height: 10, right: left + 10, bottom: top + 10 });
    tile("a").getBoundingClientRect = box(0, 0);
    tile("b").getBoundingClientRect = box(5, 10);
    tile("f").getBoundingClientRect = box(0, 20);
    for (const t of ["c", "d", "e"]) tile(t).getBoundingClientRect = box(100, 0);
    tile("a").focus();
    await press(document.activeElement, "ArrowDown");
    expect(focused()).toBe("b");
  });
  it("Enter and Space dispatch tile-activate on the focused tile", async () => {
    await mount("tile-map");
    fill();
    const seen = [];
    el().addEventListener("tile-activate", (e) => seen.push(e.target.textContent));
    tile("d").focus();
    await press(document.activeElement, "Enter");
    await press(document.activeElement, " ");
    expect(seen).toEqual(["d", "d"]);
  });
  it("Escape deselects the focused tile", async () => {
    await mount("tile-map");
    fill();
    await press(document.activeElement, "Escape");
    expect(document.activeElement).toBe(document.body);
  });`,
    },

    "scroll-bar": {
        tag: "div",
        keyboard:
            "Up/Left lower and Down/Right raise by one step, Page Up/Down move ten steps, Home and End jump to the bounds",
        aria: 'role="scrollbar" with aria-label, aria-orientation, aria-controls (the scrolled element), aria-valuenow/min/max; tabindex 0',
        markup: `<div class="scroll-bar" aria-label="" aria-orientation="vertical" x-data="lilyScrollBar(50, 0, 100, 1, 10)" x-bind="bar">
  <!-- Consumer provides the thumb; it scrolls its content on lily:change -->
</div>`,
        sel: "div.scroll-bar",
        extra: `import { snippet } from "../test/mount.js";\n${press}`,
        test: `
  // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
  it("swaps the left and right arrows in right-to-left", async () => {
    await mount("scroll-bar", snippet("scroll-bar").replace('aria-orientation="vertical"', 'aria-orientation="horizontal"'));
    el().style.direction = "rtl";
    await press(el(), "ArrowLeft");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
    await press(el(), "ArrowRight");
    expect(el().getAttribute("aria-valuenow")).toBe("50");
  });
  it('is a focusable role="scrollbar" reporting value and bounds', async () => {
    await mount("scroll-bar");
    expect(el().getAttribute("role")).toBe("scrollbar");
    expect(el().getAttribute("tabindex")).toBe("0");
    expect(el().getAttribute("aria-orientation")).toBe("vertical");
    expect(["aria-valuenow", "aria-valuemin", "aria-valuemax"].map((a) => el().getAttribute(a))).toEqual(["50", "0", "100"]);
  });
  it("Down/Right raise and Up/Left lower by one step", async () => {
    await mount("scroll-bar");
    await press(el(), "ArrowDown");
    expect(el().getAttribute("aria-valuenow")).toBe("51");
    await press(el(), "ArrowRight");
    expect(el().getAttribute("aria-valuenow")).toBe("52");
    await press(el(), "ArrowUp");
    await press(el(), "ArrowLeft");
    await press(el(), "ArrowLeft");
    expect(el().getAttribute("aria-valuenow")).toBe("49");
  });
  it("Page Down/Up move by the page step and stay inside the bounds", async () => {
    await mount("scroll-bar");
    await press(el(), "PageDown");
    expect(el().getAttribute("aria-valuenow")).toBe("60");
    for (let i = 0; i < 5; i++) await press(el(), "PageDown");
    expect(el().getAttribute("aria-valuenow")).toBe("100");
    await press(el(), "PageUp");
    expect(el().getAttribute("aria-valuenow")).toBe("90");
  });
  it("Home and End jump to the bounds", async () => {
    await mount("scroll-bar", snippet("scroll-bar").replace("lilyScrollBar(50, 0, 100, 1, 10)", "lilyScrollBar(50, -20, 150, 1, 10)"));
    await press(el(), "End");
    expect(el().getAttribute("aria-valuenow")).toBe("150");
    await press(el(), "Home");
    expect(el().getAttribute("aria-valuenow")).toBe("-20");
  });
  it("announces each change with lily:change", async () => {
    await mount("scroll-bar");
    const seen = vi.fn();
    el().addEventListener("lily:change", (e) => seen(e.detail));
    await press(el(), "PageUp");
    expect(seen).toHaveBeenCalledWith({ value: 40 });
  });`,
    },
};
