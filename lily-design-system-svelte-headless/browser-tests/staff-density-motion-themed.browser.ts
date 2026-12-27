// Staff density and component motion in every reference theme (the Roadmaps trackers, 2026-12-17; tasks.md P96-T6,
// P96-T7).
//
// Staff density: data-density="high" (P96-T34; "compact" until then, now its deprecated alias) opts a region into DHCW's
// mobile type scale at every width (body 16/24, the largest heading 32/38, small 14/20, as rem with unitless line
// heights) and 40px standard actions, with a 32px compact action beside them (a button that itself carries
// data-density="high"). Outside the scope nothing changes, and under a coarse pointer, or inside
// data-target-size="enhanced", the 44px floor still wins. The other levels: density-target-size-themed.browser.ts.
//
// Motion: --lily-duration-disclosure, -dialog and -loading in every theme. A dialog and a details panel fade in as they
// open; under reduced motion they are fully shown at once, and a preference that changes during a fade cancels it.
import { afterEach, describe, expect, test } from "vitest";
import { cdp, server } from "vitest/browser";

const chromium = server.browser === "chromium";
const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();
const gated = [
    "light",
    "dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
].map((slug) => names.find((n) => n.endsWith(`/${slug}.css`))!);

let style: HTMLStyleElement | undefined;
afterEach(async () => {
    style?.remove();
    document.body.innerHTML = "";
    delete document.documentElement.dataset.motion;
    if (chromium) {
        await cdp().send("Emulation.setEmulatedMedia", { features: [] });
        await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
    }
});

function theme(css: string) {
    style?.remove();
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
}

// The theme without the shared section that starts with the given banner title: what the theme was before it.
function without(css: string, title: string): string {
    const start = css.lastIndexOf("/* ====", css.indexOf(title));
    const end = css.indexOf("/* ====", start + 7);
    return css.slice(0, start) + (end < 0 ? "" : css.slice(end));
}

async function emulate(name: string, value: string) {
    await cdp().send("Emulation.setEmulatedMedia", { features: [{ name, value }] });
}

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const px = (el: Element, property: "fontSize" | "lineHeight") =>
    parseFloat(getComputedStyle(el)[property]);
const height = (id: string) => document.getElementById(id)!.getBoundingClientRect().height;

const staffMarkup =
    '<div lang="cy" data-density="high" id="staff">' +
    '<h1 id="h1">Golygydd mapiau trywydd</h1>' +
    '<p id="p">Newidiadau sy’n aros i’w cyhoeddi</p>' +
    '<p><small id="small">Cadwyd 2 funud yn ôl</small></p>' +
    '<button class="button" type="button" id="standard">Cyhoeddi</button>' +
    '<button class="button" type="button" id="compact" data-density="high">Mwy</button>' +
    '<div data-target-size="enhanced"><button class="button" type="button" id="touch">Cyhoeddi</button></div>' +
    "</div>" +
    '<p id="public-p">Gwasanaeth cyhoeddus</p>' +
    '<button class="button" type="button" id="public">Dechrau nawr</button>';

describe("staff density", () => {
    test.each(names)(
        "%s: body 16/24, largest heading 32/38 and small 14/20, relative to the root",
        (path) => {
            theme(themes[path]);
            document.body.innerHTML = staffMarkup;
            const r = rem();
            const p = document.getElementById("p")!;
            const h1 = document.getElementById("h1")!;
            const small = document.getElementById("small")!;
            expect(px(p, "fontSize")).toBeCloseTo(r, 1);
            expect(px(p, "lineHeight")).toBeCloseTo(1.5 * r, 1);
            expect(px(h1, "fontSize")).toBeCloseTo(2 * r, 1);
            expect(px(h1, "lineHeight")).toBeCloseTo((38 / 16) * r, 1);
            expect(px(small, "fontSize")).toBeCloseTo(0.875 * r, 1);
            expect(px(small, "lineHeight")).toBeCloseTo(1.25 * r, 1);
        },
    );

    test.each(names)("%s: a 32px compact action beside a 40px standard one", (path) => {
        theme(themes[path]);
        document.body.innerHTML = staffMarkup;
        const r = rem();
        expect(height("standard"), "standard: 2.5rem").toBeCloseTo(2.5 * r, 0);
        expect(height("compact"), "compact: 2rem").toBeCloseTo(2 * r, 0);
        expect(height("touch"), "data-target-size=enhanced: 44px").toBeGreaterThanOrEqual(44);
    });

    test.each(names)("%s: outside the scope every size is the theme's own", (path) => {
        theme(without(themes[path], "Staff density —"));
        document.body.innerHTML = staffMarkup;
        const before = {
            p: px(document.getElementById("public-p")!, "fontSize"),
            line: px(document.getElementById("public-p")!, "lineHeight"),
            button: height("public"),
        };
        theme(themes[path]);
        expect(px(document.getElementById("public-p")!, "fontSize")).toBe(before.p);
        expect(px(document.getElementById("public-p")!, "lineHeight")).toBe(before.line);
        expect(height("public")).toBe(before.button);
    });

    test.skipIf(!chromium).each(gated)(
        "%s: under a coarse pointer no action is below 44px",
        async (path) => {
            // Touch emulation makes the primary pointer coarse; Emulation.setEmulatedMedia cannot.
            await cdp().send("Emulation.setTouchEmulationEnabled", {
                enabled: true,
                maxTouchPoints: 1,
            });
            expect(matchMedia("(pointer: coarse)").matches).toBe(true);
            theme(themes[path]);
            document.body.innerHTML = staffMarkup;
            expect(height("compact")).toBeGreaterThanOrEqual(44);
            expect(height("standard")).toBeGreaterThanOrEqual(44);
        },
    );
});

const durations = [
    "--lily-duration-disclosure",
    "--lily-duration-dialog",
    "--lily-duration-loading",
];
const read = (token: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(token).trim();
// The element's own animations: a focused button inside a dialog runs its own focus-ring transition.
const running = (el: Element) => el.getAnimations().filter((a) => a.playState === "running");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
// Chromium reports no transition on ::details-content through getAnimations(), so the panel's opacity is read instead.
const panel = (el: HTMLDetailsElement) => Number(getComputedStyle(el, "::details-content").opacity);
const frame = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

describe("component motion", () => {
    test.each(names)("%s: the duration tokens, 0s under data-motion=reduce", (path) => {
        theme(themes[path]);
        for (const token of durations) expect(read(token), token).toMatch(/^(?!0m?s$)[0-9.]+m?s$/);
        document.documentElement.dataset.motion = "reduce";
        for (const token of durations) expect(read(token), token).toBe("0s");
    });

    test.skipIf(!chromium).each(names)("%s: 0s under prefers-reduced-motion", async (path) => {
        await emulate("prefers-reduced-motion", "reduce");
        theme(themes[path]);
        for (const token of durations) expect(read(token), token).toBe("0s");
    });

    function dialog(): HTMLDialogElement {
        document.body.innerHTML =
            '<button type="button" id="opener">Agor</button>' +
            '<dialog class="dialog" aria-labelledby="title"><h2 id="title">Cadw newidiadau?</h2>' +
            '<button type="button">Cau</button></dialog>';
        return document.querySelector("dialog")!;
    }

    test.each(gated)("%s: a dialog fades in, then is fully shown", async (path) => {
        theme(themes[path]);
        const d = dialog();
        d.showModal();
        expect(Number(getComputedStyle(d).opacity), "starts faded").toBeLessThan(1);
        expect(running(d).length).toBeGreaterThan(0);
        await Promise.all(d.getAnimations().map((a) => a.finished));
        expect(getComputedStyle(d).opacity).toBe("1");
        d.close();
        expect(running(d), "closing is immediate").toHaveLength(0);
    });

    test.each(gated)("%s: under data-motion=reduce a dialog is shown at once", (path) => {
        document.documentElement.dataset.motion = "reduce";
        theme(themes[path]);
        const d = dialog();
        d.showModal();
        expect(getComputedStyle(d).opacity).toBe("1");
        expect(running(d)).toHaveLength(0);
    });

    test.skipIf(!chromium).each(gated)(
        "%s: under prefers-reduced-motion a dialog is shown at once",
        async (path) => {
            await emulate("prefers-reduced-motion", "reduce");
            theme(themes[path]);
            const d = dialog();
            d.showModal();
            expect(getComputedStyle(d).opacity).toBe("1");
            expect(running(d)).toHaveLength(0);
        },
    );

    test.each(gated)(
        "%s: a preference change during the fade lands the dialog at once",
        async (path) => {
            theme(themes[path]);
            const d = dialog();
            d.showModal();
            expect(Number(getComputedStyle(d).opacity)).toBeLessThan(1);
            document.documentElement.dataset.motion = "reduce";
            await frame();
            expect(getComputedStyle(d).opacity, "not left invisible").toBe("1");
            expect(running(d)).toHaveLength(0);
        },
    );

    const detailsContent = () => CSS.supports("selector(::details-content)");

    function details(): HTMLDetailsElement {
        document.body.innerHTML =
            '<details class="details"><summary>Pam mae angen hwn?</summary><p>Er mwyn cadw’r map yn gyfredol.</p></details>';
        return document.querySelector("details")!;
    }

    test.each(gated)(
        "%s: a details panel fades in as it opens, and closes at once",
        async (path) => {
            if (!detailsContent()) return;
            theme(themes[path]);
            const el = details();
            panel(el);
            // A long fade is still running whenever this looks; a set wait against the real one can end before its first frame.
            // Firefox shows the panel at once: the fade is progressive enhancement.
            el.style.setProperty("--lily-duration-disclosure", "60s");
            el.open = true;
            await frame();
            if (chromium) expect(panel(el), "a fade runs").toBeLessThan(1);
            el.open = false;
            el.style.removeProperty("--lily-duration-disclosure");
            await frame();
            el.open = true;
            await expect.poll(() => panel(el), { message: "the fade ends" }).toBe(1);
            el.open = false;
            expect(
                el.querySelector("p")!.checkVisibility(),
                "closing is immediate: no fade out",
            ).toBe(false);
        },
    );

    test.each(gated)(
        "%s: under data-motion=reduce a details panel is shown at once",
        async (path) => {
            if (!detailsContent()) return;
            document.documentElement.dataset.motion = "reduce";
            theme(themes[path]);
            const el = details();
            panel(el);
            el.open = true;
            await frame();
            expect(panel(el)).toBe(1);
        },
    );

    test.each(gated)(
        "%s: a preference change during the panel's fade lands it at once",
        async (path) => {
            if (!detailsContent()) return;
            theme(themes[path]);
            const el = details();
            panel(el);
            el.open = true;
            await sleep(30);
            if (chromium) expect(panel(el), "mid-fade").toBeLessThan(1);
            document.documentElement.dataset.motion = "reduce";
            await frame();
            expect(panel(el), "not left half shown").toBe(1);
        },
    );

    test.each(gated)(
        "%s: a spinner and a skeleton read the loading duration and stop when reduced",
        async (path) => {
            theme(themes[path]);
            document.body.innerHTML =
                '<div class="loading" role="status" aria-label="Wrthi’n llwytho"></div><div class="skeleton"></div>';
            const spinner = document.querySelector(".loading")!;
            // The turning ring is the spinner's ::before, so the words beside it stay still (tasks.md P92-T3b).
            const ring = () => getComputedStyle(spinner, "::before").animationDuration;
            const turning = () =>
                spinner.getAnimations({ subtree: true }).filter((a) => a.playState === "running");
            const skeleton = document.querySelector(".skeleton")!;
            expect(ring()).toBe("0.8s");
            expect(getComputedStyle(skeleton).animationDuration).toBe("1.4s");
            document.documentElement.style.setProperty("--lily-duration-loading", "1s");
            expect(ring(), "one token retimes both").toBe("1s");
            expect(getComputedStyle(skeleton).animationDuration).toBe("1.75s");
            document.documentElement.style.removeProperty("--lily-duration-loading");
            expect(turning().length).toBeGreaterThan(0);
            document.documentElement.dataset.motion = "reduce";
            await frame();
            // A loaded CI runner can take more than one frame to restyle; the animations must still stop, so poll
            // briefly rather than read once (it failed once each in two runs on 2026-12-17, both times in one theme).
            await expect
                .poll(() => turning().length, {
                    message: "no travelling arc",
                    timeout: 1000,
                })
                .toBe(0);
            await expect
                .poll(() => running(skeleton).length, {
                    message: "no moving shimmer",
                    timeout: 1000,
                })
                .toBe(0);
            expect(spinner.getAttribute("role"), "the status stays").toBe("status");
        },
    );
});
