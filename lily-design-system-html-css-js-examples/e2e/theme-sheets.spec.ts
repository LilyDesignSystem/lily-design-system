import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { sheets } from "../../lily-design-system-themes/sheets.js";

// P22-T13: components.css with a small {theme}/theme.css draws exactly what the full theme draws, and a theme.css also applies
// to one section of a page. The files are built here as the themes package builds them, and served at /sheets/.
const themes = join(__dirname, "..", "..", "themes");
const read = (slug: string) => readFileSync(join(themes, slug + ".css"), "utf-8");
const shared = JSON.parse(readFileSync(join(themes, "shared", "themes.json"), "utf-8"));
const files: Map<string, string> = sheets(read, shared);

async function load(
    page: Page,
    path: string,
    hrefs: string[],
    theme: string | null,
): Promise<void> {
    await page.route("**/sheets/**", (route) => {
        const body = files.get(new URL(route.request().url()).pathname.replace("/sheets/", ""));
        return body
            ? route.fulfill({ contentType: "text/css", body })
            : route.fulfill({ status: 404, body: "" });
    });
    await page.goto(path, { waitUntil: "load" });
    await use(page, hrefs, theme);
}

async function use(page: Page, hrefs: string[], theme: string | null): Promise<void> {
    await page.evaluate(
        async ({ hrefs, theme }) => {
            for (const old of document.querySelectorAll('link[rel="stylesheet"], style'))
                old.remove();
            for (const href of hrefs)
                await new Promise<void>((resolve, reject) => {
                    const link = document.createElement("link");
                    link.rel = "stylesheet";
                    link.href = href;
                    link.onload = () => resolve();
                    link.onerror = () => reject(new Error(href));
                    document.head.append(link);
                });
            const still = document.createElement("style");
            still.textContent =
                "*, *::before, *::after { animation: none !important; transition: none !important; }";
            document.head.append(still);
            if (theme === null) document.documentElement.removeAttribute("data-theme");
            else document.documentElement.setAttribute("data-theme", theme);
        },
        { hrefs, theme },
    );
}

// Every standard property of every element and its ::before and ::after, one line each.
async function look(page: Page): Promise<string[]> {
    return page.evaluate(() => {
        const body = getComputedStyle(document.body);
        const out = [
            "focus-ring",
            "font-body",
            "font-body-latin",
            "link",
            "link-visited",
            "brand",
            "border",
        ].map((n) => n + ":" + body.getPropertyValue("--lily-" + n).replace(/\s+/g, " "));
        [...document.body.querySelectorAll("*"), document.body].forEach((el, i) => {
            for (const pseudo of [null, "::before", "::after"]) {
                const style = getComputedStyle(el, pseudo);
                if (pseudo && style.content === "none") continue;
                let line = i + " " + el.tagName + "." + el.className + (pseudo ?? "");
                for (const p of style)
                    if (!p.startsWith("--")) line += ";" + p + ":" + style.getPropertyValue(p);
                out.push(line);
            }
        });
        return out;
    });
}

for (const theme of process.env.LILY_ALL_THEMES
    ? Object.keys(shared.themes)
    : [
          "light",
          "dark",
          "acid",
          "italy-designers-italia",
          "united-kingdom-national-health-service-scotland-for-patients",
      ])
    for (const path of ["/dashboard.html", "/contact-form.html"])
        test(`${theme}: the shared sheet draws ${path} as the full theme does`, async ({
            page,
        }) => {
            await load(page, path, [`/themes/${theme}.css`], theme);
            const full = await look(page);
            await use(page, ["/sheets/components.css", `/sheets/${theme}/theme.css`], theme);
            const split = await look(page);
            expect(full.length).toBeGreaterThan(50);
            expect(split.filter((line, i) => line !== full[i])).toEqual([]);
            // Loaded the other way round, and with no data-theme, it is the same.
            await use(page, [`/sheets/${theme}/theme.css`, "/sheets/components.css"], null);
            const reversed = await look(page);
            expect(reversed.filter((line, i) => line !== full[i])).toEqual([]);
        });

test("two themes side by side on one page", async ({ page }) => {
    const all = ["components", "light/theme", "dark/theme", "acid/theme"].map(
        (f) => `/sheets/${f}.css`,
    );
    await load(page, "/contact-form.html", all, "acid");
    const seen = await page.evaluate(() => {
        document.body.insertAdjacentHTML(
            "beforeend",
            ["light", "dark"]
                .map(
                    (t) =>
                        `<section id="${t}" data-theme="${t}"><p>Text</p><button class="button" type="button">Save</button><a class="action-link" href="/">Home</a><input class="text-input" aria-label="Name"></section>`,
                )
                .join(""),
        );
        return Object.fromEntries(
            ["light", "dark"].map((t) => {
                const at = (s: string) => getComputedStyle(document.querySelector("#" + t + s)!);
                return [
                    t,
                    {
                        scheme: at("").colorScheme,
                        page: at("").backgroundColor,
                        text: at(" p").color,
                        button: at(" button").backgroundColor,
                        link: at(" a").color,
                        field: at(" input").backgroundColor,
                        ring: at(" p").getPropertyValue("--lily-focus-ring"),
                    },
                ];
            }),
        );
    });
    // Each section looks as it does on a page of its own theme, not as the acid page around it.
    for (const theme of ["light", "dark"]) {
        await use(page, all, theme);
        const alone = await page.evaluate((t) => {
            const section = document.querySelector("#" + t)!;
            section.removeAttribute("data-theme");
            (section as HTMLElement).style.color = "var(--lily-text)";
            const at = (s: string) => getComputedStyle(section.querySelector(s)!);
            return {
                scheme: getComputedStyle(section).colorScheme,
                text: at("p").color,
                button: at("button").backgroundColor,
                link: at("a").color,
                field: at("input").backgroundColor,
                ring: at("p").getPropertyValue("--lily-focus-ring"),
            };
        }, theme);
        expect(seen[theme]).toMatchObject(alone);
    }
    expect(seen.light.scheme).toBe("light");
    expect(seen.dark.scheme).toBe("dark");
    expect(seen.light.page).not.toBe(seen.dark.page);
    expect(seen.light.text).not.toBe(seen.dark.text);
});

test("the page's own CSS still wins, and an unknown theme keeps the default", async ({ page }) => {
    await load(
        page,
        "/contact-form.html",
        ["/sheets/components.css", "/sheets/light/theme.css"],
        "no-such-theme",
    );
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
        "light",
    );
    await page.addStyleTag({ content: ":root { --color-base-100: rgb(1, 2, 3); }" });
    expect(
        await page.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue("--lily-surface").trim(),
        ),
    ).toBe("rgb(1, 2, 3)");
});
