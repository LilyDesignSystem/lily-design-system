import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, nextTick, ref } from "vue";

import TextSizePicker, {
    initialSize,
    sizeName,
    TEXT_SIZE_STEPS,
    USER_CHOSEN_SIZES,
} from "./TextSizePicker.vue";

const SIZES = ["small", "medium", "large", "x-large"];
/** Index of "medium" — the default initial value, so the default active option. */
const MEDIUM = SIZES.indexOf("medium");

/** Let Vue's scheduler, the onMounted effects, and any nextTick chains settle. */
async function flush(): Promise<void> {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
}

const wrappers: VueWrapper<any>[] = [];

function build(props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) {
    const wrapper = mount(TextSizePicker, {
        props: { label: "Text size", sizes: SIZES, ...props },
        attachTo: document.body,
        ...options,
    });
    wrappers.push(wrapper);
    return wrapper;
}

function parts(wrapper: VueWrapper<any>) {
    return {
        button: wrapper.find("button.text-size-picker-button"),
        list: wrapper.find("ul.text-size-picker-list"),
        options: wrapper.findAll("li.text-size-picker-option"),
    };
}

function resetRoot(): void {
    document.documentElement.removeAttribute("data-text-size");
}

beforeEach(() => {
    resetRoot();
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    while (wrappers.length) wrappers.pop()!.unmount();
    document.body.innerHTML = "";
    resetRoot();
});

describe("TextSizePicker — pure helpers", () => {
    test("sizeName title-cases each hyphen-separated word", () => {
        expect(sizeName("x-large")).toBe("X Large");
        expect(sizeName("medium")).toBe("Medium");
        expect(sizeName("extra-extra-large")).toBe("Extra Extra Large");
    });

    test("sizeName leaves an already-capitalised word alone", () => {
        expect(sizeName("Large")).toBe("Large");
    });
});

/** Open the listbox and click the option for `slug`. */
async function pick(
    wrapper: VueWrapper<any>,
    slug: string,
    sizes: string[] = SIZES,
): Promise<void> {
    const { button, options } = parts(wrapper);
    await button.trigger("click");
    await options[sizes.indexOf(slug)].trigger("click");
}

describe("TextSizePicker — markup contract (§4.2, §7.1–§7.5)", () => {
    test("§7.1 renders a button that controls a listbox", () => {
        const wrapper = build();
        const { button } = parts(wrapper);
        expect(button.element.tagName).toBe("BUTTON");
        expect(button.attributes("type")).toBe("button");
        expect(button.attributes("aria-haspopup")).toBe("listbox");
        expect(button.attributes("aria-expanded")).toBe("false");
        const listId = button.attributes("aria-controls");
        expect(listId).toBeTruthy();
        expect(document.getElementById(listId!)?.getAttribute("role")).toBe("listbox");
    });

    test("§7.1 the root is a div carrying the class hook", () => {
        const wrapper = build({ class: "my-hook" });
        expect(wrapper.element.tagName).toBe("DIV");
        expect(wrapper.classes()).toContain("text-size-picker");
        expect(wrapper.classes()).toContain("my-hook");
    });

    test("§7.1 the button renders the default 'A' SVG icon, hidden from assistive tech", () => {
        const wrapper = build();
        const icon = wrapper.find(".text-size-picker-icon");
        expect(icon.element.tagName.toLowerCase()).toBe("svg");
        expect(icon.find("path").exists()).toBe(true);
        expect(icon.attributes("aria-hidden")).toBe("true");
    });

    test("§7.2 aria-label names the button and the listbox", () => {
        const wrapper = build({ label: "Choose text size" });
        const { button, list } = parts(wrapper);
        expect(button.attributes("aria-label")).toBe("Choose text size");
        expect(list.attributes("aria-label")).toBe("Choose text size");
    });

    test("§7.3 one option per size; the hidden input carries the supplied name", async () => {
        const wrapper = build({ name: "font-size" });
        await flush();
        expect(parts(wrapper).options.length).toBe(SIZES.length);
        const hidden = wrapper.find('input[type="hidden"]').element as HTMLInputElement;
        expect(hidden.name).toBe("font-size");
        expect(hidden.value).toBe("medium");
    });

    test("§7.3 the hidden input defaults to name=text-size", async () => {
        const wrapper = build();
        await flush();
        const hidden = wrapper.find('input[type="hidden"]').element as HTMLInputElement;
        expect(hidden.name).toBe("text-size");
    });

    test("§7.4 the listbox is hidden until the button is activated", async () => {
        const wrapper = build();
        const { button, list } = parts(wrapper);
        expect(list.element.hasAttribute("hidden")).toBe(true);
        await button.trigger("click");
        await flush();
        expect(list.element.hasAttribute("hidden")).toBe(false);
        expect(button.attributes("aria-expanded")).toBe("true");
    });

    test("§7.4 the active size is the aria-selected option", async () => {
        const wrapper = build();
        await flush();
        await parts(wrapper).button.trigger("click");
        await flush();
        const selected = wrapper.findAll('[role="option"][aria-selected="true"]');
        expect(selected.length).toBe(1);
        expect(selected[0].text().trim()).toBe("Medium");
    });

    test("§7.5 default labels title-case the slug per hyphen-word", () => {
        const wrapper = build();
        const text = wrapper.text();
        expect(text).toContain("Small");
        expect(text).toContain("Medium");
        expect(text).toContain("Large");
        expect(text).toContain("X Large");
    });

    test("§7.5 sizeLabels override the default title-case label", () => {
        const wrapper = build({
            sizes: ["small", "x-large"],
            sizeLabels: { small: "Compact", "x-large": "Huge" },
        });
        const text = wrapper.text();
        expect(text).toContain("Compact");
        expect(text).toContain("Huge");
    });
});

describe("TextSizePicker — keyboard contract (APG listbox)", () => {
    async function openWith(key: string, props: Record<string, unknown> = {}) {
        const wrapper = build(props);
        await flush();
        const { button, list } = parts(wrapper);
        await button.trigger("keydown", { key });
        await flush();
        return { wrapper, button, list, el: list.element as HTMLElement };
    }

    test("§7.14 ArrowDown, Enter and Space all open the listbox", async () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            const { el } = await openWith(key);
            expect(el.hasAttribute("hidden")).toBe(false);
            while (wrappers.length) wrappers.pop()!.unmount();
        }
    });

    test("§7.14 opening starts on the selected option", async () => {
        const { el } = await openWith("ArrowDown");
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[MEDIUM].id);
    });

    test("§7.14 ArrowUp opens with the last option active", async () => {
        const { el } = await openWith("ArrowUp");
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[SIZES.length - 1].id);
    });

    test("§7.14 opening moves focus to the listbox", async () => {
        const { el } = await openWith("ArrowDown");
        expect(document.activeElement).toBe(el);
    });

    test("§7.15 ArrowDown / ArrowUp move the active descendant and clamp", async () => {
        const { list, el } = await openWith("ArrowDown");
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[MEDIUM].id);
        await list.trigger("keydown", { key: "ArrowDown" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[MEDIUM + 1].id);
        // Clamp at the top: three ArrowUps from index 2 cannot pass index 0.
        await list.trigger("keydown", { key: "ArrowUp" });
        await list.trigger("keydown", { key: "ArrowUp" });
        await list.trigger("keydown", { key: "ArrowUp" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[0].id);
    });

    test("§7.15 ArrowDown clamps at the last option", async () => {
        const { list, el } = await openWith("ArrowUp");
        await list.trigger("keydown", { key: "ArrowDown" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[SIZES.length - 1].id);
    });

    test("§7.15 the active option carries data-active", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "ArrowDown" });
        const active = el.querySelectorAll("[data-active]");
        expect(active.length).toBe(1);
        expect(active[0].id).toBe(el.children[MEDIUM + 1].id);
    });

    test("§7.15 Home and End jump to the first and last option", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "End" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[SIZES.length - 1].id);
        await list.trigger("keydown", { key: "Home" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[0].id);
    });

    test("§7.16 Enter selects the active option, applies it, and closes", async () => {
        const { button, list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "ArrowDown" });
        await list.trigger("keydown", { key: "Enter" });
        await flush();
        expect(el.hasAttribute("hidden")).toBe(true);
        expect(button.attributes("aria-expanded")).toBe("false");
        expect(document.documentElement.dataset.textSize).toBe("large");
    });

    test("§7.16 Space selects the active option", async () => {
        const { list } = await openWith("ArrowUp");
        await list.trigger("keydown", { key: " " });
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("x-large");
    });

    test("§7.16 Enter returns focus to the button", async () => {
        const { button, list } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "Enter" });
        await flush();
        expect(document.activeElement).toBe(button.element);
    });

    test("§7.16 Escape closes without changing the size", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "ArrowDown" });
        await list.trigger("keydown", { key: "Escape" });
        await flush();
        expect(el.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset.textSize).toBe("medium");
    });

    test("§7.16 Escape returns focus to the button", async () => {
        const { button, list } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "Escape" });
        await flush();
        expect(document.activeElement).toBe(button.element);
    });

    test("§7.16 aria-activedescendant is dropped once the listbox closes", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "Escape" });
        await flush();
        expect(el.hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("§7.17 typeahead moves the active descendant by label prefix", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "x" });
        // "X Large" is the last entry in SIZES.
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[SIZES.length - 1].id);
    });

    test("§7.17 typeahead wraps around to find an earlier match", async () => {
        const { list, el } = await openWith("ArrowUp");
        // Active is the last option; "Small" is index 0, so the search wraps.
        await list.trigger("keydown", { key: "s" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[0].id);
    });

    test("§7.17 modified keys do not trigger typeahead", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "x", ctrlKey: true });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[MEDIUM].id);
    });

    test("§7.17 clicking an option selects it, applies it, and closes the listbox", async () => {
        const wrapper = build();
        await flush();
        await pick(wrapper, "x-large");
        await flush();
        expect(document.documentElement.dataset.textSize).toBe("x-large");
        // A pointer selection closes, exactly as Enter does. The
        // asymmetry would be invisible to a consumer reading the DOM: a
        // stale aria-expanded over a hidden list makes every later click
        // miss the options.
        const { button, list } = parts(wrapper);
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(true);
        expect(button.attributes("aria-expanded")).toBe("false");
    });

    test("§7.17 clicking outside the root closes the listbox", async () => {
        const wrapper = build();
        await flush();
        const { button, list } = parts(wrapper);
        await button.trigger("click");
        await flush();
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(false);
        document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await flush();
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(true);
    });

    test("§7.17 clicking the button again closes the listbox", async () => {
        const wrapper = build();
        await flush();
        const { button, list } = parts(wrapper);
        await button.trigger("click");
        await flush();
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(false);
        await button.trigger("click");
        await flush();
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(true);
    });
});

describe("TextSizePicker — size application (§5, §7.6–§7.10)", () => {
    test("§7.6 initial value defaults to medium when present", async () => {
        build();
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("medium");
    });

    test("§7.6 initial value falls back to sizes[0] when no medium", async () => {
        build({ sizes: ["small", "large"] });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("small");
    });

    test("§7.6 defaultValue wins over the medium/first fallback", async () => {
        build({ defaultValue: "large" });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("large");
    });

    test("§7.7 applies data-text-size to document.documentElement", async () => {
        build({ defaultValue: "x-large" });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("x-large");
    });

    test("§7.7 a custom target receives data-text-size instead of <html>", async () => {
        const target = document.createElement("section");
        document.body.appendChild(target);
        build({ defaultValue: "large", target });
        await flush();
        expect(target.getAttribute("data-text-size")).toBe("large");
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
        target.remove();
    });

    test("§7.8 selecting an option updates data-text-size and emits change", async () => {
        const Host = defineComponent({
            components: { TextSizePicker },
            setup() {
                const size = ref("medium");
                const changes: string[] = [];
                return { size, changes };
            },
            template: `
                <TextSizePicker
                    label="Text size"
                    :sizes="['small', 'medium', 'large', 'x-large']"
                    v-model:value="size"
                    @change="(v) => changes.push(v)"
                />
            `,
        });
        const wrapper = mount(Host, { attachTo: document.body });
        wrappers.push(wrapper);
        await flush();
        await wrapper.find("button.text-size-picker-button").trigger("click");
        await wrapper.findAll("li.text-size-picker-option")[3].trigger("click");
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("x-large");
        expect((wrapper.vm as any).changes).toContain("x-large");
        expect((wrapper.vm as any).size).toBe("x-large");
    });

    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        const wrapper = build({ storageKey: "lily-text-size" });
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBeNull();
        await pick(wrapper, "large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
    });

    test("§7.9 persists to localStorage and reads back on a fresh mount", async () => {
        const wrapper = build({ storageKey: "lily-text-size" });
        await flush();
        await pick(wrapper, "large");
        await flush();
        expect(localStorage.getItem("lily-text-size")).toBe("large");
        wrapper.unmount();
        resetRoot();

        build({ storageKey: "lily-text-size" });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("large");
    });

    test("§7.10 a supplied non-empty value prop wins over storage and defaults", async () => {
        localStorage.setItem("lily-text-size", "small");
        build({
            value: "large",
            storageKey: "lily-text-size",
            defaultValue: "x-large",
        });
        await flush();
        expect(document.documentElement.getAttribute("data-text-size")).toBe("large");
    });

    test("§7.10 the hidden input mirrors the resolved value", async () => {
        const wrapper = build({ defaultValue: "x-large" });
        await flush();
        const hidden = wrapper.find('input[type="hidden"]').element as HTMLInputElement;
        expect(hidden.value).toBe("x-large");
    });
});

describe("TextSizePicker — spread + custom slot (§7.12–§7.13)", () => {
    test("§7.12 extra attributes spread onto the root div", () => {
        const wrapper = build({}, { attrs: { "data-testid": "ts" } });
        expect(wrapper.element.tagName).toBe("DIV");
        expect(wrapper.attributes("data-testid")).toBe("ts");
    });

    test("§7.13 the default slot replaces the button glyph and receives SlotArgs", async () => {
        let captured: any;
        const wrapper = build(
            { value: "large" },
            {
                slots: {
                    default: (args: any) => {
                        captured = args;
                        return "custom glyph";
                    },
                },
            },
        );
        await flush();
        // The custom glyph replaces the default "A" inside the button.
        expect(wrapper.find("button.text-size-picker-button").text()).toContain("custom glyph");
        expect(wrapper.find(".text-size-picker-icon").exists()).toBe(false);
        expect(captured.open).toBe(false);
        expect(captured.value).toBe("large");
        expect(captured.labelFor("x-large")).toBe("X Large");
    });

    test("§7.13 the slot's open flag tracks the listbox state", async () => {
        const seen: boolean[] = [];
        const wrapper = build(
            {},
            {
                slots: {
                    default: (args: any) => {
                        seen.push(args.open);
                        return "glyph";
                    },
                },
            },
        );
        await flush();
        await wrapper.find("button.text-size-picker-button").trigger("click");
        await flush();
        expect(seen[0]).toBe(false);
        expect(seen[seen.length - 1]).toBe(true);
    });

    test("§7.13 labelFor in SlotArgs respects sizeLabels overrides", async () => {
        let captured: any;
        build(
            { sizeLabels: { "x-large": "Huge" } },
            {
                slots: {
                    default: (args: any) => {
                        captured = args;
                        return "glyph";
                    },
                },
            },
        );
        await flush();
        expect(captured.labelFor("x-large")).toBe("Huge");
        expect(captured.labelFor("small")).toBe("Small");
    });
});

describe("TextSizePicker — accessibility hardening (§7.19–§7.22)", () => {
    async function openPicker(sizes: string[] = SIZES, extra: Record<string, unknown> = {}) {
        const wrapper = build({ sizes, ...extra });
        await flush();
        const { button, list } = parts(wrapper);
        await button.trigger("click");
        await flush();
        return { button, list, el: list.element as HTMLElement };
    }

    const active = (el: HTMLElement) => el.querySelector("[data-active]")?.textContent?.trim();

    test("§7.19 Tab from the open list puts focus on the button before closing", async () => {
        const { button, list, el } = await openPicker();
        expect(document.activeElement).toBe(el);
        await list.trigger("keydown", { key: "Tab" });
        await flush();
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first.
        expect(document.activeElement).toBe(button.element);
        expect(el.hasAttribute("hidden")).toBe(true);
    });

    test("§7.20 a repeated typeahead character cycles through its matches", async () => {
        const { list, el } = await openPicker(["d1", "d2", "d3", "m"], {
            sizeLabels: { d1: "Dark", d2: "Dim", d3: "Dracula", m: "Light" },
            defaultValue: "m",
        });
        await list.trigger("keydown", { key: "d" });
        expect(active(el)).toBe("Dark");
        await list.trigger("keydown", { key: "d" });
        expect(active(el)).toBe("Dim");
        await list.trigger("keydown", { key: "d" });
        expect(active(el)).toBe("Dracula");
    });

    test("§7.20 a multi-character buffer refines the match from the active option", async () => {
        const { list, el } = await openPicker(["d1", "d2", "d3", "m"], {
            sizeLabels: { d1: "Dark", d2: "Dim", d3: "Dracula", m: "Light" },
            defaultValue: "m",
        });
        await list.trigger("keydown", { key: "d" });
        await list.trigger("keydown", { key: "r" });
        expect(active(el)).toBe("Dracula");
    });

    test("§7.21 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `s${String(i).padStart(2, "0")}`);
        const { list, el } = await openPicker(many);
        await list.trigger("keydown", { key: "PageDown" });
        expect(active(el)).toBe("S10");
        await list.trigger("keydown", { key: "PageDown" });
        expect(active(el)).toBe("S20");
        await list.trigger("keydown", { key: "PageDown" });
        expect(active(el)).toBe("S24");
        await list.trigger("keydown", { key: "PageUp" });
        expect(active(el)).toBe("S14");
    });

    test("§7.22 an empty list opens without aria-activedescendant", async () => {
        const { el } = await openPicker([]);
        expect(el.hasAttribute("hidden")).toBe(false);
        expect(el.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("TextSizePicker — tooltip (§7.23–§7.28)", () => {
    function tipSetup() {
        const wrapper = build();
        const button = wrapper.element.querySelector(
            ".text-size-picker-button",
        ) as HTMLButtonElement;
        const tip = wrapper.element.querySelector(".text-size-picker-tooltip") as HTMLElement;
        return { wrapper, button, tip };
    }
    const fire = (el: Element, type: string) => el.dispatchEvent(new MouseEvent(type));

    test("§7.23 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip } = tipSetup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe(button.getAttribute("aria-label"));
        expect(tip.textContent!.length).toBeGreaterThan(0);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.previousElementSibling === tip || button.nextElementSibling === tip).toBe(
            true,
        );
        expect(button.hasAttribute("aria-describedby")).toBe(false);
    });

    test("§7.24 pointer over the button shows it; leaving hides it", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(button, "mouseleave");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.25 it stays visible while the pointer is over the tooltip itself", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        fire(button, "mouseleave");
        fire(tip, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(tip, "mouseleave");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.26 keyboard focus shows it; blur hides it", async () => {
        const { button, tip } = tipSetup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((q) => q === ":focus-visible");
        button.focus();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.blur();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.26 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { button, tip } = tipSetup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.27 Escape dismisses it without moving focus; re-entering shows it again", async () => {
        const { button, tip } = tipSetup();
        button.focus();
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(button);
        fire(button, "mouseleave");
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.28 it is never shown while the popup is open", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        button.click();
        await nextTick();
        await new Promise((r) => setTimeout(r, 0));
        await nextTick();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.29 hover-only tooltip: Escape on another element dismisses it; listener removed after hide/unmount", async () => {
        const addSpy = vi.spyOn(document, "addEventListener");
        const removeSpy = vi.spyOn(document, "removeEventListener");
        const keydownCalls = (spy: typeof addSpy) =>
            spy.mock.calls.filter((c) => c[0] === "keydown").length;
        const wrapper = build();
        const button = wrapper.element.querySelector(
            ".text-size-picker-button",
        ) as HTMLButtonElement;
        const tip = wrapper.element.querySelector(".text-size-picker-tooltip") as HTMLElement;
        const other = document.createElement("button");
        document.body.appendChild(other);
        other.focus();
        button.dispatchEvent(new MouseEvent("mouseenter"));
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(keydownCalls(addSpy)).toBe(1);
        const ev = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        other.dispatchEvent(ev);
        await nextTick();
        expect(ev.defaultPrevented).toBe(false);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        expect(keydownCalls(removeSpy)).toBe(1);
        // re-entering shows it again and adds exactly one listener again
        button.dispatchEvent(new MouseEvent("mouseleave"));
        button.dispatchEvent(new MouseEvent("mouseenter"));
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(keydownCalls(addSpy)).toBe(2);
        // unmount while visible removes the listener
        wrapper.unmount();
        expect(keydownCalls(removeSpy)).toBe(2);
        other.remove();
        addSpy.mockRestore();
        removeSpy.mockRestore();
    });
});

describe("TextSizePicker — open state and disabled", () => {
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
    const mounted: VueWrapper[] = [];
    const make = (extra: Record<string, unknown> = {}) => {
        const wrapper = mount(TextSizePicker, {
            props: { ...{ label: "Text size", sizes: SIZES }, ...extra },
            attachTo: document.body,
        });
        mounted.push(wrapper);
        return wrapper;
    };
    const button = () => document.querySelector<HTMLButtonElement>(".text-size-picker-button")!;
    afterEach(() => {
        while (mounted.length) mounted.pop()!.unmount();
        document.body.innerHTML = "";
    });

    test("open starts the popup open without emitting update:open", async () => {
        const wrapper = make({ open: true });
        await settle();
        expect(button().getAttribute("aria-expanded")).toBe("true");
        expect(wrapper.emitted("update:open")).toBeUndefined();
    });

    test("uncontrolled: update:open is emitted once for each open and close by the user", async () => {
        const wrapper = make();
        button().click();
        await settle();
        button().click();
        await settle();
        expect(wrapper.emitted("update:open")).toEqual([[true], [false]]);
    });

    test("v-model:open: a click asks for the change and the parent applies it", async () => {
        const wrapper = make({ open: false });
        await wrapper.setProps({
            "onUpdate:open": (v: boolean) => wrapper.setProps({ open: v }),
        } as never);
        button().click();
        await settle();
        expect(button().getAttribute("aria-expanded")).toBe("true");
    });

    test("disabled disables the button and it cannot open", async () => {
        const wrapper = make({ disabled: true });
        expect(button().disabled).toBe(true);
        button().click();
        await settle();
        expect(button().getAttribute("aria-expanded")).toBe("false");
        expect(wrapper.emitted("update:open")).toBeUndefined();
    });

    test("disabled closes a popup that was open", async () => {
        make({ open: true, disabled: true });
        await settle();
        expect(button().getAttribute("aria-expanded")).toBe("false");
    });
});

describe("TextSizePicker — user-chosen small text (tasks.md P96-T40)", () => {
    const root = () => document.documentElement.getAttribute("data-text-size");

    test("the scale goes down to three user-chosen steps after smallest", () => {
        expect(TEXT_SIZE_STEPS.slice(-4)).toEqual(["smallest", "tiny", "tinier", "tiniest"]);
        expect(TEXT_SIZE_STEPS).toHaveLength(10);
        expect(USER_CHOSEN_SIZES).toEqual(["tiny", "tinier", "tiniest"]);
    });

    test("a person can choose the smallest step, and it is kept for the next visit", async () => {
        const sizes = [...TEXT_SIZE_STEPS];
        const first = build({ sizes, storageKey: "lily-text-size" });
        await flush();
        await pick(first, "tiniest", sizes);
        await flush();
        expect(root()).toBe("tiniest");
        expect(localStorage.getItem("lily-text-size")).toBe("tiniest");
        first.unmount();
        resetRoot();
        build({ sizes, storageKey: "lily-text-size" });
        await flush();
        expect(root()).toBe("tiniest");
    });

    test("is never the default: with nothing chosen, the fallback skips the user-chosen steps", async () => {
        // Listed smallest first, so the old fallback (sizes[0]) would have picked "tiniest".
        build({ sizes: ["tiniest", "tinier", "tiny", "smallest", "large"] });
        await flush();
        expect(root()).toBe("smallest");
        expect(localStorage.length).toBe(0);
    });

    test("'normal' is the default when the scale has no 'medium'", async () => {
        build({ sizes: [...TEXT_SIZE_STEPS].reverse() });
        await flush();
        expect(root()).toBe("normal");
    });

    test("a scale of user-chosen steps only applies nothing, so the browser's own size stays", async () => {
        build({ sizes: ["tiny", "tinier"] });
        await flush();
        expect(document.documentElement.hasAttribute("data-text-size")).toBe(false);
    });

    test("an author's defaultValue among the user-chosen steps is refused", () => {
        const quiet = vi.spyOn(console, "warn").mockImplementation(() => {});
        expect(() => build({ sizes: [...TEXT_SIZE_STEPS], defaultValue: "tiny" })).toThrow(
            RangeError,
        );
        quiet.mockRestore();
        expect(() => initialSize([...TEXT_SIZE_STEPS], "tiniest")).toThrow(/below 1rem/);
        expect(initialSize([...TEXT_SIZE_STEPS], "smallest")).toBe("smallest");
    });

    test("a bound value of a user-chosen step is the person's own and is applied", async () => {
        build({ sizes: [...TEXT_SIZE_STEPS], value: "tinier" });
        await flush();
        expect(root()).toBe("tinier");
    });

    test("the step names come from the consumer, never built in", async () => {
        const wrapper = build({
            sizes: [...TEXT_SIZE_STEPS],
            sizeLabels: { tiny: "bach iawn", tinier: "llai iawn", tiniest: "lleiaf oll" },
        });
        await flush();
        const names = parts(wrapper).options.map((o) => o.text().trim());
        expect(names.slice(-3)).toEqual(["bach iawn", "llai iawn", "lleiaf oll"]);
    });
});
