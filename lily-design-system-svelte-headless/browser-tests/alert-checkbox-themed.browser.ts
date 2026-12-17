// Alert layout and checkbox sizes in every reference theme (the Roadmaps trackers, 2026-12-17; tasks.md P96-T8, P96-T9).
//
// Alert: the shared "Alert layout" section finds an optional icon, heading, dismiss button and actions by their classes
// (.alert-icon, .alert-heading, .alert-dismiss, .alert-actions) and puts every other child in the message column. At
// 320px a long Welsh error moves its Retry action under the message; beside a wide one it stays beside; an alert
// without actions leaves no gap for them; a bare text node after the heading stays in the message column.
//
// Checkbox: the shared "Checkbox sizes" section draws the browser's own checkbox, so a checked one looks different
// from an unchecked one (the inputs baseline once removed its chrome, tick included), also disabled and under forced
// colours, and data-density picks a 24px box (data-density="high") or a 40px one (data-density="low"; P96-T34 renamed
// "compact" and "comfortable").
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { cdp, page, server, userEvent } from "vitest/browser";
import Alert from "../components/Alert/Alert.svelte";

const chromium = server.browser === "chromium";
const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();
// The themes whose colours bin/check-theme --contrast gates, and the two DHCW themes the trackers use.
const gated = [
    "light",
    "dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
].map((slug) => names.find((n) => n.endsWith(`/${slug}.css`))!);

const heading = "Methu cadw’r map ffordd";
const message =
    "Nid oedd modd cadw’r map ffordd oherwydd nad yw’r gwasanaeth ar gael ar hyn o bryd. Rhowch gynnig arall arni " +
    "mewn ychydig funudau, neu cysylltwch â’r ddesg gymorth os yw’r broblem yn parhau.";

let style: HTMLStyleElement | undefined;
let mounted: Record<string, unknown> | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
});

function theme(path: string) {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
}

// A box wrapping the alert, as wide as the column it sits in.
function column(width: string): HTMLElement {
    const box = document.createElement("div");
    box.lang = "cy";
    box.style.inlineSize = width;
    document.body.append(box);
    return box;
}

function alertMarkup({ actions = true, dismiss = true } = {}): string {
    return (
        '<div class="alert" data-type="error" role="alert" aria-live="assertive" aria-atomic="true">' +
        '<svg class="alert-icon" aria-hidden="true" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" /></svg>' +
        `<h2 class="alert-heading">${heading}</h2>` +
        `<p id="message">${message}</p>` +
        (actions
            ? '<div class="alert-actions"><button class="button" type="button">Rhowch gynnig arall</button></div>'
            : "") +
        (dismiss ? '<button class="alert-dismiss" type="button" aria-label="Cau">×</button>' : "") +
        "</div>"
    );
}

function parts(box: HTMLElement) {
    const alert = box.querySelector<HTMLElement>(".alert")!;
    const rect = (selector: string) =>
        alert.querySelector<HTMLElement>(selector)?.getBoundingClientRect();
    return {
        alert,
        box: alert.getBoundingClientRect(),
        icon: rect(".alert-icon"),
        heading: rect(".alert-heading"),
        message: rect("#message")!,
        actions: rect(".alert-actions"),
        dismiss: rect(".alert-dismiss"),
    };
}

// The alert's content box: inside its border and padding.
function content(alert: HTMLElement) {
    const r = alert.getBoundingClientRect();
    const s = getComputedStyle(alert);
    return {
        left: r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft),
        right: r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight),
    };
}

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

describe("alert layout", () => {
    test.each(names)(
        "%s: at 320px the actions sit under a long Welsh message, inside the alert",
        (path) => {
            theme(path);
            const box = column("320px");
            box.innerHTML = alertMarkup();
            const { alert, icon, heading: h, message: m, actions: a, dismiss: d } = parts(box);
            expect(a!.top, "the actions start below the message").toBeGreaterThanOrEqual(
                m.bottom - 1,
            );
            expect(
                Math.abs(a!.left - m.left),
                "the actions line up with the message",
            ).toBeLessThanOrEqual(1);
            expect(
                Math.abs(h!.left - m.left),
                "the heading lines up with the message",
            ).toBeLessThanOrEqual(1);
            expect(icon!.right, "the icon is before the message").toBeLessThanOrEqual(m.left);
            expect(d!.left, "the dismiss button is after the message").toBeGreaterThanOrEqual(
                m.right,
            );
            expect(alert.scrollWidth, "nothing overflows the alert").toBeLessThanOrEqual(
                alert.clientWidth,
            );
            expect(alert.getBoundingClientRect().right).toBeLessThanOrEqual(
                box.getBoundingClientRect().right + 0.5,
            );
        },
    );

    test.each(names)("%s: in a wide column the actions sit beside the message", (path) => {
        theme(path);
        const box = column("48rem");
        box.innerHTML = alertMarkup();
        const { message: m, actions: a, dismiss: d } = parts(box);
        expect(a!.left, "the actions are after the message").toBeGreaterThanOrEqual(m.right - 0.5);
        expect(a!.top, "the actions are beside the message, not under it").toBeLessThan(m.bottom);
        expect(d!.left, "the dismiss button comes last").toBeGreaterThanOrEqual(a!.right - 0.5);
    });

    test.each(names)("%s: without actions the message takes their room, leaving no gap", (path) => {
        theme(path);
        const box = column("48rem");
        box.innerHTML = alertMarkup({ actions: false, dismiss: false });
        const { alert, message: m } = parts(box);
        expect(
            Math.abs(content(alert).right - m.right),
            "the message reaches the alert's end",
        ).toBeLessThanOrEqual(1);
    });

    test.each(gated)(
        "%s: Svelte Alert's heading, message and actions, at 320px and wide",
        (path) => {
            theme(path);
            for (const width of ["320px", "48rem"]) {
                const box = column(width);
                mounted = mount(Alert, {
                    target: box,
                    props: {
                        type: "error",
                        heading,
                        headingLevel: 2,
                        children: createRawSnippet(() => ({
                            render: () => `<p id="message">${message}</p>`,
                        })),
                        actions: createRawSnippet(() => ({
                            render: () =>
                                '<button class="button" type="button">Rhowch gynnig arall</button>',
                        })),
                    },
                });
                flushSync();
                const { heading: h, message: m, actions: a } = parts(box);
                expect(Math.abs(h!.left - m.left)).toBeLessThanOrEqual(1);
                if (width === "320px") expect(a!.top).toBeGreaterThanOrEqual(m.bottom - 1);
                else expect(a!.left).toBeGreaterThanOrEqual(m.right - 0.5);
                unmount(mounted);
                mounted = undefined;
                box.remove();
            }
        },
    );

    // What Alert renders for heading="…" with plain text children: <p><strong>…</strong></p>, then a text node.
    test.each(gated)("%s: a bare text message stays in the message column", (path) => {
        theme(path);
        for (const width of ["320px", "48rem"]) {
            const box = column(width);
            box.innerHTML =
                '<div class="alert" data-type="error" role="alert">' +
                '<svg class="alert-icon" aria-hidden="true" viewBox="0 0 16 16"></svg>' +
                `<p><strong>${heading}</strong></p>${message}` +
                '<div class="alert-actions"><button class="button" type="button">Rhowch gynnig arall</button></div>' +
                '<button class="alert-dismiss" type="button" aria-label="Cau">×</button></div>';
            const alert = box.querySelector<HTMLElement>(".alert")!;
            const strong = alert.querySelector("p")!.getBoundingClientRect();
            const range = document.createRange();
            range.selectNode(alert.querySelector("p")!.nextSibling!);
            const text = range.getBoundingClientRect();
            expect(
                Math.abs(text.left - strong.left),
                `${width}: the text lines up with the heading`,
            ).toBeLessThanOrEqual(1);
            expect(text.top, `${width}: the text is under the heading`).toBeGreaterThanOrEqual(
                strong.bottom - 1,
            );
            box.remove();
        }
    });
});

describe("checkbox sizes", () => {
    function checkboxes(markup: string) {
        document.body.innerHTML = markup;
        return (id: string) => document.getElementById(id)!.getBoundingClientRect();
    }

    test.each(names)("%s: the checkbox is the browser's own, so its tick is drawn", (path) => {
        theme(path);
        document.body.innerHTML =
            '<input class="checkbox-input" type="checkbox" aria-label="Dewis" checked disabled>';
        expect(getComputedStyle(document.querySelector("input")!).appearance).toBe("auto");
    });

    test.each(names)(
        '%s: data-density="high" picks a 24px box and data-density="low" a 40px one',
        (path) => {
            theme(path);
            const size = checkboxes(
                '<input class="checkbox-input" type="checkbox" id="standard" aria-label="Safonol">' +
                    '<div data-density="high"><input class="checkbox-input" type="checkbox" id="compact" aria-label="Cryno"></div>' +
                    '<div data-density="low"><input class="checkbox-input" type="checkbox" id="comfortable" aria-label="Cyfforddus">' +
                    '<div data-density="high"><input class="checkbox-input" type="checkbox" id="nested" aria-label="Cryno"></div></div>',
            );
            // 1.5rem and 2.5rem: 24px and 40px at the browser's default size (a practitioner theme's root is smaller).
            // Under a coarse pointer the 44px floor wins; the test machine's pointer is fine.
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
            // Never below 24px (WCAG 2.5.8), also at a practitioner theme's smaller root.
            expect(size("compact").width).toBeCloseTo(Math.max(24, 1.5 * rem), 0);
            expect(size("compact").height).toBeCloseTo(Math.max(24, 1.5 * rem), 0);
            expect(size("comfortable").width).toBeCloseTo(2.5 * rem, 0);
            expect(size("comfortable").height).toBeCloseTo(2.5 * rem, 0);
            expect(size("nested").width, "the nearest data-density wins").toBeCloseTo(
                Math.max(24, 1.5 * rem),
                0,
            );
            expect(size("standard").width, "the theme's own size outside a scope").toBeLessThan(
                Math.max(24, 1.5 * rem),
            );
        },
    );

    // A checked box and an unchecked one, drawn: they must differ, also when both are disabled.
    async function drawnDifferently(): Promise<[boolean, boolean]> {
        document.body.innerHTML =
            '<div data-density="low" style="display: flex; gap: 8px; padding: 8px">' +
            '<input class="checkbox-input" type="checkbox" id="on" aria-label="Ymlaen" checked>' +
            '<input class="checkbox-input" type="checkbox" id="off" aria-label="I ffwrdd">' +
            '<input class="checkbox-input" type="checkbox" id="on-disabled" aria-label="Ymlaen" checked disabled>' +
            '<input class="checkbox-input" type="checkbox" id="off-disabled" aria-label="I ffwrdd" disabled></div>';
        const shot = async (id: string) =>
            page.screenshot({ element: document.getElementById(id)!, save: false });
        const [on, off, onDisabled, offDisabled] = await Promise.all(
            ["on", "off", "on-disabled", "off-disabled"].map(shot),
        );
        return [on !== off, onDisabled !== offDisabled];
    }

    test.each(gated)(
        "%s: a checked box looks different from an unchecked one, disabled too",
        async (path) => {
            theme(path);
            const [enabled, disabled] = await drawnDifferently();
            expect(enabled, "checked and unchecked differ").toBe(true);
            expect(disabled, "disabled checked and disabled unchecked differ").toBe(true);
        },
    );

    describe("under forced colours", () => {
        beforeAll(async () => {
            if (chromium)
                await cdp().send("Emulation.setEmulatedMedia", {
                    features: [{ name: "forced-colors", value: "active" }],
                });
        });
        afterAll(async () => {
            if (chromium) await cdp().send("Emulation.setEmulatedMedia", { features: [] });
        });

        test.skipIf(!chromium).each(gated)(
            "%s: the tick and the focus ring are drawn",
            async (path) => {
                expect(matchMedia("(forced-colors: active)").matches).toBe(true);
                theme(path);
                const [enabled, disabled] = await drawnDifferently();
                expect(enabled, "checked and unchecked differ").toBe(true);
                expect(disabled, "disabled checked and disabled unchecked differ").toBe(true);
                const box = document.getElementById("off")!;
                await userEvent.keyboard("{Shift}");
                box.focus();
                expect(box.matches(":focus-visible")).toBe(true);
                const s = getComputedStyle(box);
                expect(s.outlineStyle).not.toBe("none");
                expect(parseFloat(s.outlineWidth)).toBeGreaterThanOrEqual(2);
            },
        );
    });
});
