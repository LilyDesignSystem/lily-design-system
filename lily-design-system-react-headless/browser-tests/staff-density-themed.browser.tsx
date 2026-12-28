// Staff density with the React components (tasks.md P96-T6, P96-T38), the React port of the themed cases in the Svelte
// catalog's browser-tests/staff-density-motion-themed.browser.ts. Button must carry the consumer's data-density to its
// <button>, so data-density="high" on a region gives 40px standard actions, a 32px compact one (a Button that itself
// carries data-density="high") and the staff type scale, while data-target-size="enhanced" keeps the 44px floor. The
// Svelte test checks every theme's rules; this one checks what React renders, in the light, dark and DHCW themes.
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, test } from "vitest";
import Button from "../components/Button";

const themes = import.meta.glob(
    [
        "../../themes/light.css",
        "../../themes/dark.css",
        "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css",
        "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css",
    ],
    { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

let root: Root | undefined;
let style: HTMLStyleElement | undefined;
afterEach(() => {
    root?.unmount();
    style?.remove();
    document.body.innerHTML = "";
});

function show(css: string) {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    const host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    flushSync(() =>
        root!.render(
            <>
                <div
                    lang="cy"
                    data-density="high"
                >
                    <p id="p">Newidiadau sy’n aros i’w cyhoeddi</p>
                    <Button id="standard">Cyhoeddi</Button>
                    <Button
                        id="compact"
                        data-density="high"
                    >
                        Mwy
                    </Button>
                    <div data-target-size="enhanced">
                        <Button id="touch">Cyhoeddi</Button>
                    </div>
                </div>
                <Button id="public">Dechrau nawr</Button>
            </>,
        ),
    );
}

const element = (id: string) => document.getElementById(id)!;
const height = (id: string) => element(id).getBoundingClientRect().height;

describe("staff density with React's Button", () => {
    test("the themes are loaded", () => expect(Object.keys(themes)).toHaveLength(4));

    test.each(Object.keys(themes).sort())(
        "%s: 40px standard, 32px compact, 44px for the enhanced target size",
        (path) => {
            show(themes[path]);
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
            expect(element("compact").getAttribute("data-density")).toBe("high");
            expect(height("standard")).toBeCloseTo(2.5 * rem, 0);
            expect(height("compact")).toBeCloseTo(2 * rem, 0);
            expect(height("touch")).toBeGreaterThanOrEqual(44);
            expect(parseFloat(getComputedStyle(element("p")).lineHeight)).toBeCloseTo(1.5 * rem, 1);
        },
    );
});
