// Button density variables (the Roadmaps audit, 2026-12-16): a scope sets a denser or roomier button without forking
// the theme. Loads the real light theme.
import { afterEach, expect, test } from "vitest";
import css from "../../themes/light.css?raw";

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

test("a scope's --lily-button-* variables size its buttons; without them the theme's values hold", () => {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    document.body.innerHTML = `
        <div style="font-size: 16px">
            <button class="button" id="plain" type="button">Save</button>
            <div style="--lily-button-min-height: 3rem; --lily-button-padding-block: 0.75rem; --lily-button-padding-inline: 2rem; --lily-button-font-size: 1.25rem">
                <button class="button" id="roomy" type="button">Save</button>
            </div>
        </div>`;
    const plain = getComputedStyle(document.getElementById("plain")!);
    const roomy = getComputedStyle(document.getElementById("roomy")!);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(parseFloat(plain.minHeight)).toBeCloseTo(2.5 * rem);
    expect(parseFloat(plain.paddingInlineStart)).toBeCloseTo(1 * rem);
    expect(parseFloat(roomy.minHeight)).toBeCloseTo(3 * rem);
    expect(parseFloat(roomy.paddingBlockStart)).toBeCloseTo(0.75 * rem);
    expect(parseFloat(roomy.paddingInlineStart)).toBeCloseTo(2 * rem);
    expect(parseFloat(roomy.fontSize)).toBeCloseTo(1.25 * rem);
    expect(parseFloat(plain.fontSize)).toBeCloseTo(16);
});
