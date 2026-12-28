// Family: text and form inputs. character-counter, text-area-input-with-
// character-counter, password-input-or-text-input-div, pin-input-div,
// tag-input-div, currency-input, text-input-with-search, mentions-input,
// editable, inline-edit-form, data-filter-form, newsletter-signup,
// date-time-now-input, time-picker-input, range-fieldset, chat-composer.
import { readFileSync } from "node:fs";

const press = `const press = async (target, key, init = {}) => {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
  await tick();
};
const type = async (field, text) => {
  field.value = text;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  await tick();
};`;

const withSnippet = (extra = "") =>
    `import { snippet } from "../test/mount.js";\n${press}\n${extra}`;

// Keep the sample messages and labels in the shared HTML examples.
const composer = readFileSync(
    new URL(
        "../../lily-design-system-html-headless/components/chat-composer.html",
        import.meta.url,
    ),
    "utf8",
);

export default {
    "chat-composer": {
        tag: "form",
        keyboard:
            "Enter sends through the form. Shift+Enter inserts a line break. Composition and repeated keys never send.",
        aria: "The textarea has an accessible label. The single button submits a nonempty draft or stops a busy reply.",
        markup: composer
            .slice(composer.indexOf('<form class="chat-composer"'))
            .trim()
            .replaceAll(
                '<form class="chat-composer"',
                '<form class="chat-composer" x-data="lilyChatComposer"',
            )
            .replaceAll(
                'class="chat-composer-input"',
                'class="chat-composer-input" x-bind="draft"',
            ),
        sel: "form.chat-composer",
        test: `
  it("uses the form element", async () => {
    await mount("chat-composer");
    expect(el().tagName.toLowerCase()).toBe("form");
  });`,
    },
    "character-counter": {
        tag: "span",
        keyboard: "None (passive element)",
        aria: 'the visible count is aria-hidden; a visually hidden role="status" (named by aria-label) takes it once typing pauses (announceDelay, default 1000 ms), so a run of keystrokes is announced once; data-count, data-max, data-remaining, data-over-limit, data-below-threshold on the root. The fourth argument of lilyCharacterCounter takes threshold (below it the status says nothing), unit ("utf16" by default, as a native maxlength counts; "grapheme" counts an emoji as one; "codepoint") and format (your words, given count, max, remaining and over)',
        markup: `<input id="character-counter-field-1" type="text" aria-label="">
<span class="character-counter" x-data="lilyCharacterCounter(20, 'character-counter-field-1')" x-bind="counter"><span class="character-counter-text" x-bind="counterShown"></span><span class="character-counter-status screen-reader-span" aria-label="" x-bind="counterStatus"></span></span>`,
        sel: "span.character-counter",
        extra: `${withSnippet()}\nconst field = () => document.getElementById("character-counter-field-1");\nconst shown = () => el().querySelector(".character-counter-text");\nconst status = () => el().querySelector('[role="status"]');`,
        test: `
  it("shows an aria-hidden count and a hidden status, both 0 / max at first", async () => {
    await mount("character-counter");
    expect(el().hasAttribute("role")).toBe(false);
    expect(el().hasAttribute("aria-live")).toBe(false);
    expect(shown().getAttribute("aria-hidden")).toBe("true");
    expect(shown().textContent).toBe("0 / 20");
    expect(status().textContent).toBe("0 / 20");
    expect(el().getAttribute("data-remaining")).toBe("20");
    expect(el().hasAttribute("data-over-limit")).toBe(false);
  });
  it("follows the field it counts", async () => {
    await mount("character-counter");
    await type(field(), "hello");
    expect(shown().textContent).toBe("5 / 20");
    expect(el().getAttribute("data-count")).toBe("5");
    expect(el().getAttribute("data-remaining")).toBe("15");
  });
  it("flags data-over-limit only past the maximum", async () => {
    await mount("character-counter");
    await type(field(), "x".repeat(20));
    expect(el().hasAttribute("data-over-limit")).toBe(false);
    await type(field(), "x".repeat(23));
    expect(el().hasAttribute("data-over-limit")).toBe(true);
    expect(el().getAttribute("data-remaining")).toBe("-3");
  });
  it("a run of keystrokes is announced once, after the pause", async () => {
    await mount("character-counter");
    vi.useFakeTimers();
    for (const text of ["a", "ab", "abc"]) {
      field().value = text;
      field().dispatchEvent(new Event("input"));
      await vi.advanceTimersByTimeAsync(300);
    }
    expect(shown().textContent).toBe("3 / 20");
    expect(status().textContent).toBe("0 / 20");
    await vi.advanceTimersByTimeAsync(1000);
    expect(status().textContent).toBe("3 / 20");
    vi.useRealTimers();
  });
  it("speaks from the threshold, in the consumer's words, counting what a person sees", async () => {
    const options = "20, 'character-counter-field-1', 1000, { threshold: 2, unit: 'grapheme', format: (m) => m.over ? 'Over: ' + (m.count - m.max) : 'Left: ' + m.remaining })";
    await mount("character-counter", snippet("character-counter").replace("20, 'character-counter-field-1')", options));
    expect(shown().textContent).toBe("Left: 20");
    expect(status().textContent).toBe("");
    expect(el().hasAttribute("data-below-threshold")).toBe(true);
    vi.useFakeTimers();
    field().value = "a👍🏽";
    field().dispatchEvent(new Event("input"));
    await vi.advanceTimersByTimeAsync(1100);
    expect(status().textContent).toBe("Left: 18");
    expect(el().hasAttribute("data-below-threshold")).toBe(false);
    field().value = "x".repeat(23);
    field().dispatchEvent(new Event("input"));
    await vi.advanceTimersByTimeAsync(1100);
    expect(status().textContent).toBe("Over: 3");
    vi.useRealTimers();
  });
  it("without a maximum it shows just the count", async () => {
    await mount("character-counter", snippet("character-counter").replace("lilyCharacterCounter(20,", "lilyCharacterCounter(null,"));
    await type(field(), "abc");
    expect(shown().textContent).toBe("3");
    expect(el().hasAttribute("data-max")).toBe(false);
    expect(el().hasAttribute("data-over-limit")).toBe(false);
  });`,
    },

    "text-area-input": {
        tag: "textarea",
        keyboard: "native <textarea> behaviour only",
        aria: "aria-label for accessible name",
        notes: [
            "  Auto-resize: add x-lily-auto-resize and the field grows and shrinks with its text, rows staying its smallest height.",
            "    With x-model write the name it binds,",
            '    x-lily-auto-resize="text", so it also refits when a script changes the text (tasks.md P87-T16)',
        ],
        markup: `<textarea class="text-area-input" aria-label="Example"></textarea>`,
        sel: "textarea.text-area-input",
        extra: withSnippet(),
        test: `
  it("x-lily-auto-resize fits the height to the text, on typing and when the bound text changes; without it nothing is set", async () => {
    await mount("text-area-input");
    expect(el().hasAttribute("data-auto-resize")).toBe(false);
    expect(el().style.height).toBe("");
    let height = 72;
    const spy = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(() => height);
    await mount("text-area-input", '<div x-data="{ text: 1 }"><textarea class="text-area-input" aria-label="Notes" x-model="text" x-lily-auto-resize="text"></textarea><button @click="text = 2">Set</button></div>');
    expect(el().getAttribute("data-auto-resize")).toBe("");
    expect(el().style.height).toBe("72px");
    height = 24;
    await type(el(), "");
    expect(el().style.height).toBe("24px");
    height = 48;
    document.querySelector("button").click(); await tick();
    expect(el().style.height).toBe("48px");
    await mount("text-area-input", '<textarea class="text-area-input" aria-label="Notes" x-lily-auto-resize></textarea>');
    expect(el().style.height).toBe("48px");
    spy.mockRestore();
  });`,
    },

    "text-area-input-with-character-counter": {
        tag: "div",
        keyboard: "native textarea keys; the counter updates as you type",
        aria: "aria-label names the textarea; aria-describedby links it to the counter, whose visible count is aria-hidden and whose hidden role=status takes it once typing pauses",
        markup: `<div class="text-area-input-with-character-counter" x-data="lilyCountedTextarea(20)">
  <textarea class="text-area-input-with-character-counter-textarea" aria-label="" aria-describedby="text-area-input-with-character-counter-count-1" x-bind="textarea"></textarea>
  <span class="text-area-input-with-character-counter-count" id="text-area-input-with-character-counter-count-1" x-bind="counter"><span x-bind="counterShown"></span><span class="screen-reader-span" x-bind="counterStatus"></span></span>
</div>`,
        sel: "div.text-area-input-with-character-counter",
        extra: withSnippet(
            `const area = () => el().querySelector("textarea");\nconst count = () => el().querySelector("span");\nconst shown = () => count().querySelector('[aria-hidden="true"]');\nconst status = () => count().querySelector('[role="status"]');`,
        ),
        test: `
  it("links the textarea to a counter that is not live itself", async () => {
    await mount("text-area-input-with-character-counter");
    expect(area().getAttribute("aria-describedby")).toBe(count().id);
    expect(el().querySelector("[aria-live]")).toBeNull();
    expect(shown().textContent).toBe("0 / 20");
    expect(status().textContent).toBe("0 / 20");
  });
  it("updates as the user types", async () => {
    await mount("text-area-input-with-character-counter");
    await type(area(), "hello world");
    expect(shown().textContent).toBe("11 / 20");
    expect(area().hasAttribute("aria-invalid")).toBe(false);
  });
  it("flags the textarea invalid and the counter over limit past the maximum", async () => {
    await mount("text-area-input-with-character-counter");
    await type(area(), "x".repeat(21));
    expect(area().getAttribute("aria-invalid")).toBe("true");
    expect(count().hasAttribute("data-over-limit")).toBe(true);
    await type(area(), "x".repeat(5));
    expect(area().hasAttribute("aria-invalid")).toBe(false);
  });`,
    },

    "password-input-or-text-input-div": {
        tag: "div",
        keyboard: "Enter or Space on the toggle button shows or hides the password",
        aria: "the toggle is a button with aria-pressed; aria-label names the input and the button; autocomplete=current-password",
        markup: `<div class="password-input-or-text-input-div" x-data="lilyPasswordToggle()">
  <input class="password-input-or-text-input-div-input" type="password" aria-label="" x-bind="input">
  <button class="password-input-or-text-input-div-toggle" aria-label="" x-bind="toggle"><!-- Consumer provides toggle icon or text --></button>
</div>`,
        sel: "div.password-input-or-text-input-div",
        extra: `const input = () => el().querySelector("input");\nconst toggle = () => el().querySelector("button");`,
        test: `
  it("starts masked with the password-manager hint", async () => {
    await mount("password-input-or-text-input-div");
    expect(input().type).toBe("password");
    expect(input().getAttribute("autocomplete")).toBe("current-password");
    expect(input().getAttribute("spellcheck")).toBe("false");
    expect(toggle().getAttribute("aria-pressed")).toBe("false");
  });
  it("the toggle switches the input between password and text", async () => {
    await mount("password-input-or-text-input-div");
    input().value = "secret";
    toggle().click(); await tick();
    expect(input().type).toBe("text");
    expect(input().value).toBe("secret");
    expect(toggle().getAttribute("aria-pressed")).toBe("true");
    toggle().click(); await tick();
    expect(input().type).toBe("password");
  });`,
    },

    "pin-input-div": {
        tag: "div",
        keyboard:
            "a digit moves on; Backspace on an empty box moves back; ArrowLeft/ArrowRight move; paste fills the boxes",
        aria: 'role="group" with aria-label; one-digit inputs with inputmode="numeric" and maxlength="1"; data-value holds the combined value',
        markup: `<div class="pin-input-div" role="group" aria-label="" x-data="lilyPinInput()">
${[1, 2, 3, 4].map((n) => `  <input class="pin-input-div-digit" aria-label="" x-bind="digit(${n - 1})">`).join("\n")}
</div>`,
        sel: "div.pin-input-div",
        extra: `${press}\nconst boxes = () => [...el().querySelectorAll("input")];
const paste = (box, text) => {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  event.clipboardData = { getData: () => text };
  box.dispatchEvent(event);
};`,
        test: `
  // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
  it("swaps the left and right arrows in right-to-left", async () => {
    await mount("pin-input-div");
    for (const box of boxes()) box.style.direction = "rtl";
    boxes()[0].focus();
    await press(boxes()[0], "ArrowLeft");
    expect(document.activeElement).toBe(boxes()[1]);
    await press(boxes()[1], "ArrowRight");
    expect(document.activeElement).toBe(boxes()[0]);
  });
  it("is a group of numeric single-character inputs", async () => {
    await mount("pin-input-div");
    expect(el().getAttribute("role")).toBe("group");
    expect(boxes()).toHaveLength(4);
    expect(boxes().every((b) => b.getAttribute("inputmode") === "numeric" && b.getAttribute("maxlength") === "1")).toBe(true);
  });
  it("a digit fills its box and moves focus on", async () => {
    await mount("pin-input-div");
    boxes()[0].focus();
    await type(boxes()[0], "7");
    expect(boxes()[0].value).toBe("7");
    expect(document.activeElement).toBe(boxes()[1]);
    expect(el().dataset.value).toBe("7");
  });
  it("drops anything that is not a digit", async () => {
    await mount("pin-input-div");
    boxes()[0].focus();
    await type(boxes()[0], "a");
    expect(boxes()[0].value).toBe("");
    expect(document.activeElement).toBe(boxes()[0]);
  });
  it("Backspace on an empty box clears and focuses the previous one; arrows move", async () => {
    await mount("pin-input-div");
    boxes()[0].value = "5";
    boxes()[1].focus();
    await press(boxes()[1], "Backspace");
    expect(boxes()[0].value).toBe("");
    expect(document.activeElement).toBe(boxes()[0]);
    await press(boxes()[0], "ArrowRight");
    expect(document.activeElement).toBe(boxes()[1]);
    await press(boxes()[1], "ArrowLeft");
    expect(document.activeElement).toBe(boxes()[0]);
  });
  it("composition and text selection do not erase digits or move between boxes", async () => {
    await mount("pin-input-div");
    const [one, two] = boxes();
    one.value = "5";
    two.focus();
    two.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", isComposing: true, bubbles: true }));
    two.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true }));
    expect(one.value).toBe("5");
    expect(document.activeElement).toBe(two);
  });
  it("reset republishes the restored digits without a completion event", async () => {
    await mount("pin-input-div", '<form><div class="pin-input-div" x-data="lilyPinInput()"><input x-bind="digit(0)"><input x-bind="digit(1)"><input x-bind="digit(2)"><input x-bind="digit(3)"></div></form>');
    const done = vi.fn();
    el().addEventListener("lily:complete", done);
    boxes()[0].defaultValue = "1";
    paste(boxes()[0], "9876");
    boxes()[0].form.reset();
    await tick();
    expect(el().dataset.value).toBe("1");
    expect(done).toHaveBeenCalledTimes(1);
  });
  it("a paste spreads digits across the boxes and announces completion", async () => {
    await mount("pin-input-div");
    const done = vi.fn();
    el().addEventListener("lily:complete", (e) => done(e.detail));
    paste(boxes()[0], "12-34"); await tick();
    expect(boxes().map((b) => b.value)).toEqual(["1", "2", "3", "4"]);
    expect(done).toHaveBeenCalledWith({ value: "1234" });
    expect(document.activeElement).toBe(boxes()[3]);
  });`,
    },

    "tag-input-div": {
        tag: "div",
        keyboard:
            "Enter adds the trimmed text as a tag; Backspace on an empty field removes the last tag",
        aria: 'role="group" with aria-label; the text field has its own aria-label; each remove button needs an aria-label',
        notes: [
            "Options: lilyTagInputDiv(tags, { onadd, parse }). onadd(tag) returning false rejects a tag and the field keeps it;",
            "  parse(text) returns several tags: Enter adds each, and a paste that splits into two or more adds them",
        ],
        markup: `<div class="tag-input-div" role="group" aria-label="" x-data="lilyTagInputDiv()">
  <ul class="tag-input-div-list">
    <template x-for="tag in tags" :key="tag">
      <li class="tag-input-div-list-item">
        <span x-text="tag"></span>
        <button type="button" class="tag-input-div-list-item-remove" aria-label="" @click="remove(tag)"><!-- Consumer provides remove label --></button>
      </li>
    </template>
  </ul>
  <input class="tag-input-div-field" aria-label="" x-bind="input">
</div>`,
        sel: "div.tag-input-div",
        extra: `${press}\nconst field = () => el().querySelector("input");
const tags = () => [...el().querySelectorAll(".tag-input-div-list-item span")].map((s) => s.textContent);
const add = async (text) => { field().value = text; await press(field(), "Enter"); };`,
        test: `
  it("starts with no tags", async () => {
    await mount("tag-input-div");
    expect(tags()).toEqual([]);
  });
  it("Enter adds the trimmed text, clears the field and announces it", async () => {
    await mount("tag-input-div");
    const seen = vi.fn();
    el().addEventListener("lily:add", (e) => seen(e.detail));
    await add("  red  ");
    expect(tags()).toEqual(["red"]);
    expect(field().value).toBe("");
    expect(seen).toHaveBeenCalledWith({ value: "red", tags: ["red"] });
  });
  it("ignores blank text and duplicates, and does not submit a form", async () => {
    await mount("tag-input-div");
    const added = vi.fn();
    el().addEventListener("lily:add", added);
    await add("   ");
    await add("red");
    await add("red");
    expect(tags()).toEqual(["red"]);
    expect(added).toHaveBeenCalledTimes(1);
    field().value = "blue";
    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    field().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
  it("Backspace on an empty field removes the last tag; a remove button removes its own", async () => {
    await mount("tag-input-div");
    await add("red"); await add("green"); await add("blue");
    await press(field(), "Backspace");
    expect(tags()).toEqual(["red", "green"]);
    el().querySelectorAll(".tag-input-div-list-item-remove")[0].click(); await tick();
    expect(tags()).toEqual(["green"]);
  });

    // P96-T16: a tag input whose draft survives a rejection.
    it("an onadd option that returns false rejects the tag and keeps the text", async () => {
        const html = snippet("tag-input-div").replace(
            'x-data="lilyTagInputDiv()"',
            'x-data="lilyTagInputDiv([], { onadd: (tag) => tag.length <= 3 })"',
        );
        await mount("tag-input-div", html);
        const added = vi.fn();
        el().addEventListener("lily:add", added);
        await add("too long");
        expect(tags()).toEqual([]);
        expect(added).not.toHaveBeenCalled();
        expect(field().value).toBe("too long");
        await add("red");
        expect(tags()).toEqual(["red"]);
        expect(field().value).toBe("");
    });`,
    },

    "currency-input": {
        tag: "input",
        keyboard: "None (passive element); native text entry",
        aria: 'aria-label names the input; inputmode="decimal"; aria-invalid when unreadable or outside min / max; data-currency-code carries the ISO 4217 code',
        notes: [
            "Currency: lilyCurrencyInput(currencyCode, min, max, options) -- currencyCode is REQUIRED (ISO 4217), never defaulted; GBP below is only an example.",
            "Options: locale (BCP 47, whose separators the text is read with; without it the text is read as a plain number), minError and maxError (your words; the form then does not submit).",
        ],
        markup: `<input class="currency-input" aria-label="" x-data="lilyCurrencyInput('GBP', 0, 100)" x-bind="input">`,
        sel: "input.currency-input",
        extra: press,
        test: `
  it("is a decimal text field carrying its currency code", async () => {
    await mount("currency-input");
    expect(el().type).toBe("text");
    expect(el().getAttribute("inputmode")).toBe("decimal");
    expect(el().getAttribute("data-currency-code")).toBe("GBP");
  });
  it("keeps what was typed and marks what it cannot read", async () => {
    await mount("currency-input");
    await type(el(), "12,50");
    expect(el().value).toBe("12,50");
    expect(el().getAttribute("data-amount-invalid")).toBe("not-a-number");
    expect(el().getAttribute("aria-invalid")).toBe("true");
    await type(el(), "12.50");
    expect(el().hasAttribute("data-amount-invalid")).toBe(false);
  });
  it("reads a locale's decimal comma and holds the limits with the consumer's words", async () => {
    await mount(
      "currency-input",
      '<form><input class="currency-input" x-data="lilyCurrencyInput(\\'EUR\\', 1.5, 100, { locale: \\'fr-FR\\', maxError: \\'Trop\\' })" x-bind="input" /></form>',
    );
    await type(el(), "100,00");
    expect(el().validationMessage).toBe("");
    await type(el(), "100,01");
    expect(el().getAttribute("data-amount-out-of-range")).toBe("max");
    expect(el().validationMessage).toBe("Trop");
    await type(el(), "1,49");
    expect(el().getAttribute("data-amount-out-of-range")).toBe("min");
    expect(el().validationMessage).toBe("");
  });
  it("restores the default validity after reset without discarding a newer edit", async () => {
    await mount("currency-input", '<form><input class="currency-input" value="5" x-data="lilyCurrencyInput(\\'EUR\\', 1, 10, { maxError: \\'High\\' })" x-bind="input" /></form>');
    await type(el(), "?");
    const form = el().form;
    form.addEventListener("reset", event => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(el().getAttribute("aria-invalid")).toBe("true");
    form.reset();
    await tick();
    await tick();
    expect(el().value).toBe("5");
    expect(el().hasAttribute("data-amount-invalid")).toBe(false);
    expect(el().hasAttribute("aria-invalid")).toBe(false);
    form.reset();
    await type(el(), "11");
    await tick();
    expect(el().validationMessage).toBe("High");
    expect(el().getAttribute("aria-invalid")).toBe("true");
  });
  it("checks the selected currency's precision without stripping typed digits", async () => {
    await mount(
      "currency-input",
      \`<form><input class="currency-input" name="amount" value="١٢٫٥٠٠"
        x-data="lilyCurrencyInput('KWD', 0, 20, { locale: 'ar-KW-u-nu-arab' })" x-bind="input" /></form>\`,
    );
    const field = el();
    await type(field, "١٫٢٣٤٥");
    expect(field.dataset.amountInvalid).toBe("decimals");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(new FormData(field.form).get("amount")).toBe("١٫٢٣٤٥");
    field.form.reset();
    await tick();
    await tick();
    expect(field.value).toBe("١٢٫٥٠٠");
    expect(field.dataset.amountInvalid).toBeUndefined();
    expect(field.hasAttribute("aria-invalid")).toBe(false);
    await type(field, "9".repeat(310));
    expect(field.dataset.amountInvalid).toBe("not-a-number");
    expect(field.dataset.amountOutOfRange).toBeUndefined();
  });
  it("flags aria-invalid outside min and max", async () => {
    await mount("currency-input");
    await type(el(), "150");
    expect(el().getAttribute("aria-invalid")).toBe("true");
    await type(el(), "50");
    expect(el().hasAttribute("aria-invalid")).toBe(false);
  });
  it("never defaults the currency code when the plugin is called without one", async () => {
    await mount("currency-input", '<input class="currency-input" x-data="lilyCurrencyInput()" x-bind="input" />');
    expect(el().hasAttribute("data-currency-code")).toBe(false);
  });`,
    },

    "search-input": {
        tag: "input",
        keyboard:
            "Escape clears the text, and keeps a dialog or popup around the field open; standard text input keys otherwise",
        aria: "the search input's implicit searchbox role, aria-label for accessible name",
        markup: `<input class="search-input" type="search" aria-label="" x-data x-lily-search-input />`,
        sel: "input.search-input",
        test: `
  const escape = () => {
    const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    el().dispatchEvent(event);
    return event;
  };
  it("is a search field", async () => {
    await mount("search-input");
    expect(el().type).toBe("search");
  });
  it("Escape clears the text, fires input and stops there", async () => {
    await mount("search-input");
    const inputs = vi.fn();
    const outside = vi.fn();
    el().addEventListener("input", inputs);
    document.body.addEventListener("keydown", outside);
    el().value = "lily";
    const event = escape();
    document.body.removeEventListener("keydown", outside);
    expect(el().value).toBe("");
    expect(inputs).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
    expect(outside).not.toHaveBeenCalled();
  });
  it("Escape on an empty field passes through", async () => {
    await mount("search-input");
    expect(escape().defaultPrevented).toBe(false);
  });`,
    },

    "text-input-with-search": {
        tag: "div",
        keyboard:
            "Tab between the field and the button; Enter in the field, or Enter/Space on the button, searches",
        aria: 'role="search" with aria-label; the field and the button each have an aria-label',
        markup: `<div class="text-input-with-search" role="search" aria-label="" x-data="lilySearch()">
  <input class="text-input-with-search-input" aria-label="" x-bind="input">
  <button class="text-input-with-search-button" aria-label="" x-bind="button"><!-- Consumer provides icon or text --></button>
</div>`,
        sel: "div.text-input-with-search",
        extra: `${press}\nconst field = () => el().querySelector("input");\nconst button = () => el().querySelector("button");`,
        test: `
  it("is a search landmark with a text field and a button", async () => {
    await mount("text-input-with-search");
    expect(el().getAttribute("role")).toBe("search");
    expect(field().type).toBe("text");
    expect(button().type).toBe("button");
  });
  it("Enter in the field searches with the current value", async () => {
    await mount("text-input-with-search");
    const seen = vi.fn();
    el().addEventListener("lily:search", (e) => seen(e.detail));
    await type(field(), "lily");
    await press(field(), "Enter");
    expect(seen).toHaveBeenCalledWith({ value: "lily" });
  });
  it("the button searches too", async () => {
    await mount("text-input-with-search");
    const seen = vi.fn();
    el().addEventListener("lily:search", (e) => seen(e.detail));
    await type(field(), "design");
    button().click(); await tick();
    expect(seen).toHaveBeenCalledWith({ value: "design" });
  });`,
    },

    "mentions-input": {
        tag: "div",
        keyboard:
            "type the trigger character to open; ArrowDown/ArrowUp move; Enter inserts; Escape closes",
        aria: 'the input is role="combobox" with aria-haspopup="listbox", aria-expanded, aria-autocomplete="list", aria-activedescendant; suggestions are a role="listbox" of role="option"',
        markup: `<div class="mentions-input" data-trigger-char="@" x-data="lilyMentions('@')">
  <input class="mentions-input-control" type="text" aria-label="" aria-haspopup="listbox" aria-expanded="false" aria-autocomplete="list" aria-controls="mentions-input-suggestions-1" x-bind="input">
  <div class="mentions-input-suggestions" id="mentions-input-suggestions-1" role="listbox" aria-label="" hidden x-bind="panel">
${[1, 2, 3].map((n) => `    <div class="mentions-input-option" x-bind="option('mentions-input-option-${n}')"><!-- Consumer provides suggestion --></div>`).join("\n")}
  </div>
</div>`,
        sel: "div.mentions-input",
        extra: `${press}\nconst input = () => el().querySelector("input");
const panel = () => el().querySelector(".mentions-input-suggestions");
const opts = () => [...el().querySelectorAll(".mentions-input-option")];
const label = async () => { ["Alice", "Alan", "Bob"].forEach((t, i) => (opts()[i].textContent = t)); await tick(); };`,
        test: `
  it("starts closed with the combobox contract on the input", async () => {
    await mount("mentions-input");
    expect(input().getAttribute("role")).toBe("combobox");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(panel().hidden).toBe(true);
  });
  it("opens when the trigger character is typed and filters by what follows", async () => {
    await mount("mentions-input"); await label();
    await type(input(), "hi");
    expect(panel().hidden).toBe(true);
    await type(input(), "hi @al");
    expect(panel().hidden).toBe(false);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(opts().map((o) => o.hidden)).toEqual([false, false, true]);
  });
  it("closes once the mention is finished by a space", async () => {
    await mount("mentions-input"); await label();
    await type(input(), "hi @al");
    await type(input(), "hi @al ");
    expect(panel().hidden).toBe(true);
  });
  it("arrows move the active option and Enter inserts it in place of the query", async () => {
    await mount("mentions-input"); await label();
    await type(input(), "hi @al");
    await press(input(), "ArrowDown");
    await press(input(), "ArrowDown");
    expect(input().getAttribute("aria-activedescendant")).toBe(opts()[1].id);
    await press(input(), "Enter");
    expect(input().value).toBe("hi @Alan ");
    expect(panel().hidden).toBe(true);
  });
  it("Escape closes the suggestions", async () => {
    await mount("mentions-input"); await label();
    await type(input(), "@");
    await press(input(), "Escape");
    expect(panel().hidden).toBe(true);
    expect(input().getAttribute("aria-expanded")).toBe("false");
  });`,
    },

    editable: {
        tag: "div",
        keyboard:
            "Enter, Space (the button's own keys) or a click edits; Enter confirms; Escape cancels",
        aria: 'the display is a native button named "value, label", disabled when the editable is; the field is named by the label',
        markup: `<div class="editable" x-data="lilyEditable('', false, '')">
  <button class="editable-button" x-bind="display"></button>
  <input class="editable-input" x-bind="input" hidden>
</div>`,
        sel: "div.editable",
        extra: withSnippet(`const display = () => el().querySelector(".editable-button");\nconst field = () => el().querySelector("input");
const named = (args) => snippet("editable").replace("lilyEditable('', false, '')", "lilyEditable(" + args + ")");`),
        test: `
  it("shows the display as a button and hides the field", async () => {
    await mount("editable", named("'Joel', false, 'Name'"));
    expect(display().tagName).toBe("BUTTON");
    expect(display().getAttribute("type")).toBe("button");
    expect(display().hasAttribute("role")).toBe(false);
    expect(display().textContent).toBe("Joel");
    expect(display().getAttribute("aria-label")).toBe("Joel, Name");
    expect(field().hidden).toBe(true);
  });
  it("the name is the label alone while the value is empty", async () => {
    await mount("editable", named("'', false, 'Name'"));
    expect(display().getAttribute("aria-label")).toBe("Name");
  });
  it("a click (what Enter and Space do on a button) starts editing and focuses the field", async () => {
    for (const start of [() => display().click()]) {
      await mount("editable", named("'Joel', false, 'Name'"));
      await start(); await tick();
      expect(display().hidden).toBe(true);
      expect(field().hidden).toBe(false);
      expect(field().value).toBe("Joel");
      expect(field().getAttribute("aria-label")).toBe("Name");
      expect(document.activeElement).toBe(field());
    }
  });
  it("Enter confirms the draft, announces it and returns focus to the display", async () => {
    await mount("editable", named("'Joel', false, 'Name'"));
    const seen = vi.fn();
    el().addEventListener("lily:change", (e) => seen(e.detail));
    display().click(); await tick();
    await type(field(), "Ada");
    await press(field(), "Enter"); await tick();
    expect(display().textContent).toBe("Ada");
    expect(display().hidden).toBe(false);
    expect(seen).toHaveBeenCalledWith({ value: "Ada" });
    expect(document.activeElement).toBe(display());
  });
  it("Escape discards the draft", async () => {
    await mount("editable", named("'Joel', false, 'Name'"));
    display().click(); await tick();
    await type(field(), "Ada");
    await press(field(), "Escape"); await tick();
    expect(display().textContent).toBe("Joel");
    expect(field().hidden).toBe(true);
  });
  it("when disabled the button is disabled and does not edit", async () => {
    await mount("editable", named("'Joel', false, 'Name', true"));
    expect(display().disabled).toBe(true);
    display().click(); await tick();
    expect(field().hidden).toBe(true);
  });`,
    },

    "inline-edit-form": {
        tag: "form",
        keyboard: "Enter submits and leaves edit mode; Escape cancels and leaves edit mode",
        aria: "aria-label names the form; the form is tabindex -1 and takes focus when it opens",
        markup: `<div x-data="lilyInlineEditForm()">
  <button class="inline-edit-form-edit" x-bind="editButton"><!-- Consumer provides edit label --></button>
  <form class="inline-edit-form" aria-label="" hidden x-bind="form">
    <input name="title" aria-label="">
    <button type="submit"><!-- Consumer provides save label --></button>
  </form>
</div>`,
        sel: "form.inline-edit-form",
        extra: `${press}\nconst edit = () => document.querySelector(".inline-edit-form-edit");`,
        test: `
  it("starts as a hidden form with an edit button", async () => {
    await mount("inline-edit-form");
    expect(el().hidden).toBe(true);
    expect(el().getAttribute("tabindex")).toBe("-1");
    expect(edit().hidden).toBe(false);
  });
  it("the edit button opens the form and moves focus to it", async () => {
    await mount("inline-edit-form");
    edit().click(); await tick(); await tick();
    expect(el().hidden).toBe(false);
    expect(edit().hidden).toBe(true);
    expect(document.activeElement).toBe(el());
  });
  it("submit is prevented, announces the values and leaves edit mode", async () => {
    await mount("inline-edit-form");
    const seen = vi.fn();
    document.body.addEventListener("lily:submit", (e) => seen(e.detail));
    edit().click(); await tick();
    el().querySelector("input").value = "Dr";
    const event = new Event("submit", { bubbles: true, cancelable: true });
    el().dispatchEvent(event); await tick();
    expect(event.defaultPrevented).toBe(true);
    expect(seen).toHaveBeenCalledWith({ values: { title: "Dr" } });
    expect(el().hidden).toBe(true);
  });
  it("Escape cancels and leaves edit mode", async () => {
    await mount("inline-edit-form");
    const cancelled = vi.fn();
    document.body.addEventListener("lily:cancel", cancelled);
    edit().click(); await tick();
    await press(el().querySelector("input"), "Escape");
    expect(el().hidden).toBe(true);
    expect(cancelled).toHaveBeenCalled();
  });

    // P96-T16: inline creation keeps the form open after a submit, so the caller can start a fresh draft in the same
    // field, or keep a rejected value as typed.
    it("closeOnSubmit false keeps the form open after a submit", async () => {
        const html = snippet("inline-edit-form").replace(
            'x-data="lilyInlineEditForm()"',
            'x-data="lilyInlineEditForm(false, { closeOnSubmit: false })"',
        );
        await mount("inline-edit-form", html);
        const seen = vi.fn();
        document.body.addEventListener("lily:submit", seen);
        edit().click();
        await tick();
        const event = new Event("submit", { bubbles: true, cancelable: true });
        el().dispatchEvent(event);
        await tick();
        expect(event.defaultPrevented).toBe(true);
        expect(seen).toHaveBeenCalledOnce();
        expect(el().hidden).toBe(false);
    });`,
    },

    "data-filter-form": {
        tag: "form",
        keyboard: "None (passive element); native form keys",
        aria: 'role="search" with aria-label',
        markup: `<form class="data-filter-form" role="search" aria-label="" x-data="lilyDataFilterForm()" x-bind="form">
  <!-- Consumer provides form fields -->
  <input name="q" aria-label="">
  <button type="submit"><!-- Consumer provides apply label --></button>
  <button type="reset"><!-- Consumer provides reset label --></button>
</form>`,
        sel: "form.data-filter-form",
        test: `
  it("is a search landmark form", async () => {
    await mount("data-filter-form");
    expect(el().getAttribute("role")).toBe("search");
  });
  it("submit never navigates; it announces the field values", async () => {
    await mount("data-filter-form");
    const seen = vi.fn();
    el().addEventListener("lily:filter", (e) => seen(e.detail));
    el().querySelector("input").value = "tea";
    const event = new Event("submit", { bubbles: true, cancelable: true });
    el().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(seen).toHaveBeenCalledWith({ values: { q: "tea" } });
  });
  it("reset announces lily:reset and clears the fields", async () => {
    await mount("data-filter-form");
    const seen = vi.fn();
    el().addEventListener("lily:reset", seen);
    el().querySelector("input").value = "tea";
    el().reset(); await tick();
    expect(seen).toHaveBeenCalled();
    expect(el().querySelector("input").value).toBe("");
  });`,
    },

    "newsletter-signup": {
        tag: "form",
        keyboard: "native form keys: Tab through the field and button, Enter submits",
        aria: 'aria-label names the form; data-state mirrors the state; success is role="status" aria-live="polite", error is role="alert"; each hidden outside its state',
        markup: `<form class="newsletter-signup" aria-label="" x-data="lilyNewsletterSignup()" x-bind="form">
  <header class="newsletter-signup-header">
    <h3 class="newsletter-signup-heading"><!-- Consumer provides heading text (optional) --></h3>
    <p class="newsletter-signup-description"><!-- Consumer provides description text (optional) --></p>
  </header>
  <label class="newsletter-signup-label">
    <!-- Consumer provides email label text -->
    <input type="email" class="newsletter-signup-input newsletter-signup-email" placeholder="" x-bind="field">
  </label>
  <button type="submit" class="newsletter-signup-submit" x-bind="submit"><!-- Consumer provides submit button text --></button>
  <p class="newsletter-signup-success" role="status" aria-live="polite" hidden x-bind="success"><!-- Consumer provides success message text --></p>
  <p class="newsletter-signup-error" role="alert" hidden x-bind="error"><!-- Consumer provides error message text --></p>
</form>`,
        sel: "form.newsletter-signup",
        extra: withSnippet(`const email = () => el().querySelector(".newsletter-signup-email");
const submit = () => el().querySelector(".newsletter-signup-submit");
const success = () => el().querySelector(".newsletter-signup-success");
const error = () => el().querySelector(".newsletter-signup-error");
const inState = (state) => snippet("newsletter-signup").replace("lilyNewsletterSignup()", "lilyNewsletterSignup('" + state + "')");`),
        test: `
  it("starts idle with both messages hidden and the controls enabled", async () => {
    await mount("newsletter-signup");
    expect(el().getAttribute("data-state")).toBe("idle");
    expect(success().hidden).toBe(true);
    expect(error().hidden).toBe(true);
    expect(email().disabled).toBe(false);
    expect(submit().disabled).toBe(false);
  });
  it("submitting disables the field and the button", async () => {
    await mount("newsletter-signup", inState("submitting"));
    expect(el().getAttribute("data-state")).toBe("submitting");
    expect(email().disabled).toBe(true);
    expect(submit().disabled).toBe(true);
  });
  it("success shows the polite status only; error shows the alert only", async () => {
    await mount("newsletter-signup", inState("success"));
    expect(success().hidden).toBe(false);
    expect(error().hidden).toBe(true);
    expect(success().getAttribute("role")).toBe("status");
    await mount("newsletter-signup", inState("error"));
    expect(error().hidden).toBe(false);
    expect(success().hidden).toBe(true);
    expect(error().getAttribute("role")).toBe("alert");
  });
  it("submit is prevented and announces the email so the consumer can move the state on", async () => {
    await mount("newsletter-signup");
    const seen = vi.fn();
    el().addEventListener("lily:submit", (e) => seen(e.detail));
    email().value = "a@example.com";
    const event = new Event("submit", { bubbles: true, cancelable: true });
    el().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(seen).toHaveBeenCalledWith({ email: "a@example.com" });
  });`,
    },

    "date-time-now-input": {
        tag: "div",
        keyboard:
            "Tab between the date, the time and the Now button; Enter or Space on Now fills both",
        aria: 'role="group" with aria-label; the date input, the time input and the button each have an aria-label',
        markup: `<div class="date-time-now-input" role="group" aria-label="" x-data="lilyDateTimeNow()">
  <input class="date-time-now-input-date" type="date" aria-label="" x-model="date">
  <input class="date-time-now-input-time" type="time" aria-label="" x-model="time">
  <button class="date-time-now-input-now" aria-label="" x-bind="nowButton"><!-- Consumer provides button text --></button>
</div>`,
        sel: "div.date-time-now-input",
        extra: `const date = () => el().querySelector("input[type=date]");\nconst time = () => el().querySelector("input[type=time]");\nconst now = () => el().querySelector("button");`,
        test: `
  it("is a group with a date input, a time input and a Now button", async () => {
    await mount("date-time-now-input");
    expect(el().getAttribute("role")).toBe("group");
    expect(date().value).toBe("");
    expect(time().value).toBe("");
    expect(now().type).toBe("button");
  });
  it("Now fills both fields with the current local date and time", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 21, 8, 5));
    try {
      await mount("date-time-now-input");
      const seen = vi.fn();
      el().addEventListener("lily:change", (e) => seen(e.detail));
      now().click(); await tick();
      expect(date().value).toBe("2026-10-21");
      expect(time().value).toBe("08:05");
      expect(seen).toHaveBeenCalledWith({ date: "2026-10-21", time: "08:05" });
    } finally {
      vi.useRealTimers();
    }
  });`,
    },

    "time-picker-input": {
        tag: "input",
        keyboard: "native time field: arrows change and move between segments",
        aria: "aria-label names the input; the native time input already carries its semantics",
        markup: `<input class="time-picker-input" type="time" aria-label="" x-data="{ value: '' }" x-model="value" :data-value="value">`,
        sel: "input.time-picker-input",
        test: `
  it("is a native time input", async () => {
    await mount("time-picker-input");
    expect(el().type).toBe("time");
    expect(el().hasAttribute("role")).toBe(false);
  });
  it("two-way binds its value into data-value", async () => {
    await mount("time-picker-input");
    el().value = "09:30";
    el().dispatchEvent(new Event("input", { bubbles: true })); await tick();
    expect(el().getAttribute("data-value")).toBe("09:30");
  });`,
    },

    "range-fieldset": {
        tag: "fieldset",
        keyboard:
            "native range keys on each thumb (arrows, Home, End, Page Up, Page Down); Tab moves from the lower to the upper; a thumb stops at the other",
        aria: "the legend names the group; aria-label names each thumb; the native range inputs carry the slider role. Both share min, max and step; each value is its own form field and a native form reset puts both back (tasks.md P34-T1)",
        markup: `<fieldset class="range-fieldset" x-data>
  <legend class="range-fieldset-legend"></legend>
  <input class="range-fieldset-minimum" type="range" aria-label="" min="0" max="100" step="1" value="20" x-ref="minimum" @input="if (+$el.value > +$refs.maximum.value) $el.value = $refs.maximum.value">
  <input class="range-fieldset-maximum" type="range" aria-label="" min="0" max="100" step="1" value="80" x-ref="maximum" @input="if (+$el.value < +$refs.minimum.value) $el.value = $refs.minimum.value">
</fieldset>`,
        sel: "fieldset.range-fieldset",
        extra: `const lower = () => el().querySelector(".range-fieldset-minimum");
const upper = () => el().querySelector(".range-fieldset-maximum");
const move = async (input, value) => {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await tick();
};`,
        test: `
  it("is a fieldset with a legend and two range inputs on one scale", async () => {
    await mount("range-fieldset");
    expect(el().querySelector("legend.range-fieldset-legend")).toBeTruthy();
    for (const input of [lower(), upper()]) {
      expect(input.type).toBe("range");
      expect(input.min).toBe("0");
      expect(input.max).toBe("100");
    }
  });
  it("the lower thumb stops at the upper one, and the upper at the lower", async () => {
    await mount("range-fieldset");
    await move(lower(), "90");
    expect(lower().value).toBe("80");
    await move(lower(), "30");
    await move(upper(), "10");
    expect(upper().value).toBe("30");
  });
  it("keeps edits after a cancelled reset and uses restored values for an immediate move", async () => {
    await mount("range-fieldset");
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "range-owner";
    lower().name = "from";
    upper().name = "to";
    for (const field of [lower(),upper()]) field.setAttribute("form", form.id);
    const values = () => [...new FormData(form).values()];
    await move(lower(), "45");
    await move(upper(), "65");
    form.addEventListener("reset", (event) => event.preventDefault(), { once:true });
    form.reset();
    expect(values()).toEqual(["45","65"]);
    form.reset();
    await move(lower(), "95");
    expect(values()).toEqual(["80","80"]);
    el().disabled = true;
    expect(values()).toEqual([]);
  });
  it("a form reset puts both thumbs back", async () => {
    await mount("range-fieldset");
    const fieldset = el();
    const form = document.createElement("form");
    fieldset.replaceWith(form);
    form.append(fieldset);
    await move(lower(), "40");
    form.reset();
    expect(lower().value).toBe("20");
    expect(upper().value).toBe("80");
  });
  it("after a form reset the thumbs stay back, and the next move clamps against them", async () => {
    await mount("range-fieldset");
    const fieldset = el();
    const form = document.createElement("form");
    fieldset.replaceWith(form);
    form.append(fieldset);
    await move(lower(), "50");
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(lower().value).toBe("20");
    await move(upper(), "30");
    expect(upper().value).toBe("30");
  });`,
    },
};
