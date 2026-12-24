import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, nextTick, ref } from "vue";

import ThemePicker, {
    matchSystemTheme,
    normaliseThemesUrl,
    themeHref,
    themeName,
} from "./ThemePicker.vue";

// In the order the picker lists them: alphabetical by the name shown (spec/theme-picker, "Order of themes").
const THEMES = ["abyss", "dark", "light"];
const URL_TRAILING = "/assets/themes/";
const URL_NO_TRAILING = "/assets/themes";

function getManagedLink(name = "theme"): HTMLLinkElement | null {
    return document.head.querySelector<HTMLLinkElement>(`link[data-lily-theme-picker="${name}"]`);
}

/** Let Vue's scheduler, the onMounted effects, and any nextTick chains settle. */
async function flush(): Promise<void> {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
}

const wrappers: VueWrapper<any>[] = [];

function build(props: Record<string, unknown>, options: Record<string, unknown> = {}) {
    const wrapper = mount(ThemePicker, {
        props: {
            label: "Theme",
            themesUrl: URL_TRAILING,
            themes: THEMES,
            ...props,
        },
        attachTo: document.body,
        ...options,
    });
    wrappers.push(wrapper);
    return wrapper;
}

function parts(wrapper: VueWrapper<any>) {
    return {
        button: wrapper.find("button.theme-picker-button"),
        list: wrapper.find("ul.theme-picker-list"),
        options: wrapper.findAll("li.theme-picker-option"),
    };
}

/**
 * jsdom ships no `matchMedia`, so `matchSystemTheme` sees an undefined
 * function and bails out. Install a minimal stub for the tests that need
 * a colour-scheme preference; `afterEach` removes it again so the
 * "matchMedia is unavailable" case still exercises the real gap.
 */
function stubMatchMedia(prefersDark: boolean): void {
    Object.defineProperty(window, "matchMedia", {
        configurable: true,
        writable: true,
        value: (query: string) => ({
            matches: query.includes("prefers-color-scheme: dark") ? prefersDark : !prefersDark,
            media: query,
            addEventListener() {},
            removeEventListener() {},
        }),
    });
}

function clearMatchMedia(): void {
    delete (window as any).matchMedia;
}

beforeEach(() => {
    clearMatchMedia();
    document.documentElement.removeAttribute("data-theme");
    document.head.querySelectorAll("link[data-lily-theme-picker]").forEach((n) => n.remove());
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    while (wrappers.length) wrappers.pop()!.unmount();
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    clearMatchMedia();
});

describe("ThemePicker — pure helpers", () => {
    test("normaliseThemesUrl keeps a trailing slash", () => {
        expect(normaliseThemesUrl("/a/")).toBe("/a/");
    });

    test("normaliseThemesUrl appends a missing trailing slash", () => {
        expect(normaliseThemesUrl("/a")).toBe("/a/");
    });

    test("themeHref builds the href", () => {
        expect(themeHref("/a", "light", ".css")).toBe("/a/light.css");
        expect(themeHref("/a/", "light", ".css")).toBe("/a/light.css");
    });

    test("themeName title-cases each hyphen-separated word", () => {
        expect(themeName("high-contrast")).toBe("High Contrast");
        expect(themeName("light")).toBe("Light");
        expect(themeName("united-kingdom-national-health-service-england-for-patients")).toBe(
            "United Kingdom National Health Service England For Patients",
        );
    });

    test("matchSystemTheme resolves dark when the OS prefers dark", () => {
        stubMatchMedia(true);
        expect(matchSystemTheme(THEMES)).toBe("dark");
    });

    test("matchSystemTheme resolves light when the OS does not prefer dark", () => {
        stubMatchMedia(false);
        expect(matchSystemTheme(THEMES)).toBe("light");
    });

    test("matchSystemTheme returns '' when the resolved slug is absent", () => {
        stubMatchMedia(true);
        expect(matchSystemTheme(["abyss", "light"])).toBe("");
        stubMatchMedia(false);
        expect(matchSystemTheme(["abyss", "dark"])).toBe("");
    });

    test("matchSystemTheme returns '' when matchMedia is unavailable (SSR)", () => {
        // jsdom 31.3 implements matchMedia; an older browser or a server does not.
        vi.stubGlobal("matchMedia", undefined);
        try {
            expect(matchSystemTheme(THEMES)).toBe("");
        } finally {
            vi.unstubAllGlobals();
        }
    });
});

/** Open the listbox and click the option for `slug`. */
async function pick(
    wrapper: VueWrapper<any>,
    slug: string,
    themes: string[] = THEMES,
): Promise<void> {
    const { button, options } = parts(wrapper);
    await button.trigger("click");
    await options[themes.indexOf(slug)].trigger("click");
}

describe("ThemePicker — markup contract (§4.2, §7.1–§7.5)", () => {
    test("§7.1 renders a button that controls a listbox", () => {
        const wrapper = build({});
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
        expect(wrapper.classes()).toContain("theme-picker");
        expect(wrapper.classes()).toContain("my-hook");
    });

    test("§7.1 the button renders the default SVG icon, hidden from assistive tech", () => {
        const wrapper = build({});
        const icon = wrapper.find(".theme-picker-icon");
        expect(icon.element.tagName.toLowerCase()).toBe("svg");
        expect(icon.attributes("aria-hidden")).toBe("true");
        expect(icon.find("circle").exists()).toBe(true);
    });

    test("§7.2 aria-label names the button and the listbox", () => {
        const wrapper = build({ label: "Choose theme" });
        const { button, list } = parts(wrapper);
        expect(button.attributes("aria-label")).toBe("Choose theme");
        expect(list.attributes("aria-label")).toBe("Choose theme");
    });

    test("§7.3 one option per theme; the hidden input carries the supplied name", async () => {
        const wrapper = build({ name: "appearance" });
        await flush();
        expect(parts(wrapper).options.length).toBe(THEMES.length);
        const hidden = wrapper.find('input[type="hidden"]').element as HTMLInputElement;
        expect(hidden.name).toBe("appearance");
        expect(hidden.value).toBe("light");
    });

    test("§7.4 the listbox is hidden until the button is activated", async () => {
        const wrapper = build({});
        const { button, list } = parts(wrapper);
        expect(list.element.hasAttribute("hidden")).toBe(true);
        await button.trigger("click");
        await flush();
        expect(list.element.hasAttribute("hidden")).toBe(false);
        expect(button.attributes("aria-expanded")).toBe("true");
    });

    test("§7.4 the active theme is the aria-selected option", async () => {
        const wrapper = build({});
        await flush();
        await parts(wrapper).button.trigger("click");
        await flush();
        const selected = wrapper.findAll('[role="option"][aria-selected="true"]');
        expect(selected.length).toBe(1);
        expect(selected[0].text().trim()).toBe("Light");
    });

    test("§7.5 default labels title-case the slug (no 'default' string)", () => {
        const wrapper = build({ themes: ["light", "dark"] });
        expect(wrapper.text()).toContain("Light");
        expect(wrapper.text()).toContain("Dark");
        expect(wrapper.text().toLowerCase()).not.toContain("default");
    });

    test("§7.5 themeLabels override the default title-case label", () => {
        const wrapper = build({
            themes: ["light", "dark"],
            themeLabels: { light: "Bright", dark: "Midnight" },
        });
        expect(wrapper.text()).toContain("Bright");
        expect(wrapper.text()).toContain("Midnight");
    });
});

describe("ThemePicker — keyboard contract (APG listbox)", () => {
    async function openWith(key: string) {
        const wrapper = build({});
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

    test("§7.14 ArrowUp opens with the last option active", async () => {
        const { el } = await openWith("ArrowUp");
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[THEMES.length - 1].id);
    });

    test("§7.14 opening moves focus to the listbox", async () => {
        const { el } = await openWith("ArrowDown");
        expect(document.activeElement).toBe(el);
    });

    test("§7.15 ArrowDown / ArrowUp move the active descendant and clamp", async () => {
        // The list opens on the selected option, "light", which is the last of the sorted three.
        const { list, el } = await openWith("ArrowDown");
        const last = THEMES.length - 1;
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[last].id);
        await list.trigger("keydown", { key: "ArrowDown" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[last].id);
        await list.trigger("keydown", { key: "ArrowUp" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[last - 1].id);
        await list.trigger("keydown", { key: "ArrowUp" });
        await list.trigger("keydown", { key: "ArrowUp" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[0].id);
    });

    test("§7.15 the active option carries data-active", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "ArrowUp" });
        const active = el.querySelectorAll("[data-active]");
        expect(active.length).toBe(1);
        expect(active[0].id).toBe(el.children[1].id);
    });

    test("§7.15 Home and End jump to the first and last option", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "End" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[THEMES.length - 1].id);
        await list.trigger("keydown", { key: "Home" });
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[0].id);
    });

    test("§7.16 Enter selects the active option, applies it, and closes", async () => {
        const { button, list, el } = await openWith("ArrowDown");
        // Open on "light" (last), move up to "dark".
        await list.trigger("keydown", { key: "ArrowUp" });
        await list.trigger("keydown", { key: "Enter" });
        await flush();
        expect(el.hasAttribute("hidden")).toBe(true);
        expect(button.attributes("aria-expanded")).toBe("false");
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    test("§7.16 Enter returns focus to the button", async () => {
        const { button, list } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "Enter" });
        await flush();
        expect(document.activeElement).toBe(button.element);
    });

    test("§7.16 Escape closes without changing the theme", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "ArrowDown" });
        await list.trigger("keydown", { key: "Escape" });
        await flush();
        expect(el.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("§7.16 aria-activedescendant is dropped once the listbox closes", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "Escape" });
        await flush();
        expect(el.hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("§7.17 typeahead moves the active descendant by label prefix", async () => {
        const { list, el } = await openWith("ArrowDown");
        await list.trigger("keydown", { key: "a" });
        // "Abyss" is the first of the sorted THEMES.
        expect(el.getAttribute("aria-activedescendant")).toBe(el.children[0].id);
    });

    test("§7.17 clicking an option selects it, applies it, and closes the listbox", async () => {
        const wrapper = build({});
        await flush();
        await pick(wrapper, "abyss");
        await flush();
        expect(document.documentElement.dataset.theme).toBe("abyss");
        // A pointer selection closes, exactly as Enter does. The asymmetry
        // would be invisible to a consumer reading the DOM: a stale
        // aria-expanded over a hidden list makes every later click miss the
        // options.
        const { button, list } = parts(wrapper);
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(true);
        expect(button.attributes("aria-expanded")).toBe("false");
    });

    test("§7.17 clicking outside the root closes the listbox", async () => {
        const wrapper = build({});
        await flush();
        const { button, list } = parts(wrapper);
        await button.trigger("click");
        await flush();
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(false);
        document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await flush();
        expect((list.element as HTMLElement).hasAttribute("hidden")).toBe(true);
    });
});

describe("ThemePicker — dynamic loading (§5, §7.6–§7.11)", () => {
    test("§7.6 default initial value is 'light' when present in themes", async () => {
        build({});
        await flush();
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("§7.6 default initial value falls back to themes[0] when 'light' is absent", async () => {
        build({ themes: ["dark", "abyss"] });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    test("§7.7 injects a managed <link> with the resolved href", async () => {
        build({});
        await flush();
        const link = getManagedLink();
        expect(link).not.toBeNull();
        expect(link!.rel).toBe("stylesheet");
        expect(link!.href.endsWith("/assets/themes/light.css")).toBe(true);
    });

    test("§7.8 selecting an option updates href, data-theme, and emits change", async () => {
        const Host = defineComponent({
            components: { ThemePicker },
            setup() {
                const theme = ref("");
                const changes: string[] = [];
                return { theme, changes };
            },
            template: `
                <ThemePicker
                    label="Theme"
                    :themes-url="'${URL_TRAILING}'"
                    :themes="['light', 'dark', 'abyss']"
                    v-model:value="theme"
                    @change="(v) => changes.push(v)"
                />
            `,
        });
        const wrapper = mount(Host, { attachTo: document.body });
        wrappers.push(wrapper);
        await flush();
        await wrapper.find("button.theme-picker-button").trigger("click");
        // Given as light, dark, abyss; listed alphabetically, so the first option is Abyss.
        await wrapper.findAll("li.theme-picker-option")[0].trigger("click");
        await flush();
        expect(document.documentElement.dataset.theme).toBe("abyss");
        expect(getManagedLink()!.href.endsWith("/assets/themes/abyss.css")).toBe(true);
        expect((wrapper.vm as any).changes).toContain("abyss");
        expect((wrapper.vm as any).theme).toBe("abyss");
    });

    test("§7.9 persists to localStorage and reads back on fresh mount", async () => {
        const wrapper = build({ storageKey: "lily-theme" });
        await flush();
        await pick(wrapper, "dark");
        await flush();
        expect(localStorage.getItem("lily-theme")).toBe("dark");
        wrapper.unmount();

        document.documentElement.removeAttribute("data-theme");
        document.head.querySelectorAll("link[data-lily-theme-picker]").forEach((n) => n.remove());

        build({ storageKey: "lily-theme" });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    test("§7.10 a supplied value prop wins over storage and defaults", async () => {
        localStorage.setItem("lily-theme", "abyss");
        build({ value: "light", storageKey: "lily-theme" });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("ignores a stored value that is not one of its themes", async () => {
        localStorage.setItem("lily-theme", "not-a-theme");
        build({ storageKey: "lily-theme" });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("§7.11 missing trailing slash on themesUrl still yields one slash", async () => {
        build({ themesUrl: URL_NO_TRAILING });
        await flush();
        expect(getManagedLink()!.href.endsWith("/assets/themes/light.css")).toBe(true);
    });

    test("§7.11 the managed <link> is discriminated by name", async () => {
        build({ name: "editor-theme" });
        await flush();
        expect(getManagedLink("editor-theme")).not.toBeNull();
        expect(getManagedLink("theme")).toBeNull();
    });
});

describe("ThemePicker — system-preference detection (detectFromSystem)", () => {
    test("detectFromSystem resolves the initial theme from prefers-color-scheme", async () => {
        stubMatchMedia(true);
        build({ detectFromSystem: true });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    test("detectFromSystem resolves light when the OS does not prefer dark", async () => {
        stubMatchMedia(false);
        build({ detectFromSystem: true });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("detection is off unless opted in", async () => {
        stubMatchMedia(true);
        build({});
        await flush();
        // Without the prop the default resolution wins: "light" is present.
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    test("storage still beats detection", async () => {
        stubMatchMedia(true);
        localStorage.setItem("lily-theme", "abyss");
        build({ detectFromSystem: true, storageKey: "lily-theme" });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("abyss");
    });

    test("an explicit value still beats detection", async () => {
        stubMatchMedia(true);
        build({ detectFromSystem: true, value: "abyss" });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("abyss");
    });

    test("detection falls through to defaultValue when the slug is unsupported", async () => {
        stubMatchMedia(true);
        build({
            detectFromSystem: true,
            themes: ["abyss", "solarized"],
            defaultValue: "solarized",
        });
        await flush();
        expect(document.documentElement.dataset.theme).toBe("solarized");
    });
});

describe("ThemePicker — spread + custom slot (§7.12–§7.13)", () => {
    test("§7.12 extra attributes spread onto the root div", () => {
        const wrapper = build({}, { attrs: { "data-testid": "tp" } });
        expect(wrapper.element.tagName).toBe("DIV");
        expect(wrapper.attributes("data-testid")).toBe("tp");
    });

    test("§7.13 the default slot replaces the button glyph and receives SlotArgs", async () => {
        let captured: any;
        const wrapper = build(
            { value: "dark" },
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
        // The custom glyph replaces the default half-circle inside the button.
        expect(wrapper.find("button.theme-picker-button").text()).toContain("custom glyph");
        expect(wrapper.find(".theme-picker-icon").exists()).toBe(false);
        expect(captured.open).toBe(false);
        expect(captured.value).toBe("dark");
        expect(captured.labelFor("light")).toBe("Light");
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
        await wrapper.find("button.theme-picker-button").trigger("click");
        await flush();
        expect(seen[0]).toBe(false);
        expect(seen[seen.length - 1]).toBe(true);
    });
});

describe("ThemePicker — accessibility hardening (§7.21–§7.24)", () => {
    async function openPicker(themes: string[] = THEMES) {
        const wrapper = build({ themes });
        await flush();
        const { button, list } = parts(wrapper);
        await button.trigger("click");
        await flush();
        return { button, list, el: list.element as HTMLElement };
    }

    const active = (el: HTMLElement) => el.querySelector("[data-active]")?.textContent?.trim();

    test("§7.21 Tab from the open list puts focus on the button before closing", async () => {
        const { button, list, el } = await openPicker();
        expect(document.activeElement).toBe(el);
        await list.trigger("keydown", { key: "Tab" });
        await flush();
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first, sending the
        // next Tab to the top of the document.
        expect(document.activeElement).toBe(button.element);
        expect(el.hasAttribute("hidden")).toBe(true);
    });

    test("§7.22 a repeated typeahead character cycles through its matches", async () => {
        const { list, el } = await openPicker(["dark", "dim", "dracula", "light"]);
        // The initial value resolves to "light", so the cursor opens there.
        await list.trigger("keydown", { key: "d" });
        expect(active(el)).toBe("Dark");
        await list.trigger("keydown", { key: "d" });
        expect(active(el)).toBe("Dim");
        await list.trigger("keydown", { key: "d" });
        expect(active(el)).toBe("Dracula");
    });

    test("§7.22 a multi-character buffer refines the match from the active option", async () => {
        const { list, el } = await openPicker(["dark", "dim", "dracula", "light"]);
        await list.trigger("keydown", { key: "d" });
        await list.trigger("keydown", { key: "r" });
        expect(active(el)).toBe("Dracula");
    });

    test("§7.23 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `t${String(i).padStart(2, "0")}`);
        const { list, el } = await openPicker(many);
        await list.trigger("keydown", { key: "PageDown" });
        expect(active(el)).toBe("T10");
        await list.trigger("keydown", { key: "PageDown" });
        expect(active(el)).toBe("T20");
        await list.trigger("keydown", { key: "PageDown" });
        expect(active(el)).toBe("T24");
        await list.trigger("keydown", { key: "PageUp" });
        expect(active(el)).toBe("T14");
    });

    test("§7.24 an empty list opens without aria-activedescendant", async () => {
        const { el } = await openPicker([]);
        expect(el.hasAttribute("hidden")).toBe(false);
        expect(el.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("ThemePicker — tooltip (§7.25–§7.30)", () => {
    function tipSetup() {
        const wrapper = build({});
        const button = wrapper.element.querySelector(".theme-picker-button") as HTMLButtonElement;
        const tip = wrapper.element.querySelector(".theme-picker-tooltip") as HTMLElement;
        return { wrapper, button, tip };
    }
    const fire = (el: Element, type: string) => el.dispatchEvent(new MouseEvent(type));

    test("§7.25 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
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

    test("§7.26 pointer over the button shows it; leaving hides it", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(button, "mouseleave");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.27 it stays visible while the pointer is over the tooltip itself", async () => {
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

    test("§7.28 keyboard focus shows it; blur hides it", async () => {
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

    test("§7.28 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { button, tip } = tipSetup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.29 Escape dismisses it without moving focus; re-entering shows it again", async () => {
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

    test("§7.30 it is never shown while the popup is open", async () => {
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

    test("§7.31 hover-only tooltip: Escape on another element dismisses it; listener removed after hide/unmount", async () => {
        const addSpy = vi.spyOn(document, "addEventListener");
        const removeSpy = vi.spyOn(document, "removeEventListener");
        const keydownCalls = (spy: typeof addSpy) =>
            spy.mock.calls.filter((c) => c[0] === "keydown").length;
        const wrapper = build({});
        const button = wrapper.element.querySelector(".theme-picker-button") as HTMLButtonElement;
        const tip = wrapper.element.querySelector(".theme-picker-tooltip") as HTMLElement;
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

describe("ThemePicker — open state and disabled", () => {
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
    const mounted: VueWrapper[] = [];
    const make = (extra: Record<string, unknown> = {}) => {
        const wrapper = mount(ThemePicker, {
            props: { ...{ label: "Theme", themesUrl: URL_TRAILING, themes: THEMES }, ...extra },
            attachTo: document.body,
        });
        mounted.push(wrapper);
        return wrapper;
    };
    const button = () => document.querySelector<HTMLButtonElement>(".theme-picker-button")!;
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

describe('ThemePicker — variant="select" (§select, RFC 3 prototype; ported from Svelte)', () => {
    const base = { label: "Colour theme", variant: "select" };
    const select = (w: VueWrapper<any>) => w.find("select").element as HTMLSelectElement;

    test("renders one native <select> named by label, and no button, listbox, tooltip or hidden input", () => {
        const w = build(base);
        const el = select(w);
        expect(el.classList.contains("theme-picker-select")).toBe(true);
        expect(el.getAttribute("aria-label")).toBe("Colour theme");
        expect(el.getAttribute("name")).toBe("theme");
        expect(w.element.getAttribute("data-variant")).toBe("select");
        expect(w.find("button").exists()).toBe(false);
        expect(w.find('[role="listbox"]').exists()).toBe(false);
        expect(w.find(".theme-picker-tooltip").exists()).toBe(false);
        expect(w.find('input[type="hidden"]').exists()).toBe(false);
    });

    test("labels are props: option text comes from themeLabels or the title-cased slug, never built-in English", () => {
        const w = build({ ...base, label: "Thème", themeLabels: { dark: "Sombre" } });
        expect(select(w).getAttribute("aria-label")).toBe("Thème");
        const options = w.findAll("option.theme-picker-option");
        // Sorted by the name shown, so "dark", labelled "Sombre", sorts after "Light".
        expect(options.map((o) => (o.element as HTMLOptionElement).value)).toEqual([
            "abyss",
            "light",
            "dark",
        ]);
        expect(options.map((o) => o.text())).toEqual(["Abyss", "Light", "Sombre"]);
        expect(w.text()).not.toMatch(/default/i);
    });

    test("the resolved initial value is the selected option and is applied", async () => {
        const w = build(base);
        await flush();
        expect(select(w).value).toBe("light");
        expect(document.documentElement.getAttribute("data-theme")).toBe("light");
        expect(getManagedLink()?.getAttribute("href")).toBe("/assets/themes/light.css");
    });

    test("choosing an option applies the theme, persists it and emits change once", async () => {
        const w = build({ ...base, storageKey: "lily-theme" });
        await flush();
        const before = (w.emitted("change") ?? []).length;
        await w.find("select").setValue("abyss");
        await flush();
        expect(document.documentElement.getAttribute("data-theme")).toBe("abyss");
        expect(getManagedLink()?.getAttribute("href")).toBe("/assets/themes/abyss.css");
        expect(localStorage.getItem("lily-theme")).toBe("abyss");
        const changes = (w.emitted("change") ?? []).slice(before);
        expect(changes).toEqual([["abyss", "abyss"]]);
        expect(w.emitted("update:value")?.at(-1)).toEqual(["abyss"]);
    });

    test("keyboard is the platform's: the component adds no key handling", async () => {
        const w = build(base);
        await flush();
        const event = new KeyboardEvent("keydown", {
            key: "ArrowDown",
            bubbles: true,
            cancelable: true,
        });
        select(w).dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(w.find('[role="listbox"]').exists()).toBe(false);
        expect(select(w).tabIndex).toBe(0);
    });

    test("disabled disables the select", () => {
        expect(select(build({ ...base, disabled: true })).disabled).toBe(true);
    });

    test("a value set by the parent selects that option", async () => {
        const w = build({ ...base, value: "dark" });
        await flush();
        expect(select(w).value).toBe("dark");
        await w.setProps({ value: "abyss" });
        await flush();
        expect(select(w).value).toBe("abyss");
        expect(document.documentElement.getAttribute("data-theme")).toBe("abyss");
    });

    test("attributes fall through to the root and class is appended", () => {
        const w = build({ ...base, class: "header-theme" }, { attrs: { "data-testid": "tp" } });
        expect(w.element.className).toBe("theme-picker header-theme");
        expect(w.element.getAttribute("data-testid")).toBe("tp");
    });
});

describe("ThemePicker — themeColor (P21-T7)", () => {
    const meta = () => document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    afterEach(() => {
        meta()?.remove();
        document.documentElement.style.removeProperty("--lily-brand");
    });

    test("off by default: no theme-color tag is written", async () => {
        document.documentElement.style.setProperty("--lily-brand", "#005eb8");
        build({ defaultValue: "dark" });
        await nextTick();
        getManagedLink()!.dispatchEvent(new Event("load"));
        expect(meta()).toBeNull();
    });

    test("on: the tag follows --lily-brand once the stylesheet has loaded", async () => {
        build({ defaultValue: "dark", themeColor: true });
        await nextTick();
        document.documentElement.style.setProperty("--lily-brand", "#005eb8");
        expect(meta()).toBeNull(); // not before the stylesheet loads
        getManagedLink()!.dispatchEvent(new Event("load"));
        expect(meta()?.content).toBe("#005eb8");
    });

    test("on: a theme with no --lily-brand leaves the tag as it was", async () => {
        build({ defaultValue: "dark", themeColor: true });
        await nextTick();
        getManagedLink()!.dispatchEvent(new Event("load"));
        expect(meta()).toBeNull();
    });
});

describe("ThemePicker — viewTransition (P32-T4)", () => {
    type Doc = { startViewTransition?: (update: () => void | Promise<void>) => unknown };
    const realMatchMedia = window.matchMedia;
    afterEach(() => {
        delete (document as unknown as Doc).startViewTransition;
        window.matchMedia = realMatchMedia;
    });
    function allowMotion() {
        window.matchMedia = ((q: string) => ({
            matches: false,
            media: q,
            addEventListener() {},
            removeEventListener() {},
            addListener() {},
            removeListener() {},
        })) as unknown as typeof window.matchMedia;
        const start = vi.fn((update: () => void | Promise<void>) => void update());
        (document as unknown as Doc).startViewTransition = start;
        return start;
    }
    const pause = () => new Promise((r) => setTimeout(r, 0));
    function chooseDark(root: ParentNode) {
        (root.querySelector(".theme-picker-button") as HTMLElement).click();
        const dark = Array.from(root.querySelectorAll<HTMLElement>(".theme-picker-option")).find(
            (o) => o.textContent?.trim() === "Dark",
        )!;
        dark.click();
    }

    test("no transition on first load, one when the theme changes, and the theme applies", async () => {
        const start = allowMotion();
        const wrapper = mount(ThemePicker, {
            props: {
                label: "Theme",
                themesUrl: URL_TRAILING,
                themes: THEMES,
                defaultValue: "light",
                viewTransition: true,
            },
            attachTo: document.body,
        });
        await nextTick();
        await pause();
        expect(start).not.toHaveBeenCalled();
        expect(document.documentElement.getAttribute("data-theme")).toBe("light");
        chooseDark(wrapper.element as HTMLElement);
        await nextTick();
        await pause();
        wrapper.unmount();
        expect(start).toHaveBeenCalledTimes(1);
        expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });
});
