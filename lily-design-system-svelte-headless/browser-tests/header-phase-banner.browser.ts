// The inverse header and the neutral phase banner (the Roadmaps audit, 2026-12-16), against the real light theme.
import { afterEach, expect, test } from "vitest";
import css from "../../themes/light.css?raw";

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

function load(html: string) {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    document.body.innerHTML = html;
}

test("an inverse header is three variables; its links take the header link colour", () => {
    load(`
        <header class="header" id="plain"><a class="action-link" href="/">Home</a></header>
        <header class="header" id="inverse" style="--lily-header-background: rgb(0, 94, 184); --lily-header-color: rgb(255, 255, 255); --lily-header-link-color: rgb(255, 255, 254)">
            <span>Service</span><a class="link-x" href="/" style="color: var(--lily-link)">Home</a>
        </header>`);
    const inverse = document.getElementById("inverse")!;
    expect(getComputedStyle(inverse).backgroundColor).toBe("rgb(0, 94, 184)");
    expect(getComputedStyle(inverse).color).toBe("rgb(255, 255, 255)");
    expect(getComputedStyle(inverse.querySelector("a")!).color).toBe("rgb(255, 255, 254)");
    const plain = document.getElementById("plain")!;
    expect(getComputedStyle(plain).backgroundColor).not.toBe("rgb(0, 94, 184)");
    expect(getComputedStyle(plain).getPropertyValue("--lily-link").trim()).not.toBe("");
});

test("a phase banner is neutral: no warning tint or rail", () => {
    load(
        `<div class="phase-banner" id="phase">Beta</div><div class="warning-callout" id="warn">Careful</div>`,
    );
    const phase = getComputedStyle(document.getElementById("phase")!);
    const warn = getComputedStyle(document.getElementById("warn")!);
    expect(phase.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(parseFloat(phase.borderInlineStartWidth)).toBe(0);
    expect(warn.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
});
