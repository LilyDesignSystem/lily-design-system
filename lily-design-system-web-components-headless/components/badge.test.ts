import { afterEach, describe, expect, test } from "vitest";

import { Badge } from "./badge.js";

if (!customElements.get("lily-badge")) {
    customElements.define("lily-badge", Badge);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Badge", () => {
    // A live region only when asked (tasks.md P85-T5).
    test("renders a native span, not a live region, by default", () => {
        const host = render("<lily-badge>New</lily-badge>");

        const span = host.querySelector("span") as HTMLSpanElement;
        expect(span.getAttribute("role")).toBeNull();
        expect(span.textContent).toBe("New");
    });

    test("a label makes a static badge role=img; live makes it role=status", async () => {
        const host = render('<lily-badge label="3 unread messages">3</lily-badge>');
        const span = host.querySelector("span") as HTMLSpanElement;
        expect(span.getAttribute("role")).toBe("img");
        expect(span.getAttribute("aria-label")).toBe("3 unread messages");
        host.setAttribute("live", "");
        await Promise.resolve();
        expect(span.getAttribute("role")).toBe("status");
        host.setAttribute("live", "false");
        await Promise.resolve();
        expect(span.getAttribute("role")).toBe("img");
    });

    test("defaults data-type to default", () => {
        const host = render("<lily-badge>New</lily-badge>");

        expect(host.querySelector("span")!.getAttribute("data-type")).toBe("default");
    });

    test("honours an explicit type", () => {
        const host = render('<lily-badge type="success">Active</lily-badge>');

        expect(host.querySelector("span")!.getAttribute("data-type")).toBe("success");
    });

    test("uses label as an aria-label override", () => {
        const host = render('<lily-badge label="3 unread messages">3</lily-badge>');

        expect(host.querySelector("span")!.getAttribute("aria-label")).toBe("3 unread messages");
    });

    test("shows a change to its attributes after it is mounted (P50-T28)", async () => {
        document.body.innerHTML = `<lily-badge type="info">3</lily-badge>`;
        const el = document.querySelector("lily-badge")!;
        const span = el.querySelector("span.badge")!;
        el.setAttribute("type", "error");
        el.setAttribute("label", "3 errors");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.querySelector("span.badge")).toBe(span);
        expect(span.getAttribute("data-type")).toBe("error");
        expect(span.getAttribute("aria-label")).toBe("3 errors");
        expect(span.textContent).toBe("3");
        el.removeAttribute("label");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(span.hasAttribute("aria-label")).toBe(false);
    });
});

test("a label cleared to whitespace restores the static text", async () => {
    const host = render('<lily-badge label="Unread">3</lily-badge>');
    const badge = host.querySelector(".badge")!;
    host.setAttribute("label", " \u00a0");
    await Promise.resolve();
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.hasAttribute("aria-label")).toBe(false);
    expect(badge.textContent).toBe("3");
});
test("a label reference and live label follow changes on the host", async () => {
    const host = render('<lily-badge aria-labelledby="count">3</lily-badge>');
    const badge = host.querySelector(".badge")!;
    expect(badge.getAttribute("role")).toBe("img");
    host.removeAttribute("aria-labelledby");
    await Promise.resolve();
    expect(badge.hasAttribute("aria-labelledby")).toBe(false);
    host.setAttribute("live", "");
    host.setAttribute("aria-label", "New messages");
    await Promise.resolve();
    expect(badge.getAttribute("role")).toBe("status");
    expect(badge.getAttribute("aria-label")).toBe("New messages");
    host.setAttribute("label", "  未読  ");
    host.setAttribute("aria-label", "\t");
    host.setAttribute("aria-labelledby", "\u3000");
    host.setAttribute("live", "false");
    await Promise.resolve();
    expect(badge.getAttribute("role")).toBe("img");
    expect(badge.getAttribute("aria-label")).toBe("  未読  ");
    expect(badge.hasAttribute("aria-labelledby")).toBe(false);
    host.removeAttribute("label");
    await Promise.resolve();
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.hasAttribute("aria-label")).toBe(false);
    expect(badge.textContent).toBe("3");
});
