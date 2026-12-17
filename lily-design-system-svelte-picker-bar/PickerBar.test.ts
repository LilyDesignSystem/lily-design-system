import { render, screen, fireEvent } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import PickerBar, { DEFAULT_THEMES, DEFAULT_THEME_LABELS, DEFAULT_SIZES } from "./PickerBar.svelte";

const LABELS = {
    search: "Search this site",
    searchInput: "Search terms",
    searchSubmit: "Search",
    theme: "Theme",
    locale: "Language",
    textSize: "Text size",
    share: "Share",
};
const THEMES_URL = "/assets/themes/";
const LOCALES = ["en", "cy"];

beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
    document.documentElement.removeAttribute("data-text-size");
    document.head.querySelectorAll("link[data-lily-theme-picker]").forEach((n) => n.remove());
    try {
        localStorage.clear();
    } catch {
        /* ignore */
    }
});

afterEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
    document.documentElement.removeAttribute("data-text-size");
});

function renderBar(extraProps: Record<string, unknown> = {}) {
    return render(PickerBar, {
        props: {
            messages: LABELS,
            themesUrl: THEMES_URL,
            locales: LOCALES,
            ...extraProps,
        },
    });
}

describe("PickerBar — DEFAULT_THEMES (§3, §5.1)", () => {
    test("has all 74 Lily reference theme slugs", () => {
        expect(DEFAULT_THEMES).toHaveLength(74);
    });

    const labelOf = (slug: string) =>
        DEFAULT_THEME_LABELS[slug] ??
        slug
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");

    test("lists all 74 themes in one list, alphabetically by the name shown", () => {
        expect(DEFAULT_THEMES).toHaveLength(74);
        expect(new Set(DEFAULT_THEMES).size).toBe(74);
        const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });
        const names = DEFAULT_THEMES.map(labelOf);
        expect(names).toEqual([...names].sort((a, b) => collator.compare(a, b)));
        // Not grouped by kind: a company theme sits between generic ones, and a public body sorts under its name.
        expect(DEFAULT_THEMES.indexOf("adobe-spectrum")).toBeLessThan(
            DEFAULT_THEMES.indexOf("aqua"),
        );
        expect(DEFAULT_THEMES.indexOf("ibm-carbon")).toBeLessThan(DEFAULT_THEMES.indexOf("light"));
        expect(DEFAULT_THEMES.indexOf("light")).toBeLessThan(
            DEFAULT_THEMES.indexOf("united-kingdom-national-health-service-england-for-patients"),
        );
        expect(DEFAULT_THEMES[0]).toBe("abyss");
        expect(DEFAULT_THEMES.at(-1)).toBe("wireframe");
    });

    test("abbreviations and public bodies keep their own spelling", () => {
        expect(labelOf("ibm-carbon")).toBe("IBM Carbon");
        expect(labelOf("github-primer")).toBe("GitHub Primer");
        expect(labelOf("sap-fiori")).toBe("SAP Fiori");
        expect(labelOf("united-kingdom-national-health-service-england-for-patients")).toBe(
            "NHS England (patients)",
        );
        for (const slug of Object.keys(DEFAULT_THEME_LABELS))
            expect(DEFAULT_THEMES).toContain(slug);
    });

    test("the theme picker shows the default labels, and a consumer's own label wins", async () => {
        renderBar({ themeProps: { themeLabels: { "sap-fiori": "Fiori" } } });
        const list = document.querySelector(".theme-picker-list")!;
        const text = [...list.querySelectorAll("[role='option']")].map((o) =>
            o.textContent?.trim(),
        );
        expect(text).toContain("IBM Carbon");
        expect(text).toContain("Fiori");
        expect(text).not.toContain("Ibm Carbon");
        // One list, by the name shown: "Adobe Spectrum" before "Wireframe", and a consumer's own name sorts as written.
        expect(text.indexOf("Adobe Spectrum")).toBeLessThan(text.indexOf("Wireframe"));
        expect(text.indexOf("Fantasy")).toBeLessThan(text.indexOf("Fiori"));
        expect(text.indexOf("Fiori")).toBeLessThan(text.indexOf("Fluent"));
    });
});

describe("PickerBar — DEFAULT_SIZES (§3, §5.2)", () => {
    test("is the seven-step scale, largest first", () => {
        expect(DEFAULT_SIZES).toEqual([
            "largest",
            "larger",
            "large",
            "normal",
            "small",
            "smaller",
            "smallest",
        ]);
    });
});

describe("PickerBar — composition (§4, §7.1–§7.4)", () => {
    test("§7.1 renders the root with the base class plus the consumer's class", () => {
        const { container } = renderBar({ class: "my-picker-bar" });
        const root = container.querySelector(".picker-bar");
        expect(root).toBeTruthy();
        expect(root?.classList.contains("my-picker-bar")).toBe(true);
    });

    test("§7.2 renders all five pickers, each named from `labels`", () => {
        renderBar();
        expect(screen.getByRole("button", { name: "Search this site" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Theme" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Language" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Text size" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Share" })).toBeTruthy();
    });

    test("§7.2 renders the five picker root class hooks in search, theme, locale, text-size, share order", () => {
        const { container } = renderBar();
        const roots = Array.from(container.querySelectorAll(".picker-bar > div")).map(
            (el) => el.className.split(" ")[0],
        );
        expect(roots).toEqual([
            "search-picker",
            "theme-picker",
            "locale-picker",
            "text-size-picker",
            "share-picker",
        ]);
    });

    test("§7.5 spreads extra attributes onto the root", () => {
        const { container } = renderBar({ "data-testid": "header-picker-bar" });
        expect(container.querySelector('[data-testid="header-picker-bar"]')).toBeTruthy();
    });
});

describe("PickerBar — theme-picker wiring (§5.1, §7.3, §7.6)", () => {
    test("§7.3 forwards themesUrl and uses DEFAULT_THEMES when `themes` is omitted", async () => {
        renderBar();
        await fireEvent.click(screen.getByRole("button", { name: "Theme" }));
        const options = document.querySelectorAll(".theme-picker-option");
        expect(options).toHaveLength(74);
        expect(options[0].textContent).toBe("Abyss");
        expect(options[2].textContent).toBe("Adobe Spectrum");
        expect(options[38].textContent).toBe("IBM Carbon");
        expect(options[71].textContent).toBe("Vercel");
        expect(options[73].textContent).toBe("Wireframe");
    });

    test("§7.6 an explicit `themes` prop overrides the default", async () => {
        renderBar({ themes: ["light", "dark"] });
        await fireEvent.click(screen.getByRole("button", { name: "Theme" }));
        const options = document.querySelectorAll(".theme-picker-option");
        expect(options).toHaveLength(2);
    });

    test("§7.7 `themeProps` reaches ThemePicker (storageKey persists a selection)", async () => {
        renderBar({ themeProps: { storageKey: "lily-theme" } });
        await fireEvent.click(screen.getByRole("button", { name: "Theme" }));
        const options = document.querySelectorAll(".theme-picker-option");
        await fireEvent.click(options[0]);
        expect(localStorage.getItem("lily-theme")).toBe("abyss");
    });
});

describe("PickerBar — locale-picker wiring (§5.2, §7.4)", () => {
    test("§7.4 forwards the required `locales` list", async () => {
        renderBar();
        await fireEvent.click(screen.getByRole("button", { name: "Language" }));
        const options = document.querySelectorAll(".locale-picker-option");
        expect(options).toHaveLength(LOCALES.length);
    });
});

describe("PickerBar — text-size-picker wiring (§5.3, §7.8, §7.9)", () => {
    test("§7.8 uses DEFAULT_SIZES when `sizes` is omitted, in largest-to-smallest order", async () => {
        renderBar();
        await fireEvent.click(screen.getByRole("button", { name: "Text size" }));
        const options = Array.from(document.querySelectorAll(".text-size-picker-option")).map(
            (el) => el.textContent,
        );
        expect(options).toEqual([
            "Largest",
            "Larger",
            "Large",
            "Normal",
            "Small",
            "Smaller",
            "Smallest",
        ]);
    });

    test("§7.9 defaults the initial value to 'normal'", () => {
        const { container } = renderBar();
        const hidden = container.querySelector('input[name="text-size"]') as HTMLInputElement;
        expect(hidden.value).toBe("normal");
    });

    test("§7.9 `textSizeProps.defaultValue` overrides the built-in 'normal' default", () => {
        const { container } = renderBar({
            textSizeProps: { defaultValue: "small" },
        });
        const hidden = container.querySelector('input[name="text-size"]') as HTMLInputElement;
        expect(hidden.value).toBe("small");
    });
});

describe("PickerBar — share-picker wiring (§5.4, §7.10)", () => {
    test("§7.10 forwards `shareTargets` to SharePicker's list", async () => {
        renderBar({
            shareTargets: [
                {
                    id: "email",
                    label: "Email",
                    href: (url: string) => `mailto:?body=${url}`,
                },
            ],
        });
        await fireEvent.click(screen.getByRole("button", { name: "Share" }));
        expect(screen.getByText("Email")).toBeTruthy();
    });
});

describe("PickerBar — search-picker wiring (§7.12, §7.13)", () => {
    test("§7.12 search is the first picker, with its field and ⏎ button named from `labels`", async () => {
        const { container } = renderBar();
        const first = container.querySelector(".picker-bar > div");
        expect(first?.classList.contains("search-picker")).toBe(true);
        await fireEvent.click(screen.getByRole("button", { name: "Search this site" }));
        expect(screen.getByRole("searchbox", { name: "Search terms" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Search" })).toBeTruthy();
    });

    test("§7.13 `searchProps` reaches SearchPicker (action + navigate)", async () => {
        const navigate = vi.fn();
        renderBar({ searchProps: { action: "/search", navigate } });
        await fireEvent.click(screen.getByRole("button", { name: "Search this site" }));
        const input = screen.getByRole("searchbox", { name: "Search terms" });
        await fireEvent.input(input, { target: { value: "foo" } });
        await fireEvent.submit(document.querySelector(".search-picker-form")!);
        expect(navigate).toHaveBeenCalledWith("/search?foo");
    });
});

const LINKS = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about/" },
    { label: "Contact Us", href: "/contact/" },
    { label: "Privacy Policy", href: "/privacy/" },
];

describe("PickerBar — link-picker wiring (§L1–§L4)", () => {
    test("§L1 a link picker renders FIRST when `links` and `labels.link` are given", async () => {
        const { container } = renderBar({ links: LINKS, messages: { ...LABELS, link: "Pages" } });
        const children = Array.from(container.querySelectorAll(".picker-bar > div")).map(
            (d) => d.className.split(" ")[0],
        );
        expect(children).toEqual([
            "link-picker",
            "search-picker",
            "theme-picker",
            "locale-picker",
            "text-size-picker",
            "share-picker",
        ]);
        await fireEvent.click(screen.getByRole("button", { name: "Pages" }));
        expect(
            Array.from(document.querySelectorAll(".link-picker-link")).map((a) =>
                a.textContent?.trim(),
            ),
        ).toEqual(["Home", "About Us", "Contact Us", "Privacy Policy"]);
    });

    test("§L2 no link picker without links, with empty links, or without labels.link", () => {
        for (const extra of [
            {},
            { links: [], messages: { ...LABELS, link: "Pages" } },
            { links: LINKS },
        ]) {
            const { container, unmount } = renderBar(extra);
            expect(container.querySelector(".link-picker")).toBeNull();
            expect(
                container.querySelector(".picker-bar > div")?.classList.contains("search-picker"),
            ).toBe(true);
            unmount();
        }
    });

    test("§L3 `linkProps` reaches LinkPicker (navigate)", async () => {
        const navigate = vi.fn();
        renderBar({
            links: LINKS,
            messages: { ...LABELS, link: "Pages" },
            linkProps: { navigate },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Pages" }));
        const about = document.querySelector<HTMLAnchorElement>(
            '.link-picker-link[href="/about/"]',
        )!;
        about.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }),
        );
        expect(navigate).toHaveBeenCalledWith("/about/");
    });

    test("§L4 the links are real anchors, not menu items", async () => {
        renderBar({ links: LINKS, messages: { ...LABELS, link: "Pages" } });
        await fireEvent.click(screen.getByRole("button", { name: "Pages" }));
        expect(document.querySelectorAll(".link-picker-list a[href]")).toHaveLength(4);
        expect(document.querySelector('.link-picker-list [role="menuitem"]')).toBeNull();
    });
});

describe("PickerBar — time-zone-picker wiring (§T1–§T4)", () => {
    const TZ = {
        locale: "en",
        zones: ["UTC", "Europe/London"],
        date: new Date("2026-01-15T12:00:00Z"),
    };

    test("§T1 a time-zone picker renders after the locale picker when `labels.timeZone` and `timeZoneProps.locale` are given", () => {
        const { container } = renderBar({
            messages: { ...LABELS, timeZone: "Time zone" },
            timeZoneProps: TZ,
        });
        const children = Array.from(container.querySelector(".picker-bar")!.children).map(
            (c) => c.className.split(" ")[0],
        );
        expect(children).toEqual([
            "search-picker",
            "theme-picker",
            "locale-picker",
            "time-zone-picker",
            "text-size-picker",
            "share-picker",
        ]);
        expect(
            container.querySelector(".time-zone-picker-button")!.getAttribute("aria-label"),
        ).toBe("Time zone");
    });

    test("§T2 no time-zone picker without labels.timeZone or without a locale", () => {
        for (const extra of [
            {},
            { timeZoneProps: TZ },
            { messages: { ...LABELS, timeZone: "Time zone" } },
        ]) {
            const { container, unmount } = renderBar(extra);
            expect(container.querySelector(".time-zone-picker")).toBeNull();
            unmount();
        }
    });

    test("§T3 `timeZoneProps` reaches TimeZonePicker (zones)", () => {
        const { container } = renderBar({
            messages: { ...LABELS, timeZone: "Time zone" },
            timeZoneProps: TZ,
        });
        expect(container.querySelectorAll(".time-zone-picker-option")).toHaveLength(2);
    });

    test("§T4 `textSizeProps.sizeLabels` names the sizes", () => {
        const { container } = renderBar({
            textSizeProps: { sizeLabels: { largest: "el más grande" } },
        });
        expect(container.textContent).toContain("el más grande");
    });
});

describe("PickerBar — search is optional (tasks.md P28-T7)", () => {
    test("without labels.search there is no search picker, and theme comes first", () => {
        const NO_SEARCH = {
            theme: "Theme",
            locale: "Language",
            textSize: "Text size",
            share: "Share",
        };
        renderBar({ messages: NO_SEARCH });
        expect(document.querySelector(".search-picker")).toBeNull();
        expect(
            document
                .querySelector(".picker-bar > :first-child")
                ?.classList.contains("theme-picker"),
        ).toBe(true);
    });
});
