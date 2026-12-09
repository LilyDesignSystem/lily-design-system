import { afterEach, describe, expect, test, vi } from "vitest";

import { CookieBanner } from "./cookie-banner.js";

if (!customElements.get("lily-cookie-banner")) {
    customElements.define("lily-cookie-banner", CookieBanner);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function make(attrs = "") {
    document.body.innerHTML = `<lily-cookie-banner class="extra" label="Cookies on Example" accept-label="Accept additional cookies" reject-label="Reject additional cookies" ${attrs}><p>May we use analytics cookies?</p><p accepted>You accepted.</p><p rejected>You rejected.</p></lily-cookie-banner>`;
    const host = document.querySelector<CookieBanner>("lily-cookie-banner")!;
    const text = (t: string) =>
        [...document.querySelectorAll("p")].find((p) => p.textContent === t)!;
    const button = (name: string) =>
        [...document.querySelectorAll("button")].find((b) => b.textContent === name)!;
    return { host, text, button, section: document.querySelector("section")! };
}
const shown = (el: Element) => !el.closest("[hidden]");

describe("CookieBanner", () => {
    test("is a region named by its label, with two buttons of equal weight and nothing chosen", () => {
        const { section, text, button } = make('data-x="1"');
        expect(section.className).toBe("cookie-banner extra");
        expect(section.getAttribute("aria-label")).toBe("Cookies on Example");
        expect(section.getAttribute("data-x")).toBe("1");
        expect(section.hasAttribute("data-decision")).toBe(false);
        expect(button("Accept additional cookies").type).toBe("button");
        expect(button("Reject additional cookies").type).toBe("button");
        expect(shown(text("May we use analytics cookies?"))).toBe(true);
        expect(shown(text("You accepted."))).toBe(false);
        expect(shown(text("You rejected."))).toBe(false);
        expect(section.querySelector<HTMLElement>(".cookie-banner-hide")!.hidden).toBe(true);
    });

    for (const [name, decision, message] of [
        ["Accept additional cookies", "accepted", "You accepted."],
        ["Reject additional cookies", "rejected", "You rejected."],
    ] as const) {
        test(`choosing "${name}" records ${decision}, then shows and focuses its confirmation`, () => {
            const { host, section, text, button } = make();
            const onDecision = vi.fn();
            const event = vi.fn();
            host.onDecision = onDecision;
            host.addEventListener("decision", (e) => event((e as CustomEvent).detail));
            button(name).click();
            expect(onDecision).toHaveBeenCalledWith(decision);
            expect(event).toHaveBeenCalledWith(decision);
            expect(host.getAttribute("decision")).toBe(decision);
            expect(section.getAttribute("data-decision")).toBe(decision);
            expect(shown(text("May we use analytics cookies?"))).toBe(false);
            expect(shown(text(message))).toBe(true);
            expect(document.activeElement).toBe(
                section.querySelector(`.cookie-banner-${decision}`),
            );
        });
    }

    test("a decision given from outside shows its confirmation; an unknown one shows the question", () => {
        const { host, text } = make('decision="rejected"');
        expect(shown(text("You rejected."))).toBe(true);
        expect(shown(text("May we use analytics cookies?"))).toBe(false);
        host.setAttribute("decision", "maybe");
        expect(shown(text("May we use analytics cookies?"))).toBe(true);
    });

    test("hide-label gives a hide button after a choice, which hides the banner", () => {
        const { host, section, button } = make('hide-label="Hide this message"');
        const hide = section.querySelector<HTMLButtonElement>(".cookie-banner-hide")!;
        expect(hide.hidden).toBe(true);
        button("Accept additional cookies").click();
        expect(hide.hidden).toBe(false);
        hide.click();
        expect(host.hasAttribute("hidden")).toBe(true);
        expect(section.hidden).toBe(true);
    });

    test("reconnecting keeps one section", () => {
        const { host } = make();
        document.body.append(host);
        expect(host.querySelectorAll("section")).toHaveLength(1);
    });
});
