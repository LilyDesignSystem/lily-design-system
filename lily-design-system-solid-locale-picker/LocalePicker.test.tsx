import { render, screen, fireEvent, cleanup } from "./test-utils";
import { createSignal, flush as flushUpdates } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import LocalePicker, {
    bcp47LocaleTag,
    isRtlLocale,
    localeEndonym,
    localeName,
    matchNavigatorLanguage,
    type ChildArgs,
} from "./LocalePicker";

const LOCALES = ["en", "en_US", "fr", "fr_CA", "ar"];

function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

function getList(): HTMLElement {
    return document.querySelector(".locale-picker-list") as HTMLElement;
}

function resetRoot(): void {
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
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
    cleanup();
    resetRoot();
});

/** Open the listbox and click the option for `code`. */
function pick(code: string, locales: string[] = LOCALES): void {
    fireEvent.click(screen.getByRole("button"));
    const opts = document.querySelectorAll(".locale-picker-option");
    fireEvent.click(opts[locales.indexOf(code)]);
}

describe("LocalePicker — pure helpers (§7.2)", () => {
    test("§7.7 bcp47LocaleTag converts en_US to en-US", () => {
        expect(bcp47LocaleTag("en_US")).toBe("en-US");
    });

    test("§7.8 bcp47LocaleTag converts zh_Hant_TW to zh-Hant-TW", () => {
        expect(bcp47LocaleTag("zh_Hant_TW")).toBe("zh-Hant-TW");
    });

    test("§7.9 bcp47LocaleTag leaves en untouched", () => {
        expect(bcp47LocaleTag("en")).toBe("en");
    });

    test("§7.10 RTL detection for ar, he_IL, and Arabic-script Uzbek", () => {
        expect(isRtlLocale("ar")).toBe(true);
        expect(isRtlLocale("he_IL")).toBe(true);
        expect(isRtlLocale("uz_Arab_AF")).toBe(true);
    });

    test("§7.11 LTR detection for en and fr_CA", () => {
        expect(isRtlLocale("en")).toBe(false);
        expect(isRtlLocale("fr_CA")).toBe(false);
    });

    test("§7.12 localeName resolves en_US via the built-in table", () => {
        expect(localeName("en_US")).toBe("English (United States)");
    });

    test("RTL detection is case-insensitive on script subtag", () => {
        expect(isRtlLocale("uz_arab_af")).toBe(true);
        expect(isRtlLocale("UZ_ARAB_AF")).toBe(true);
    });

    test("matchNavigatorLanguage exact match wins", () => {
        expect(matchNavigatorLanguage(["fr-CA"], ["en", "fr_CA"])).toBe("fr_CA");
    });

    test("matchNavigatorLanguage language-only fallback", () => {
        expect(matchNavigatorLanguage(["fr-CA"], ["en", "fr"])).toBe("fr");
    });

    test("matchNavigatorLanguage returns empty when no match", () => {
        expect(matchNavigatorLanguage(["xx-YY"], ["en", "fr"])).toBe("");
    });
});

describe("LocalePicker — markup contract (§4.3, §7.1)", () => {
    test("§7.1 renders a button that controls a listbox", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = screen.getByRole("button");
        expect(button.tagName).toBe("BUTTON");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.getAttribute("aria-haspopup")).toBe("listbox");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        const listId = button.getAttribute("aria-controls");
        expect(listId).toBeTruthy();
        expect(document.getElementById(listId!)?.getAttribute("role")).toBe("listbox");
    });

    test("§7.1 the button renders the default globe SVG icon, hidden from assistive tech", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const icon = document.querySelector(".locale-picker-icon") as SVGElement;
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("circle")).toBeTruthy();
    });

    test("§7.1 the root is a div carrying the class hook", () => {
        const { container } = render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                class="mine"
            />
        ));
        const root = container.firstElementChild as HTMLElement;
        expect(root.tagName).toBe("DIV");
        expect(root.className).toBe("locale-picker mine");
    });

    test("§7.2 aria-label names the button and the listbox", () => {
        render(() => (
            <LocalePicker
                label="Choose language"
                locales={LOCALES}
            />
        ));
        expect(screen.getByRole("button", { name: "Choose language" })).toBeTruthy();
        expect(getList().getAttribute("aria-label")).toBe("Choose language");
    });

    test("§7.3 one option per locale; the hidden input carries the supplied name", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                name="lang"
            />
        ));
        await flush();
        const options = document.querySelectorAll(".locale-picker-option");
        expect(options.length).toBe(LOCALES.length);
        const hidden = document.querySelector('input[type="hidden"]') as HTMLInputElement;
        expect(hidden.name).toBe("lang");
        expect(hidden.value).toBe("en");
    });

    test("§7.4 the listbox is hidden until the button is activated", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        expect(getList().hasAttribute("hidden")).toBe(true);
        fireEvent.click(screen.getByRole("button"));
        expect(getList().hasAttribute("hidden")).toBe(false);
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.4 the active locale is the aria-selected option", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        await flush();
        fireEvent.click(screen.getByRole("button"));
        const selected = document.querySelectorAll('[role="option"][aria-selected="true"]');
        expect(selected.length).toBe(1);
        expect(selected[0].getAttribute("lang")).toBe("en");
    });

    test("§7.5 each option carries lang in BCP 47 hyphen form", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["en", "en_US", "zh_Hant_TW"]}
            />
        ));
        const opts = document.querySelectorAll<HTMLElement>(".locale-picker-option");
        expect(opts[0].getAttribute("lang")).toBe("en");
        expect(opts[1].getAttribute("lang")).toBe("en-US");
        expect(opts[2].getAttribute("lang")).toBe("zh-Hant-TW");
    });

    test("§7.5 the button and the list carry no lang of their own", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        expect(screen.getByRole("button").hasAttribute("lang")).toBe(false);
        expect(getList().hasAttribute("lang")).toBe(false);
    });

    test("§7.6 visible option text uses localeLabels override when supplied", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["en", "fr"]}
                localeLabels={{ en: "English", fr: "Français" }}
            />
        ));
        expect(screen.getByText("English")).toBeTruthy();
        expect(screen.getByText("Français")).toBeTruthy();
    });

    test("§7.6 default option text is the locale's endonym, not the English exonym", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["cy", "de"]}
            />
        ));
        // "Cymraeg", not "Welsh": the user who needs the language menu is
        // the one who cannot read the page's language, and the exonym
        // means nothing to them. The English table is now only a fallback
        // for runtimes without Intl.DisplayNames data.
        expect(screen.getByText("Cymraeg")).toBeTruthy();
        expect(screen.queryByText("Welsh")).toBeNull();
        expect(screen.getByText("Deutsch")).toBeTruthy();
        // The exported helper backs the rendered text and is
        // deterministic — no navigator dependency, so SSR and client
        // agree.
        expect(localeEndonym("cy")).toBe("Cymraeg");
        expect(localeEndonym("de")).toBe("Deutsch");
    });
});

describe("LocalePicker — keyboard contract (APG listbox, §7.6)", () => {
    function openWith(key: string) {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = screen.getByRole("button");
        fireEvent.keyDown(button, { key });
        return { button, list: getList() };
    }

    test("§7.24 ArrowDown, Enter and Space all open the listbox", () => {
        for (const key of ["ArrowDown", "Enter", " "]) {
            const { list } = openWith(key);
            expect(list.hasAttribute("hidden")).toBe(false);
            cleanup();
        }
    });

    test("§7.24 ArrowUp opens with the last option active", () => {
        const { list } = openWith("ArrowUp");
        expect(list.getAttribute("aria-activedescendant")).toBe(
            list.children[LOCALES.length - 1].id,
        );
    });

    test("§7.24 opening moves focus to the listbox", () => {
        const { list } = openWith("ArrowDown");
        expect(document.activeElement).toBe(list);
    });

    test("§7.25 opening puts the active descendant on the selected locale", () => {
        const { list } = openWith("ArrowDown");
        // "en" resolves as the initial locale, so it is index 0.
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
    });

    test("§7.25 ArrowDown / ArrowUp move the active descendant and clamp", () => {
        const { list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "ArrowDown" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[1].id);
        fireEvent.keyDown(list, { key: "ArrowUp" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
        // Clamps at the top rather than wrapping.
        fireEvent.keyDown(list, { key: "ArrowUp" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
    });

    test("§7.25 ArrowDown clamps at the last option", () => {
        const { list } = openWith("ArrowDown");
        for (let n = 0; n < LOCALES.length + 3; n++) {
            fireEvent.keyDown(list, { key: "ArrowDown" });
        }
        expect(list.getAttribute("aria-activedescendant")).toBe(
            list.children[LOCALES.length - 1].id,
        );
    });

    test("§7.25 the active option is marked with data-active", () => {
        const { list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "ArrowDown" });
        const active = document.querySelectorAll("[data-active]");
        expect(active.length).toBe(1);
        expect(active[0].id).toBe(list.children[1].id);
    });

    test("§7.25 Home and End jump to the first and last option", () => {
        const { list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "End" });
        expect(list.getAttribute("aria-activedescendant")).toBe(
            list.children[LOCALES.length - 1].id,
        );
        fireEvent.keyDown(list, { key: "Home" });
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[0].id);
    });

    test("§7.26 Enter selects the active option, applies it, and closes", async () => {
        const { button, list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "ArrowDown" });
        fireEvent.keyDown(list, { key: "Enter" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(document.documentElement.getAttribute("lang")).toBe("en-US");
    });

    test("§7.26 Enter returns focus to the button", async () => {
        const { button, list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "ArrowDown" });
        fireEvent.keyDown(list, { key: "Enter" });
        await flush();
        expect(document.activeElement).toBe(button);
    });

    test("§7.26 Space selects the active option and closes", async () => {
        const { list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "End" });
        fireEvent.keyDown(list, { key: " " });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.getAttribute("lang")).toBe("ar");
    });

    test("§7.26 Escape closes without changing the locale", async () => {
        const { button, list } = openWith("ArrowDown");
        await flush();
        fireEvent.keyDown(list, { key: "ArrowDown" });
        fireEvent.keyDown(list, { key: "Escape" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.getAttribute("lang")).toBe("en");
        expect(document.activeElement).toBe(button);
    });

    test("§7.26 Tab closes the listbox and parks focus on the button", async () => {
        const { button, list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "Tab" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        // Focus goes to the button first (without cancelling the key), so
        // the browser's default Tab proceeds from the picker's position.
        expect(document.activeElement).toBe(button);
    });

    test("focus leaving a closed picker changes nothing", () => {
        // A late focusout reaches a picker that is already closed; only timing took that path before (tasks.md P105-T4).
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = screen.getByRole("button");
        fireEvent.focusOut(button, { relatedTarget: null });
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(getList().hasAttribute("hidden")).toBe(true);
    });

    test("§7.27 typeahead moves the active descendant by label prefix", () => {
        const { list } = openWith("ArrowDown");
        fireEvent.keyDown(list, { key: "F" });
        // "français" (the endonym for "fr") is index 2 in LOCALES.
        expect(list.getAttribute("aria-activedescendant")).toBe(list.children[2].id);
    });

    test("§7.27 the typeahead buffer resets after the idle window", () => {
        vi.useFakeTimers();
        try {
            // Deterministic labels: the reset semantics are under test,
            // not the endonym wording of any particular ICU build.
            render(() => (
                <LocalePicker
                    label="Language"
                    locales={LOCALES}
                    localeLabels={{
                        en: "English",
                        en_US: "English US",
                        fr: "French",
                        fr_CA: "French CA",
                        ar: "Arabic",
                    }}
                />
            ));
            const list = getList();
            fireEvent.keyDown(screen.getByRole("button"), { key: "ArrowDown" });
            fireEvent.keyDown(list, { key: "a" });
            // "Arabic" is index 4.
            expect(list.getAttribute("aria-activedescendant")).toBe(list.children[4].id);
            vi.advanceTimersByTime(600);
            fireEvent.keyDown(list, { key: "f" });
            // Buffer cleared: a fresh "f" search from index 4 wraps to "French".
            expect(list.getAttribute("aria-activedescendant")).toBe(list.children[2].id);
        } finally {
            vi.useRealTimers();
        }
    });

    test("§7.27 clicking an option selects it, applies it, and closes the listbox", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        await flush();
        pick("ar");
        await flush();
        expect(document.documentElement.getAttribute("lang")).toBe("ar");
        expect(document.documentElement.getAttribute("dir")).toBe("rtl");
        // A pointer selection closes, exactly as Enter does. The
        // asymmetry would be invisible to a consumer reading the DOM: a
        // stale aria-expanded over a hidden list makes every later click
        // miss the options.
        expect(getList().hasAttribute("hidden")).toBe(true);
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("§7.27 clicking outside closes the listbox without changing the locale", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        await flush();
        fireEvent.click(screen.getByRole("button"));
        expect(getList().hasAttribute("hidden")).toBe(false);
        fireEvent.click(document.body);
        await flush();
        expect(getList().hasAttribute("hidden")).toBe(true);
        expect(document.documentElement.getAttribute("lang")).toBe("en");
    });

    test("§7.27 clicking the button again closes the listbox", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = screen.getByRole("button");
        fireEvent.click(button);
        expect(getList().hasAttribute("hidden")).toBe(false);
        fireEvent.click(button);
        expect(getList().hasAttribute("hidden")).toBe(true);
    });
});

describe("LocalePicker — locale application (§5.5, §7.3)", () => {
    test("§7.13 sets target.lang to the BCP 47 form of the resolved initial locale", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                defaultValue="en_US"
            />
        ));
        await flush();
        expect(document.documentElement.lang).toBe("en-US");
    });

    test("§7.14 sets dir=rtl for an RTL initial locale", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["ar", "en"]}
                defaultValue="ar"
            />
        ));
        await flush();
        expect(document.documentElement.dir).toBe("rtl");
    });

    test("§7.14 sets dir=ltr for an LTR initial locale", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["en", "ar"]}
                defaultValue="en"
            />
        ));
        await flush();
        expect(document.documentElement.dir).toBe("ltr");
    });

    test("§7.15 when applyDir=false, dir is never written", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["ar", "en"]}
                defaultValue="ar"
                applyDir={false}
            />
        ));
        await flush();
        expect(document.documentElement.hasAttribute("dir")).toBe(false);
        expect(document.documentElement.lang).toBe("ar");
    });

    test("§7.16 selecting a different option updates lang, dir, and fires onChange", async () => {
        const onChange = vi.fn();
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                defaultValue="en"
                onChange={onChange}
            />
        ));
        await flush();
        pick("ar");
        await flush();
        expect(document.documentElement.lang).toBe("ar");
        expect(document.documentElement.dir).toBe("rtl");
        expect(onChange).toHaveBeenCalledWith("ar");
    });

    test("§7.16 onChange receives the consumer-form code (not BCP 47)", async () => {
        const onChange = vi.fn();
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                defaultValue="en"
                onChange={onChange}
            />
        ));
        await flush();
        pick("en_US");
        await flush();
        expect(onChange).toHaveBeenLastCalledWith("en_US");
        expect(document.documentElement.lang).toBe("en-US");
    });

    test("§7.17 a custom target receives lang and dir", async () => {
        const target = document.createElement("section");
        document.body.appendChild(target);
        render(() => (
            <LocalePicker
                label="Language"
                locales={["ar", "en"]}
                defaultValue="ar"
                target={target}
            />
        ));
        await flush();
        expect(target.getAttribute("lang")).toBe("ar");
        expect(target.getAttribute("dir")).toBe("rtl");
        // Document root must remain untouched.
        expect(document.documentElement.hasAttribute("lang")).toBe(false);
        expect(document.documentElement.hasAttribute("dir")).toBe(false);
        target.remove();
    });
});

describe("LocalePicker — initial-value resolution (§5.2, §5.3, §7.4)", () => {
    test("P48-T14b stores nothing on a first visit, until a choice", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                storageKey="lily-locale"
            />
        ));
        await flush();
        expect(localStorage.getItem("lily-locale")).toBeNull();
        pick("fr");
        await flush();
        expect(localStorage.getItem("lily-locale")).toBe("fr");
    });

    test("§7.18 persists to localStorage and reads back on a fresh mount", async () => {
        const { unmount } = render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                storageKey="lily-locale"
            />
        ));
        await flush();
        pick("fr");
        await flush();
        expect(localStorage.getItem("lily-locale")).toBe("fr");
        unmount();
        resetRoot();

        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                storageKey="lily-locale"
            />
        ));
        await flush();
        expect(document.documentElement.lang).toBe("fr");
    });

    test("§7.19 a supplied non-empty value prop wins over storage and defaults", async () => {
        localStorage.setItem("lily-locale", "ar");
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                value="en"
                storageKey="lily-locale"
                defaultValue="fr"
            />
        ));
        await flush();
        expect(document.documentElement.lang).toBe("en");
    });

    test("§7.20 navigator detection resolves exact match", async () => {
        const original = Object.getOwnPropertyDescriptor(window.navigator, "languages");
        Object.defineProperty(window.navigator, "languages", {
            configurable: true,
            get: () => ["fr-CA", "fr"],
        });
        render(() => (
            <LocalePicker
                label="Language"
                locales={["en", "fr_CA", "fr"]}
                detectFromNavigator
            />
        ));
        await flush();
        expect(document.documentElement.lang).toBe("fr-CA");
        if (original) Object.defineProperty(window.navigator, "languages", original);
    });

    test("§7.21 navigator detection falls back to language-only match", async () => {
        const original = Object.getOwnPropertyDescriptor(window.navigator, "languages");
        Object.defineProperty(window.navigator, "languages", {
            configurable: true,
            get: () => ["fr-CA"],
        });
        render(() => (
            <LocalePicker
                label="Language"
                locales={["en", "fr"]}
                detectFromNavigator
            />
        ));
        await flush();
        expect(document.documentElement.lang).toBe("fr");
        if (original) Object.defineProperty(window.navigator, "languages", original);
    });
});

describe("LocalePicker — spread + custom children (§4.1, §7.5)", () => {
    test("§7.22 extra attributes spread onto the root div", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                data-testid="lp"
            />
        ));
        const root = screen.getByTestId("lp");
        expect(root.tagName).toBe("DIV");
        expect(root.className).toContain("locale-picker");
    });

    test("§7.23 children replace the button glyph and receive ChildArgs", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                value="fr"
            >
                {(args: ChildArgs) => (
                    <span
                        data-testid="custom"
                        data-open={String(args.open)}
                        data-value={args.value}
                        data-label-en-us={args.labelFor("en_US")}
                    >
                        custom glyph
                    </span>
                )}
            </LocalePicker>
        ));
        await flush();
        const node = screen.getByTestId("custom");
        // The custom glyph replaces the default globe inside the button.
        expect(node.closest("button")?.className).toContain("locale-picker-button");
        expect(document.querySelector(".locale-picker-icon")).toBeNull();
        expect(node.getAttribute("data-open")).toBe("false");
        expect(node.getAttribute("data-value")).toBe("fr");
        // labelFor now resolves the endonym; assert against the exported
        // helper rather than a hardcoded string, so an ICU wording change
        // cannot break the test without a real behaviour change.
        expect(node.getAttribute("data-label-en-us")).toBe(localeEndonym("en_US"));
    });

    test("§7.23 children see open=true once the listbox is expanded", () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                value="fr"
            >
                {(args: ChildArgs) => (
                    <span
                        data-testid="custom"
                        data-open={String(args.open)}
                    >
                        glyph
                    </span>
                )}
            </LocalePicker>
        ));
        fireEvent.click(screen.getByRole("button"));
        expect(screen.getByTestId("custom").getAttribute("data-open")).toBe("true");
    });
});

describe("LocalePicker — accessibility hardening (§7.28–§7.32)", () => {
    async function openPicker(locales: string[] = LOCALES, extra: Record<string, unknown> = {}) {
        render(() => (
            <LocalePicker
                label="Language"
                locales={locales}
                {...extra}
            />
        ));
        await flush();
        fireEvent.click(screen.getByRole("button"));
        await flush();
        return {
            button: screen.getByRole("button"),
            list: document.querySelector(".locale-picker-list") as HTMLElement,
        };
    }

    const active = (list: HTMLElement) => list.querySelector("[data-active]")?.textContent?.trim();

    test("§7.28 Tab from the open list puts focus on the button before closing", async () => {
        const { button, list } = await openPicker();
        expect(document.activeElement).toBe(list);
        fireEvent.keyDown(list, { key: "Tab" });
        await flush();
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the focused list is hidden first.
        expect(document.activeElement).toBe(button);
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.29 lang is claimed only when the label is the endonym", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={["cy", "ar"]}
                localeLabels={{ ar: "Arabic" }}
            />
        ));
        const opts = document.querySelectorAll(".locale-picker-option");
        // Endonym label: the text really is Welsh, so lang="cy" is a true
        // claim and a screen reader may switch voice.
        expect(opts[0].textContent?.trim()).toBe("Cymraeg");
        expect(opts[0].getAttribute("lang")).toBe("cy");
        // Consumer label: its language is unknown, so no claim — the
        // English word "Arabic" must not be handed to an Arabic voice.
        expect(opts[1].textContent?.trim()).toBe("Arabic");
        expect(opts[1].getAttribute("lang")).toBeNull();
    });

    test("§7.30 a repeated typeahead character cycles through its matches", async () => {
        const { list } = await openPicker(["l1", "l2", "l3", "l4"], {
            localeLabels: { l1: "Dark", l2: "Dim", l3: "Dracula", l4: "Light" },
            defaultValue: "l4",
        });
        fireEvent.keyDown(list, { key: "d" });
        expect(active(list)).toBe("Dark");
        fireEvent.keyDown(list, { key: "d" });
        expect(active(list)).toBe("Dim");
        fireEvent.keyDown(list, { key: "d" });
        expect(active(list)).toBe("Dracula");
    });

    test("§7.31 PageUp and PageDown move the cursor by ten, clamped", async () => {
        const many = Array.from({ length: 25 }, (_, i) => `x${String(i).padStart(2, "0")}`);
        const labels = Object.fromEntries(many.map((l) => [l, l.toUpperCase()]));
        const { list } = await openPicker(many, { localeLabels: labels });
        fireEvent.keyDown(list, { key: "PageDown" });
        expect(active(list)).toBe("X10");
        fireEvent.keyDown(list, { key: "PageDown" });
        expect(active(list)).toBe("X20");
        fireEvent.keyDown(list, { key: "PageDown" });
        expect(active(list)).toBe("X24");
        fireEvent.keyDown(list, { key: "PageUp" });
        expect(active(list)).toBe("X14");
    });

    test("§7.32 an empty list opens without aria-activedescendant", async () => {
        const { list } = await openPicker([]);
        expect(list.hasAttribute("hidden")).toBe(false);
        expect(list.getAttribute("aria-activedescendant")).toBeNull();
    });
});

describe("LocalePicker — idempotent apply (§7.33)", () => {
    test("§7.33 controlled mode fires onChange once per changed value", async () => {
        const calls: string[] = [];

        function Host() {
            const [value, setValue] = createSignal("en");
            return (
                <LocalePicker
                    label="Language"
                    locales={LOCALES}
                    value={value()}
                    onChange={(code: string) => {
                        calls.push(code);
                        // The canonical controlled wiring: the consumer owns
                        // `value` and mirrors every change back. Applying is
                        // idempotent, so the re-render this causes must not
                        // re-fire onChange.
                        setValue(code);
                    }}
                />
            );
        }

        render(() => <Host />);
        await flush();
        expect(calls).toEqual(["en"]);

        pick("fr");
        await flush();
        expect(calls).toEqual(["en", "fr"]);
        expect(document.documentElement.getAttribute("lang")).toBe("fr");
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });
});

describe("LocalePicker — focus never scrolls the page (§7.34)", () => {
    test("§7.34 opening the listbox, closing via Escape, and closing via Tab all pass preventScroll", () => {
        const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));

        fireEvent.click(screen.getByRole("button"));
        const list = getList();
        expect(list.matches(":focus")).toBe(true);
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        fireEvent.keyDown(list, { key: "Escape" });
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        fireEvent.click(screen.getByRole("button"));
        fireEvent.keyDown(getList(), { key: "Tab" });
        expect(focusSpy).toHaveBeenLastCalledWith({ preventScroll: true });

        focusSpy.mockRestore();
    });
});

describe("LocalePicker — tooltip (§7.35–§7.42)", () => {
    function setupTooltip() {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = document.querySelector(".locale-picker-button") as HTMLButtonElement;
        const tip = document.querySelector(".locale-picker-tooltip") as HTMLElement;
        return { button, tip };
    }

    test("§7.35 renders a role=tooltip element holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip } = setupTooltip();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe("Language");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.hasAttribute("aria-describedby")).toBe(false);
        expect(button.nextElementSibling).toBe(tip);
    });

    test("§7.36 pointer over the button shows it; leaving hides it", () => {
        const { button, tip } = setupTooltip();
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.mouseLeave(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.37 it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip } = setupTooltip();
        fireEvent.mouseEnter(button);
        fireEvent.mouseLeave(button);
        fireEvent.mouseEnter(tip);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.mouseLeave(tip);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.38 keyboard focus shows it; blur hides it; mouse-induced focus does not show it", () => {
        const { button, tip } = setupTooltip();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        const matches = vi
            .spyOn(button, "matches")
            .mockImplementation((q) => q === ":focus-visible");
        fireEvent.focus(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.blur(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
        matches.mockReturnValue(false);
        fireEvent.focus(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.39 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { button, tip } = setupTooltip();
        button.focus();
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.keyDown(button, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(button);
        fireEvent.mouseLeave(button);
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.40 it is never shown while the popup is open", async () => {
        const { button, tip } = setupTooltip();
        fireEvent.mouseEnter(button);
        fireEvent.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.41 pointer hover shows it with focus elsewhere; Escape on document.body or another element dismisses it, without moving focus", () => {
        const { button, tip } = setupTooltip();
        const other = document.createElement("input");
        document.body.appendChild(other);
        other.focus();
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.keyDown(document.body, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        fireEvent.mouseLeave(button);
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.keyDown(other, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        other.remove();
    });

    test("§7.42 the document keydown listener exists only while the tooltip is visible: added once, removed on hide and on unmount", () => {
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const count = (spy: typeof add) => spy.mock.calls.filter((c) => c[0] === "keydown").length;
        const view = render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = document.querySelector(".locale-picker-button") as HTMLButtonElement;
        const addBase = count(add);
        const baseRemove = count(remove);
        fireEvent.mouseEnter(button);
        expect(count(add) - addBase).toBe(1);
        fireEvent.keyDown(document.body, { key: "a" });
        expect(count(add) - addBase).toBe(1);
        fireEvent.mouseLeave(button);
        expect(count(remove) - baseRemove).toBe(1);
        fireEvent.mouseEnter(button);
        expect(count(add) - addBase).toBe(2);
        view.unmount();
        expect(count(remove) - baseRemove).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("LocalePicker — open state and disabled", () => {
    test("open starts the popup open without calling onOpenChange", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                open
                onOpenChange={onOpenChange}
            />
        ));
        await flush();
        expect(screen.getByRole("button", { name: "Language" }).getAttribute("aria-expanded")).toBe(
            "true",
        );
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("uncontrolled: onOpenChange fires once for each open and close by the user", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                onOpenChange={onOpenChange}
            />
        ));
        const button = screen.getByRole("button", { name: "Language" });
        fireEvent.click(button);
        await flush();
        expect(onOpenChange).toHaveBeenLastCalledWith(true);
        fireEvent.click(button);
        await flush();
        expect(onOpenChange).toHaveBeenLastCalledWith(false);
        expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    test("controlled: a click asks for the change and the parent applies it", async () => {
        const onOpenChange = vi.fn();
        const [open, set_open] = createSignal<any>(false);
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                open={open()}
                onOpenChange={onOpenChange}
            />
        ));
        fireEvent.click(screen.getByRole("button", { name: "Language" }));
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(true);
        expect(screen.getByRole("button", { name: "Language" }).getAttribute("aria-expanded")).toBe(
            "false",
        );
        set_open(true);
        flushUpdates();
        await flush();
        expect(screen.getByRole("button", { name: "Language" }).getAttribute("aria-expanded")).toBe(
            "true",
        );
    });

    test("disabled disables the button and it cannot open", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                disabled
                onOpenChange={onOpenChange}
            />
        ));
        const button = screen.getByRole("button", { name: "Language" }) as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        fireEvent.click(button);
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("disabled closes a popup that was open", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
                open
                disabled
            />
        ));
        await flush();
        expect(screen.getByRole("button", { name: "Language" }).getAttribute("aria-expanded")).toBe(
            "false",
        );
    });

    test("focusout inside the picker keeps it open; focusout outside closes it", async () => {
        render(() => (
            <LocalePicker
                label="Language"
                locales={LOCALES}
            />
        ));
        const button = screen.getByRole("button", { name: "Language" });
        fireEvent.click(button);
        await flush();
        const list = screen.getByRole("listbox", { name: "Language" });
        expect(button.getAttribute("aria-expanded")).toBe("true");
        // Focus moving to another element inside the root keeps the listbox open.
        fireEvent.focusOut(list, { relatedTarget: button });
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        // Focus leaving the picker closes it (both to another node and to null).
        fireEvent.focusOut(list, { relatedTarget: document.body });
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        fireEvent.click(button);
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        fireEvent.focusOut(list, { relatedTarget: null });
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    test("an unknown locale code falls back to the code itself with no lang attribute", () => {
        expect(isRtlLocale("")).toBe(false);
        expect(localeName("not-a-real-locale")).toBe("not-a-real-locale");
        render(() => (
            <LocalePicker
                label="Language"
                locales={["en_US", "not-a-real-locale"]}
            />
        ));
        const opts = document.querySelectorAll(".locale-picker-option");
        expect(opts[1].textContent?.trim()).toBe("not-a-real-locale");
        expect(opts[1].getAttribute("lang")).toBeNull();
    });
});
