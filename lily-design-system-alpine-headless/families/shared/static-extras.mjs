// Extras for components whose Alpine snippet uses the HTML catalog's markup: optional Alpine data, header lines
// the HTML source lacks, notes, and tests beyond the generated ones. generate-components.mjs reads this file; it is
// in families/shared/ so the family loader does not treat it as a behaviour family.
//
// slug -> { data?: string, keyboard?, aria?, notes?: string[], storyText?: string, test?: string }

// The convert family: one named group holding six parts with no role of their own.
const convertPart = (slug) => ({
    test: `
  it("has no role and no aria-label", async () => {
    await mount("${slug}");
    expect(el().getAttribute("role")).toBeNull();
    expect(el().getAttribute("aria-label")).toBeNull();
  });`,
});

// Header lines for a layout written without a style attribute (tasks.md P96-T28): the example markup, then the
// stylesheet lines that follow it.
const withoutStyleAttribute = (example, ...rest) => [
    "Without a style attribute (tasks.md P96-T28): under a Content Security Policy whose style-src has no",
    "  'unsafe-inline', a style attribute is dropped. Leave it out and write the layout as data-* for your own",
    '  stylesheet instead (the inline-style="false" of the other catalogs):',
    `    ${example}`,
    ...rest.map((line) => `  ${line}`),
];

const recordLists = [
    "record-list",
    "allergy-record-list",
    "device-record-list",
    "immunization-record-list",
    "medication-record-list",
    "problem-record-list",
    "procedure-record-list",
];

export default {
    "date-field": {
        test: `
  it("keeps native date widths and submits the first edit after reset", async () => {
    await mount("date-field");
    const form = document.body.appendChild(document.createElement("form"));
    form.append(el());
    const fields = [...form.querySelectorAll("input")];
    expect(fields.map(field => field.maxLength)).toEqual([4, 2, 2]);
    for (const [i, field] of fields.entries()) {
      field.name = field.id;
      field.defaultValue = ["2024", "02", "29"][i];
      field.value = "";
    }
    form.reset();
    fields[1].value = "3";
    await tick();
    expect(Object.fromEntries(new FormData(form))).toEqual({
      "date-field-year": "2024",
      "date-field-month": "3",
      "date-field-day": "29",
    });
  });`,
    },
    ...Object.fromEntries(
        recordLists.map((base) => [
            base,
            {
                test: `
  it("names the known list and shows entries without a conflicting status item", async () => {
    await mount("${base}");
    expect(el().getAttribute("aria-label")?.trim()).toBeTruthy();
    expect(el().getAttribute("data-status")).toBe("known");
    expect(el().querySelector(":scope > li.${base}-item")).not.toBeNull();
    expect(el().querySelector(":scope > li.${base}-status")).toBeNull();
  });`,
            },
        ]),
    ),
    "international-patient-summary-section": {
        test: `
  it("gets its accessible name from the section heading", async () => {
    await mount("international-patient-summary-section");
    const heading = document.getElementById(el().getAttribute("aria-labelledby"));
    expect(heading).toBe(el().querySelector("h2"));
    expect(heading.textContent.trim()).toBe("Problem list");
    expect(el().dataset.status).toBe("not-recorded");
  });`,
    },
    "international-patient-summary": {
        test: `
  // HC-C10: the missing medication summary has a link and words of its own.
  it("links each contents entry to a named section with its current status", async () => {
    await mount("international-patient-summary");
    const links = el().querySelectorAll("nav a");
    expect(links).toHaveLength(3);
    const omitted = el().querySelector('section[data-section="medications"][data-status="omitted"]');
    expect(omitted.querySelector(".international-patient-summary-section-status").textContent.trim()).toBe("Section missing from document");
    expect(el().querySelector('nav li[data-section="medications"] a').hash).toBe("#" + omitted.id);
    for (const link of links) {
        const target = document.getElementById(link.hash.slice(1));
        const heading = document.getElementById(target.getAttribute("aria-labelledby"));
        expect(target.contains(heading)).toBe(true);
        expect(heading.textContent.trim()).toBe(link.textContent.trim());
        expect(target.dataset.section).toBe(link.closest("li").dataset.section);
        expect(target.dataset.status).toBe(link.closest("li").dataset.status);
    }
  });`,
    },
    "decision-support-card": {
        test: `
  it("keyboard suggestions and required dismissal submit only an offered reason", async () => {
    await mount("decision-support-card");
    const card = el();
    const { default: userEvent } = await import("@testing-library/user-event");
    const form = card.querySelector("form");
    const select = form.querySelector("select");
    const suggest = vi.fn();
    const button = card.querySelector(".decision-support-card-suggestion");
    button.addEventListener("click",suggest);
    const submissions = [];
    form.addEventListener("submit", event => {
        event.preventDefault();
        submissions.push(new FormData(form).get("overrideReason"));
    });
    const user = userEvent.setup();
    card.querySelector("a").focus();
    await user.tab();
    expect(document.activeElement).toBe(button);
    await user.keyboard("{Enter} ");
    expect(suggest).toHaveBeenCalledTimes(2);
    await user.tab();
    expect(document.activeElement).toBe(select);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(submissions).toEqual([]);
    await user.selectOptions(select,"error");
    await user.tab();
    await user.keyboard(" ");
    expect(submissions).toEqual(["error"]);
    form.addEventListener("reset",event=>event.preventDefault(),{once:true});
    form.reset();
    expect(select.value).toBe("error");
    form.reset();
    expect(form.checkValidity()).toBe(false);
    expect(select.value).toBe("");
  });`,
    },
    "body-map": {
        test: `
  it("Tab and Space choose multiple regions and respect cancelled resets", async () => {
    await mount("body-map");
    const form = document.createElement("form");
    document.body.append(form);
    form.append(el());
    const [head,chest] = form.querySelectorAll("input");
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    await user.tab();
    expect(document.activeElement).toBe(head);
    await user.keyboard(" ");
    await user.tab();
    expect(document.activeElement).toBe(chest);
    await user.keyboard(" ");
    expect(new FormData(form).getAll("sites")).toEqual(["head","chest"]);
    form.addEventListener("reset",event=>event.preventDefault(),{once:true});
    form.reset();
    expect(chest.checked).toBe(true);
    form.reset();
    expect(new FormData(form).has("sites")).toBe(false);
  });`,
    },
    "numeric-rating-scale-picker": {
        test: `
  it("submits zero, preserves it on cancellation and clears the unanswered scale on reset", async () => {
    await mount("numeric-rating-scale-picker");
    const form = document.createElement("form");
    document.body.append(form);
    form.append(el());
    const zero = form.querySelector('input[value="0"]');
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    await user.tab();
    expect(document.activeElement).toBe(zero);
    await user.keyboard("{ArrowRight}");
    expect(new FormData(form).getAll(zero.name)).toEqual(["1"]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(zero);
    form.addEventListener("reset", event => event.preventDefault(), {once:true});
    form.reset();
    expect(new FormData(form).getAll(zero.name)).toEqual(["0"]);
    form.reset();
    expect(new FormData(form).has(zero.name)).toBe(false);
  });`,
    },
    "range-input": {
        test: `
  it("retains cancelled edits and resets a disabled range with an external form", async () => {
    await mount("range-input");
    const form = document.body.appendChild(document.createElement("form"));
    try {
      form.id = "settings";
      const field = el();
      field.setAttribute("form", form.id);
      field.name = "speed";
      field.min = "100";
      field.max = "200";
      field.defaultValue = "150";
      const read = () => new FormData(form).get("speed");
      expect(read()).toBe("150");
      field.value = "175";
      form.addEventListener("reset", event => event.preventDefault(), { once: true });
      form.reset();
      expect(read()).toBe("175");
      field.disabled = true;
      expect(read()).toBeNull();
      form.reset();
      field.disabled = false;
      expect(read()).toBe("150");
    } finally {
      form.remove();
    }
  });`,
    },
    "repeatable-fieldset": {
        test: `
  it("omits disabled rows and restores index zero even when both values match", async () => {
    await mount("repeatable-fieldset");
    const form = document.body.appendChild(document.createElement("form"));
    const group = form.appendChild(el());
    const row = group.querySelector(".repeatable-fieldset-item");
    const remove = row.querySelector(".repeatable-fieldset-remove");
    for (const field of group.querySelectorAll("input")) field.value = "Same";
    const entries = () => [...new FormData(form, remove)];
    row.disabled = true;
    const disabledRow = entries();
    row.disabled = false;
    group.disabled = true;
    const disabledGroup = entries();
    group.disabled = false;
    expect([disabledRow, disabledGroup, entries()]).toEqual([
      [["medicine-1","Same"]],
      [],
      [["medicine-0","Same"],["medicines-remove","0"],["medicine-1","Same"]]
    ]);
  });`,
    },
    "quantity-input-div": {
        data: "lilyQuantityInputDiv",
        test: `
  it("reads the initial selection and leaves a fixed unit's constraints alone", async () => {
    const html = snippet("quantity-input-div").replace("selected", "").replace('value="[lb_av]"', 'value="[lb_av]" selected');
    await mount("quantity-input-div", html);
    expect(el().querySelector("input").max).toBe("660");
    await mount("quantity-input-div", html.replace(/<select[\\s\\S]*?<\\/select>/, '<span class="quantity-input-div-unit">kg</span>'));
    expect(el().querySelector("input").max).toBe("300");
  });
  it("checks the same number against the selected unit on input and change", async () => {
    await mount("quantity-input-div");
    const amount = el().querySelector("input");
    const unit = el().querySelector("select");
    amount.value = "350.5";
    expect(amount.validity.rangeOverflow).toBe(true);
    unit.value = "[lb_av]";
    unit.dispatchEvent(new Event("input", {bubbles:true}));
    expect(amount.max).toBe("660");
    expect(amount.checkValidity()).toBe(true);
    expect(amount.value).toBe("350.5");
    unit.value = "kg";
    unit.dispatchEvent(new Event("change", {bubbles:true}));
    expect(amount.validity.rangeOverflow).toBe(true);
    expect(amount.value).toBe("350.5");
  });
  it("removes absent limits and follows updated option data, including zero", async () => {
    await mount("quantity-input-div");
    const amount = el().querySelector("input");
    const unit = el().querySelector("select");
    const option = new Option("Custom", "custom");
    unit.add(option);
    unit.value = "custom";
    unit.dispatchEvent(new Event("change", {bubbles:true}));
    expect([amount.min,amount.max,amount.step]).toEqual(["","",""]);
    Object.assign(option.dataset, {min:"-10", max:"0", step:"0.25"});
    await tick();
    expect([amount.min,amount.max,amount.step]).toEqual(["-10","0","0.25"]);
    amount.value = "-0.3";
    expect(amount.validity.stepMismatch).toBe(true);
    option.remove();
    await tick();
    expect([amount.min,amount.max,amount.step]).toEqual(["0","300","0.1"]);
  });
  it("tracks external form resets and respects cancellation and a newer unit edit", async () => {
    await mount("quantity-input-div");
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "outer";
    const amount = el().querySelector("input");
    const unit = el().querySelector("select");
    unit.setAttribute("form",form.id);
    const pounds = () => {
      unit.value = "[lb_av]";
      unit.dispatchEvent(new Event("change", {bubbles:true}));
    };
    pounds();
    form.addEventListener("reset", event => event.preventDefault(), {once:true});
    form.reset();
    await tick();
    expect([unit.value,amount.max]).toEqual(["[lb_av]","660"]);
    form.reset();
    pounds();
    await tick();
    expect([unit.value,amount.max]).toEqual(["[lb_av]","660"]);
    form.reset();
    await tick();
    expect([unit.value,amount.max]).toEqual(["kg","300"]);
  });
  it("stops updating the amount when Alpine destroys the group", async () => {
    await mount("quantity-input-div");
    const amount = el().querySelector("input");
    const unit = el().querySelector("select");
    el().remove();
    await tick();
    unit.value = "[lb_av]";
    unit.dispatchEvent(new Event("change", {bubbles:true}));
    unit.selectedOptions[0].dataset.max = "100";
    await tick();
    expect(amount.max).toBe("300");
  });
  it("submits both fields to the current owner and excludes a disabled group", async () => {
    await mount("quantity-input-div");
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    second.id = "outside";
    const group = first.appendChild(document.createElement("fieldset"));
    group.append(el());
    const amount = group.querySelector("input");
    const unit = group.querySelector("select");
    amount.value = "0";
    unit.value = "[lb_av]";
    for (const field of [amount, unit]) field.setAttribute("form", second.id);
    first.reset();
    expect([...new FormData(first)]).toEqual([]);
    expect([...new FormData(second).values()]).toEqual(["0","[lb_av]"]);
    group.disabled = true;
    expect([...new FormData(second)]).toEqual([]);
    second.reset();
    group.disabled = false;
    expect([...new FormData(second).values()]).toEqual(["","kg"]);
  });
  it("resets both parts without discarding edits on a cancelled reset", async () => {
    await mount("quantity-input-div");
    const form = document.createElement("form");
    document.body.append(form);
    form.append(el());
    const values = () => Array.from(new FormData(form).values());
    form.querySelector("input").value = "0";
    form.querySelector("select").value = "[lb_av]";
    form.addEventListener("reset", event => event.preventDefault(), {once: true});
    form.reset();
    expect(values()).toEqual(["0", "[lb_av]"]);
    form.reset();
    expect(values()).toEqual(["", "kg"]);
  });`,
    },
    badge: {
        aria: 'Plain text by default. Add role="status" for live updates or role="img" with a nonblank aria-label for a static count.',
        storyText: "New",
        test: `
  it("keeps a static badge as plain text", async () => {
    await mount("badge");
    expect(el().hasAttribute("role")).toBe(false);
    expect(el().hasAttribute("aria-label")).toBe(false);
  });`,
    },
    // The HTML catalog's markup; x-model on the native checkbox is the binding (tasks.md P96-T43, the Svelte
    // bind:checked of P96-T30).
    "check-list-item": {
        notes: [
            "",
            'Binding: put x-model on the checkbox (x-model="done" for one flag, or x-model="selected" on every',
            "  item's checkbox, each with its own value, for an array of ticked ids). Leave out the description span and",
            "  aria-describedby when there is no description; give each item its own description id.",
        ],
        test: `
  it("holds a native checkbox in a label, named and valued for a form", async () => {
    await mount("check-list-item");
    const box = el().querySelector(":scope > label > input[type=checkbox]");
    expect(box).not.toBeNull();
    expect(box.getAttribute("name")).not.toBeNull();
    expect(box.getAttribute("value")).not.toBeNull();
  });
  it("links the description, outside the label, to the checkbox", async () => {
    await mount("check-list-item");
    const description = el().querySelector(":scope > .check-list-item-description");
    expect(description.closest("label")).toBeNull();
    expect(description.id).not.toBe("");
    expect(el().querySelector("input").getAttribute("aria-describedby")).toBe(description.id);
  });
  it("x-model on the checkbox binds it both ways", async () => {
    const { readFileSync } = await import("node:fs");
    const markup = readFileSync("components/check-list-item.html", "utf8").replace('type="checkbox"', 'type="checkbox" x-model="done"');
    await mount("check-list-item", \`<div x-data="{ done: false }">\${markup}<p id="bound" x-text="done ? 'on' : 'off'"></p><button type="button" @click="done = !done">Flip</button></div>\`);
    const box = el().querySelector("input");
    expect(document.getElementById("bound").textContent).toBe("off");
    box.click();
    await tick();
    expect(document.getElementById("bound").textContent).toBe("on");
    document.querySelector("button").click();
    await tick();
    expect(box.checked).toBe(false);
  });`,
    },

    "convert-div": {
        test: `
  it("is a named group", async () => {
    await mount("convert-div");
    expect(el().getAttribute("role")).toBe("group");
    expect(el().getAttribute("aria-label")).not.toBeNull();
  });`,
    },
    ...Object.fromEntries(
        [
            "convert-from-div",
            "convert-from-value-div",
            "convert-from-unit-div",
            "convert-into-div",
            "convert-into-value-div",
            "convert-into-unit-div",
        ].map((slug) => [slug, convertPart(slug)]),
    ),

    "heatmap-chart-with-year-of-days": {
        test: `
  it("carries data-year and data-week-start", async () => {
    await mount("heatmap-chart-with-year-of-days");
    expect(el().getAttribute("data-year")).toBe("2026");
    expect(el().getAttribute("data-week-start")).toBe("0");
  });`,
    },

    grid: {
        notes: [
            "",
            "Fluid mode: for as many columns as fit, each at least W wide, use",
            "  grid-template-columns: repeat(auto-fit, minmax(min(W, 100%), 1fr));",
            '  with data-min-column-width="W" (e.g. 12rem). It replaces the column count.',
            ...withoutStyleAttribute(
                '<div class="grid" data-columns="cards" data-gap="md">',
                'with rules such as .grid[data-columns="cards"] { display: grid; grid-template-columns: minmax(0, 1fr); } and',
                '.grid[data-gap="md"] { gap: var(--theme-space-md); }. Recipe: recipes/grid/without-style-attribute.html.',
            ),
        ],
        test: `
  it("documents the fluid minColumnWidth template", async () => {
    const { readFileSync } = await import("node:fs");
    const text = readFileSync("components/grid.html", "utf8");
    expect(text).toContain("repeat(auto-fit, minmax(min(W, 100%), 1fr))");
    expect(text).toContain("data-min-column-width");
  });
    it("documents the layout without a style attribute (P96-T28)", async () => {
        const { readFileSync } = await import("node:fs");
        const text = readFileSync("components/grid.html", "utf8");
        expect(text).toContain("Without a style attribute");
        expect(text).toContain('data-columns="cards" data-gap="md"');
    });`,
    },

    "flex-stack": {
        notes: withoutStyleAttribute(
            '<div class="flex-stack" data-direction="row" data-gap="md" data-align="center" data-justify="space-between">',
            'with rules such as .flex-stack { display: flex; } and .flex-stack[data-gap="md"] { gap: var(--theme-space-md); }.',
            "Recipe: recipes/grid/without-style-attribute.html.",
        ),
        test: `
    it("documents the layout without a style attribute (P96-T28)", async () => {
        const { readFileSync } = await import("node:fs");
        const text = readFileSync("components/flex-stack.html", "utf8");
        expect(text).toContain("Without a style attribute");
        expect(text).toContain('data-gap="md"');
    });

    it("a stack written without a style attribute keeps none once Alpine starts", async () => {
        await mount(
            "flex-stack",
            '<div class="flex-stack" data-direction="row" data-gap="md"><span>A</span></div>',
        );
        expect(el().hasAttribute("style")).toBe(false);
        expect(el().getAttribute("data-gap")).toBe("md");
    });`,
    },

    "warning-text": {
        keyboard: "None (passive element)",
        aria: "the icon span is aria-hidden; the visually hidden prefix is the consumer's text, in the consumer's language",
        test: `
  it("has no role", async () => {
    await mount("warning-text");
    expect(el().getAttribute("role")).toBeNull();
  });
  it("hides the icon and puts the hidden prefix and text in strong.warning-text-text", async () => {
    await mount("warning-text");
    expect(el().querySelector(":scope > .warning-text-icon").getAttribute("aria-hidden")).toBe("true");
    const strong = el().querySelector(":scope > strong.warning-text-text");
    expect(strong.querySelector(".screen-reader-span")).not.toBeNull();
  });`,
    },
};
