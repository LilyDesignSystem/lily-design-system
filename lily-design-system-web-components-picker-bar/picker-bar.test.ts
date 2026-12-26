import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { PickerBar, DEFAULT_THEMES, DEFAULT_THEME_LABELS, DEFAULT_SIZES } from "./picker-bar.js";
import type { PickerBarLabels } from "./picker-bar.js";

// Ensure the custom element (and its five wrapped pickers, via
// picker-bar.ts's own imports) is registered exactly once for the suite.
if (typeof customElements !== "undefined" && !customElements.get("lily-picker-bar")) {
    customElements.define("lily-picker-bar", PickerBar);
}

const LABELS: PickerBarLabels = {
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

type MountOptions = {
    labels?: PickerBarLabels;
    themesUrl?: string;
    themes?: string[];
    locales?: string[];
    sizes?: string[];
    shareTargets?: Array<{
        id: string;
        label: string;
        href: (url: string, title: string, text: string) => string;
    }>;
    links?: Array<{ label: string; href: string }>;
    linkProps?: Record<string, unknown>;
    searchProps?: Record<string, unknown>;
    themeProps?: Record<string, unknown>;
    textSizeProps?: Record<string, unknown>;
    timeZoneProps?: Record<string, unknown>;
    class?: string;
    attrs?: Record<string, string>;
};

function mount(opts: MountOptions = {}): PickerBar {
    const el = document.createElement("lily-picker-bar") as PickerBar;
    if (opts.class) el.setAttribute("class", opts.class);
    for (const [k, v] of Object.entries(opts.attrs ?? {})) el.setAttribute(k, v);
    el.labels = opts.labels ?? LABELS;
    el.themesUrl = opts.themesUrl ?? THEMES_URL;
    if (opts.themes) el.themes = opts.themes;
    el.locales = opts.locales ?? LOCALES;
    if (opts.sizes) el.sizes = opts.sizes;
    if (opts.shareTargets) el.shareTargets = opts.shareTargets as never;
    if (opts.links) el.links = opts.links as never;
    if (opts.linkProps) el.linkProps = opts.linkProps as never;
    if (opts.searchProps) el.searchProps = opts.searchProps as never;
    if (opts.themeProps) el.themeProps = opts.themeProps as never;
    if (opts.timeZoneProps) el.timeZoneProps = opts.timeZoneProps as never;
    if (opts.textSizeProps) el.textSizeProps = opts.textSizeProps as never;
    document.body.appendChild(el);
    return el;
}

function click(el: Element): void {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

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
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
    document.documentElement.removeAttribute("data-text-size");
});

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

    test("the theme picker lists the default themes in that order", () => {
        const el = document.createElement("lily-picker-bar") as HTMLElement;
        el.setAttribute("themes-url", "/themes/");
        document.body.appendChild(el);
        const shown = [...el.querySelectorAll("li.theme-picker-option")].map((o) =>
            o.textContent?.trim(),
        );
        expect(shown).toHaveLength(74);
        expect(shown[0]).toBe("Abyss");
        expect(shown[2]).toBe("Adobe Spectrum");
        expect(shown[38]).toBe("IBM Carbon");
        expect(shown[73]).toBe("Wireframe");
        el.remove();
    });

    test("abbreviations and public bodies keep their own spelling", () => {
        expect(labelOf("ibm-carbon")).toBe("IBM Carbon");
        expect(labelOf("github-primer")).toBe("GitHub Primer");
        expect(labelOf("united-kingdom-national-health-service-england-for-patients")).toBe(
            "NHS England (patients)",
        );
        for (const slug of Object.keys(DEFAULT_THEME_LABELS))
            expect(DEFAULT_THEMES).toContain(slug);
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
        const el = mount({ class: "my-picker-bar" });
        const root = el.querySelector(".picker-bar");
        expect(root).toBeTruthy();
        expect(root?.classList.contains("my-picker-bar")).toBe(true);
    });

    test("§7.2 renders all five pickers, each named from `labels`", () => {
        const el = mount();
        // Each picker's trigger is its one button carrying aria-expanded
        // (search's ⏎ submit button, inside its closed panel, has none).
        const buttons = [...el.querySelectorAll("button[aria-expanded]")].map((b) =>
            b.getAttribute("aria-label"),
        );
        expect(buttons).toEqual(["Search this site", "Theme", "Language", "Text size", "Share"]);
    });

    test("§7.2 renders the five picker elements in search, theme, locale, text-size, share order", () => {
        const el = mount();
        const tags = [...(el.querySelector(".picker-bar")?.children ?? [])].map((n) =>
            n.tagName.toLowerCase(),
        );
        expect(tags).toEqual([
            "lily-search-picker",
            "lily-theme-picker",
            "lily-locale-picker",
            "lily-text-size-picker",
            "lily-share-picker",
        ]);
    });
});

describe("PickerBar — theme-picker wiring (§5.1, §7.3, §7.6)", () => {
    test("§7.3 forwards themesUrl and uses DEFAULT_THEMES when `themes` is omitted", () => {
        const el = mount();
        click(el.querySelector(".theme-picker-button")!);
        const options = el.querySelectorAll(".theme-picker-option");
        expect(options).toHaveLength(74);
        expect(options[0].textContent).toBe("Abyss");
        expect(options[2].textContent).toBe("Adobe Spectrum");
        expect(options[38].textContent).toBe("IBM Carbon");
        expect(options[73].textContent).toBe("Wireframe");
    });

    test("§7.6 an explicit `themes` prop overrides the default", () => {
        const el = mount({ themes: ["light", "dark"] });
        click(el.querySelector(".theme-picker-button")!);
        const options = el.querySelectorAll(".theme-picker-option");
        expect(options).toHaveLength(2);
    });

    test("§7.7 `themeProps` reaches ThemePicker (storageKey persists a selection)", () => {
        const el = mount({ themeProps: { storageKey: "lily-theme" } });
        click(el.querySelector(".theme-picker-button")!);
        const options = el.querySelectorAll(".theme-picker-option");
        click(options[0]);
        expect(localStorage.getItem("lily-theme")).toBe("abyss");
    });

    test("a consumer's own theme label wins over the default", () => {
        const el = mount({ themeProps: { themeLabels: { "sap-fiori": "Fiori" } } });
        click(el.querySelector(".theme-picker-button")!);
        const text = [...el.querySelectorAll(".theme-picker-option")].map((o) => o.textContent);
        expect(text).toContain("Fiori");
        expect(text).toContain("IBM Carbon");
        expect(text).not.toContain("SAP Fiori");
        // One list by the name shown: "Fiori" (the consumer's own label) sorts under F, "Adobe Spectrum" is third.
        expect(text[2]).toBe("Adobe Spectrum");
        expect(text.indexOf("Fantasy")).toBeLessThan(text.indexOf("Fiori"));
        expect(text.indexOf("Fiori")).toBeLessThan(text.indexOf("Fluent"));
    });
});

describe("PickerBar — locale-picker wiring (§5.2, §7.4)", () => {
    test("§7.4 forwards the required `locales` list", () => {
        const el = mount();
        click(el.querySelector(".locale-picker-button")!);
        const options = el.querySelectorAll(".locale-picker-option");
        expect(options).toHaveLength(LOCALES.length);
    });
});

describe("PickerBar — text-size-picker wiring (§5.3, §7.8, §7.9)", () => {
    test("§7.8 uses DEFAULT_SIZES when `sizes` is omitted, in largest-to-smallest order", () => {
        const el = mount();
        click(el.querySelector(".text-size-picker-button")!);
        const options = [...el.querySelectorAll(".text-size-picker-option")].map(
            (o) => o.textContent,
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
        const el = mount();
        const hidden = el.querySelector('input[name="text-size"]') as HTMLInputElement;
        expect(hidden.value).toBe("normal");
    });

    test("§7.9 `textSizeProps.defaultValue` overrides the built-in 'normal' default", () => {
        const el = mount({ textSizeProps: { defaultValue: "small" } });
        const hidden = el.querySelector('input[name="text-size"]') as HTMLInputElement;
        expect(hidden.value).toBe("small");
    });
});

describe("PickerBar — share-picker wiring (§5.4, §7.10)", () => {
    test("§7.10 forwards `shareTargets` to SharePicker's list", () => {
        const el = mount({
            shareTargets: [
                {
                    id: "email",
                    label: "Email",
                    href: (url: string) => `mailto:?body=${url}`,
                },
            ],
        });
        click(el.querySelector(".share-picker-button")!);
        const target = el.querySelector(".share-picker-target");
        expect(target?.textContent?.trim()).toBe("Email");
    });
});

describe("PickerBar — search-picker wiring (§7.12, §7.13)", () => {
    test("§7.12 search is the first picker, with its field and ⏎ button named from `labels`", () => {
        const el = mount();
        const first = el.querySelector(".picker-bar")?.firstElementChild;
        expect(first?.tagName.toLowerCase()).toBe("lily-search-picker");
        click(el.querySelector(".search-picker-button")!);
        expect(el.querySelector(".search-picker-button")!.getAttribute("aria-label")).toBe(
            "Search this site",
        );
        expect(el.querySelector(".search-picker-input")!.getAttribute("aria-label")).toBe(
            "Search terms",
        );
        expect(el.querySelector(".search-picker-submit")!.getAttribute("aria-label")).toBe(
            "Search",
        );
    });

    test("§7.13 `searchProps` reaches SearchPicker (action + navigate)", () => {
        const navigate = vi.fn();
        const el = mount({ searchProps: { action: "/search", navigate } });
        click(el.querySelector(".search-picker-button")!);
        const input = el.querySelector<HTMLInputElement>(".search-picker-input")!;
        input.value = "foo";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        el.querySelector(".search-picker-form")!.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        expect(navigate).toHaveBeenCalledWith("/search?foo");
    });
});

const LINKS = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about/" },
    { label: "Contact Us", href: "/contact/" },
    { label: "Privacy Policy", href: "/privacy/" },
];

describe("lily-picker-bar — link-picker wiring (§L1–§L4)", () => {
    test("§L1 a link picker renders FIRST when `links` and `labels.link` are given", () => {
        const el = mount({ links: LINKS, labels: { ...LABELS, link: "Pages" } });
        const tags = Array.from(el.querySelectorAll(".picker-bar > *")).map((n) =>
            n.tagName.toLowerCase(),
        );
        expect(tags).toEqual([
            "lily-link-picker",
            "lily-search-picker",
            "lily-theme-picker",
            "lily-locale-picker",
            "lily-text-size-picker",
            "lily-share-picker",
        ]);
        expect(el.linkPicker).toBeTruthy();
        expect(
            Array.from(el.querySelectorAll(".link-picker-link")).map((a) => a.textContent),
        ).toEqual(["Home", "About Us", "Contact Us", "Privacy Policy"]);
        expect(el.querySelector(".link-picker-button")!.getAttribute("aria-label")).toBe("Pages");
    });

    test("§L2 no link picker without links, with empty links, or without labels.link; it appears and disappears live", () => {
        for (const opts of [
            {},
            { links: [], labels: { ...LABELS, link: "Pages" } },
            { links: LINKS },
        ]) {
            const el = mount(opts as never);
            expect(el.querySelector("lily-link-picker")).toBeNull();
            expect(el.querySelector(".picker-bar > *")!.tagName.toLowerCase()).toBe(
                "lily-search-picker",
            );
            document.body.innerHTML = "";
        }
        const el = mount();
        el.labels = { ...LABELS, link: "Pages" };
        el.links = LINKS;
        expect(el.querySelector(".picker-bar > *")!.tagName.toLowerCase()).toBe("lily-link-picker");
        el.links = [];
        expect(el.querySelector("lily-link-picker")).toBeNull();
    });

    test("§L3 `linkProps` reaches the link picker (onNavigate)", () => {
        const onNavigate = vi.fn();
        const el = mount({
            links: LINKS,
            labels: { ...LABELS, link: "Pages" },
            linkProps: { onNavigate },
        });
        (el.querySelector(".link-picker-button") as HTMLButtonElement).click();
        el.querySelector<HTMLAnchorElement>('.link-picker-link[href="/about/"]')!.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }),
        );
        expect(onNavigate).toHaveBeenCalledWith("/about/", "/about/");
    });

    test("§L4 the links are real anchors, not menu items", () => {
        const el = mount({ links: LINKS, labels: { ...LABELS, link: "Pages" } });
        expect(el.querySelectorAll(".link-picker-list a[href]")).toHaveLength(4);
        expect(el.querySelector('.link-picker-list [role="menuitem"]')).toBeNull();
    });
});

describe("lily-picker-bar — time-zone-picker wiring (§T1–§T4)", () => {
    const TZ = {
        locale: "en",
        zones: ["UTC", "Europe/London"],
        date: new Date("2026-01-15T12:00:00Z"),
    };
    const WITH = { ...LABELS, timeZone: "Time zone" };

    test("§T1 a lily-time-zone-picker renders after the locale picker when `labels.timeZone` and `timeZoneProps.locale` are given", () => {
        const el = mount({ labels: WITH, timeZoneProps: TZ });
        const kids = Array.from(el.querySelector(".picker-bar")!.children).map((c) => c.localName);
        expect(kids).toEqual([
            "lily-search-picker",
            "lily-theme-picker",
            "lily-locale-picker",
            "lily-time-zone-picker",
            "lily-text-size-picker",
            "lily-share-picker",
        ]);
        expect(el.querySelector(".time-zone-picker-button")!.getAttribute("aria-label")).toBe(
            "Time zone",
        );
    });

    test("§T2 no time-zone picker without labels.timeZone or without a locale", () => {
        for (const extra of [{}, { timeZoneProps: TZ }, { labels: WITH }]) {
            document.body.innerHTML = "";
            expect(mount(extra).querySelector("lily-time-zone-picker")).toBeNull();
        }
    });

    test("§T3 `timeZoneProps` reaches the time-zone picker (zones), also when set after mount", () => {
        const el = mount({ labels: WITH });
        expect(el.querySelector("lily-time-zone-picker")).toBeNull();
        el.timeZoneProps = TZ as never;
        expect(el.querySelectorAll(".time-zone-picker-option")).toHaveLength(2);
    });

    test("§T4 `textSizeProps.sizeLabels` names the sizes", () => {
        const el = mount({ textSizeProps: { sizeLabels: { largest: "el más grande" } } });
        expect(el.textContent).toContain("el más grande");
    });
});

describe("PickerBar — search is optional (tasks.md P28-T7)", () => {
    test("without labels.search there is no search picker, and theme comes first", () => {
        const el = mount({
            labels: {
                theme: "Theme",
                locale: "Language",
                textSize: "Text size",
                share: "Share",
            } as never,
        });
        const tags = [...(el.querySelector(".picker-bar")?.children ?? [])].map((n) =>
            n.tagName.toLowerCase(),
        );
        expect(tags).not.toContain("lily-search-picker");
        expect(tags[0]).toBe("lily-theme-picker");
    });
});

describe("updates to a mounted picker bar", () => {
    test.each(["class", "themes-url", "themes", "locales", "sizes"])(
        "changing %s keeps the active share control mounted and focused",
        (attribute) => {
            const bar = mount();
            const trigger = bar.querySelector<HTMLButtonElement>(".share-picker-button")!;
            trigger.focus();
            const values: Record<string, string> = {
                class: "compact",
                "themes-url": "/other.css",
                themes: "light, dark",
                locales: "es, fr",
                sizes: "small, normal, large",
            };
            bar.setAttribute(attribute, values[attribute]);
            expect(bar.querySelector(".share-picker-button")).toBe(trigger);
            expect(document.activeElement).toBe(trigger);
            bar.removeAttribute(attribute);
            expect(document.activeElement).toBe(trigger);
        },
    );

    test("CSV lists trim whitespace, omit empty entries and restore defaults on removal", () => {
        const bar = mount();
        bar.setAttribute("themes", " light , , dark ");
        bar.setAttribute("locales", " es , , fr ");
        bar.setAttribute("sizes", "small,, normal, large");
        expect(bar.themes).toEqual(["light", "dark"]);
        expect(bar.locales).toEqual(["es", "fr"]);
        expect(bar.sizes).toEqual(["small", "normal", "large"]);
        bar.removeAttribute("themes");
        bar.removeAttribute("locales");
        bar.removeAttribute("sizes");
        expect(bar.themes).toEqual(DEFAULT_THEMES);
        expect(bar.locales).toEqual([]);
        expect(bar.sizes).toEqual(DEFAULT_SIZES);
    });

    test("reassigning the same lists leaves focus in an unrelated control", () => {
        const bar = mount({ themes: ["dark"], sizes: ["normal"] });
        const trigger = bar.querySelector<HTMLButtonElement>(".share-picker-button")!;
        trigger.focus();
        bar.themes = [...bar.themes];
        bar.locales = [...bar.locales];
        bar.sizes = [...bar.sizes];
        expect(document.activeElement).toBe(trigger);
    });
});

test("list snapshots are independent and empty theme and size lists restore the defaults", () => {
    const bar = mount({ themes: ["dark"], sizes: ["small"], links: LINKS });
    bar.links.pop();
    bar.themes.push("light");
    bar.locales.pop();
    bar.sizes.pop();
    expect(bar.links).toEqual(LINKS);
    expect(bar.themes).toEqual(["dark"]);
    expect(bar.locales).toEqual(LOCALES);
    expect(bar.sizes).toEqual(["small"]);
    bar.themes = [];
    bar.sizes = [];
    expect(bar.querySelector("lily-theme-picker")).toHaveProperty("themes", DEFAULT_THEMES);
    expect(bar.querySelector("lily-text-size-picker")).toHaveProperty("sizes", DEFAULT_SIZES);
});

test("live picker options reach each child, including optional links and time zones", () => {
    const bar = mount({ labels: { ...LABELS, link: "Pages", timeZone: "Time zone" } });
    const onNavigate = vi.fn();
    bar.links = LINKS;
    bar.linkProps = { onNavigate };
    bar.searchProps = { action: "/results" };
    bar.themeProps = { storageKey: "example-theme" };
    bar.localeProps = { storageKey: "example-language" };
    bar.timeZoneProps = { locale: "en", zones: ["UTC"] };
    bar.textSizeProps = { defaultValue: "small" };
    bar.shareProps = { url: "https://example.org/" };
    bar.shareTargets = [
        { id: "email", label: "Email", href: (url: string) => "mailto:?body=" + url },
    ];
    expect(bar.labels.link).toBe("Pages");
    expect(bar.linkPicker?.onNavigate).toBe(bar.linkProps.onNavigate);
    const search = bar.querySelector("lily-search-picker");
    expect(search).toHaveProperty("action", bar.searchProps.action);
    expect(bar.querySelector("lily-theme-picker")).toHaveProperty(
        "storageKey",
        bar.themeProps.storageKey,
    );
    expect(bar.querySelector("lily-locale-picker")).toHaveProperty(
        "storageKey",
        bar.localeProps.storageKey,
    );
    const timeZone = bar.querySelector("lily-time-zone-picker");
    expect(timeZone).toHaveProperty("zones", bar.timeZoneProps.zones);
    expect(bar.querySelector("lily-text-size-picker")).toHaveProperty(
        "defaultValue",
        bar.textSizeProps.defaultValue,
    );
    expect(bar.querySelector("lily-share-picker")).toHaveProperty("url", bar.shareProps.url);
    expect(bar.querySelector("lily-share-picker")).toHaveProperty("targets", bar.shareTargets);
});
