import { afterEach, describe, expect, test, vi } from "vitest";

import { Dial } from "./dial.js";

if (!customElements.get("lily-dial")) {
    customElements.define("lily-dial", Dial);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Dial", () => {
    test("carries the base class and role=slider", () => {
        const host = render('<lily-dial label="Volume"></lily-dial>');

        expect(host.className).toBe("dial");
        expect(host.getAttribute("role")).toBe("slider");
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-dial label="Volume"></lily-dial>');

        expect(host.getAttribute("aria-label")).toBe("Volume");
    });

    test("defaults value/min/max and exposes them via ARIA", () => {
        const host = render('<lily-dial label="Volume"></lily-dial>');

        expect(host.getAttribute("aria-valuenow")).toBe("0");
        expect(host.getAttribute("aria-valuemin")).toBe("0");
        expect(host.getAttribute("aria-valuemax")).toBe("100");
    });

    test("seeds value/min/max/step from attributes", () => {
        const host = render(
            '<lily-dial label="Brightness" value="30" min="10" max="90" step="5"></lily-dial>',
        ) as unknown as Dial;

        expect(host.value).toBe(30);
        expect(host.getAttribute("aria-valuemin")).toBe("10");
        expect(host.getAttribute("aria-valuemax")).toBe("90");
    });

    test("ArrowRight/ArrowUp increase, ArrowLeft/ArrowDown decrease by one step", () => {
        const host = render('<lily-dial label="Volume" value="50"></lily-dial>') as unknown as Dial;

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(host.value).toBe(51);

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        expect(host.value).toBe(50);
    });

    test("Shift+Arrow adjusts by 10 steps", () => {
        const host = render('<lily-dial label="Volume" value="50"></lily-dial>') as unknown as Dial;

        host.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowUp", shiftKey: true, bubbles: true }),
        );

        expect(host.value).toBe(60);
    });

    test("Home sets value to min, End sets value to max", () => {
        const host = render(
            '<lily-dial label="Volume" value="50" min="10" max="90"></lily-dial>',
        ) as unknown as Dial;

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
        expect(host.value).toBe(10);

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
        expect(host.value).toBe(90);
    });

    test("disabled sets tabindex=-1 and aria-disabled=true, and blocks keyboard changes", () => {
        const host = render(
            '<lily-dial label="Volume" value="50" disabled></lily-dial>',
        ) as unknown as Dial;

        expect(host.tabIndex).toBe(-1);
        expect(host.getAttribute("aria-disabled")).toBe("true");

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(host.value).toBe(50);
    });

    test("fires lily-change with the updated value on keyboard interaction", () => {
        const host = render('<lily-dial label="Volume" value="50"></lily-dial>') as unknown as Dial;
        const handler = vi.fn();
        host.addEventListener("lily-change", handler);

        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));

        expect(handler).toHaveBeenCalledTimes(1);
        const event = handler.mock.calls[0][0] as CustomEvent<{ value: number }>;
        expect(event.detail).toEqual({ value: 51 });
    });
});

describe("Dial follows its attributes (P50-T28)", () => {
    test("shows a change to label, range, value, disabled and class", () => {
        const host = render('<lily-dial label="Old" value="50"></lily-dial>');
        host.setAttribute("label", "Volume");
        host.setAttribute("class", "wide");
        host.setAttribute("max", "40");
        expect(host.className).toBe("dial wide");
        expect(host.getAttribute("aria-label")).toBe("Volume");
        expect(host.getAttribute("aria-valuemax")).toBe("40");
        expect(host.getAttribute("aria-valuenow")).toBe("40");
        host.setAttribute("value", "10");
        expect(host.getAttribute("aria-valuenow")).toBe("10");
        host.setAttribute("step", "5");
        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
        expect(host.getAttribute("aria-valuenow")).toBe("15");
        host.setAttribute("disabled", "");
        expect(host.getAttribute("aria-disabled")).toBe("true");
        expect(host.tabIndex).toBe(-1);
    });
});

describe("Dial and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        document.body.innerHTML = '<lily-dial label="L"></lily-dial>';
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".dial")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowUp",
                bubbles: true,
                cancelable: true,
                [modifier]: true,
            });
            el.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe(before);
    });
});

describe("Dial in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl, as in the other components (tasks.md P68-T2);
    // up and down do not.
    test("swaps the left and right arrows, not up and down", () => {
        const host = render('<lily-dial label="Volume" value="50"></lily-dial>') as unknown as Dial;
        (host as unknown as HTMLElement).style.direction = "rtl";
        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
        expect(host.value).toBe(51);
        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(host.value).toBe(50);
        host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
        expect(host.value).toBe(51);
    });
});

test.each([0.2, 2])(
    "the keyboard starts from the displayed bounded value for %s and preserves fractional precision",
    async (initial) => {
        const el = render(
            `<lily-dial label="Gain" value="${initial}" min="0" max="1" step="0.1"></lily-dial>`,
        );
        const press = (key: string, init: KeyboardEventInit = {}) =>
            !el.dispatchEvent(
                new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ...init }),
            );
        const start = initial === 2 ? "1" : "0.2";
        expect(el.getAttribute("aria-valuenow")).toBe(start);
        expect(press("ArrowDown", { isComposing: true })).toBe(false);
        expect(el.getAttribute("aria-valuenow")).toBe(start);
        expect(press(initial === 2 ? "ArrowDown" : "ArrowUp")).toBe(true);
        await Promise.resolve();
        expect(el.getAttribute("aria-valuenow")).toBe(initial === 2 ? "0.9" : "0.3");
    },
);

test("legacy composition and keys in inactive groups never move the dial", () => {
    const dial = render('<lily-dial label="Volume" value="20"></lily-dial>');
    const press = (keyCode: number) => {
        const event = new KeyboardEvent("keydown", {
            key: "End",
            bubbles: true,
            cancelable: true,
            keyCode,
        });
        dial.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
    };
    press(229);
    for (const attribute of ["inert", "hidden"]) {
        dial.setAttribute(attribute, "");
        press(0);
        dial.removeAttribute(attribute);
    }
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});

test("reversed limits expose only the minimum position", () => {
    const dial = render('<lily-dial label="Volume" min="12" max="5" value="7"></lily-dial>');
    expect(
        ["aria-valuemin", "aria-valuemax", "aria-valuenow"].map((a) => dial.getAttribute(a)),
    ).toEqual(["12", "12", "12"]);
});

test("an aria-disabled dial is outside the tab order and leaves keys alone", () => {
    const dial = render('<lily-dial label="Volume" value="20" aria-disabled="true"></lily-dial>');
    expect(dial.tabIndex).toBe(-1);
    const event = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true });
    dial.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});

test("removing disabled preserves a caller's separate aria-disabled state", () => {
    const dial = render('<lily-dial label="Volume" aria-disabled="true"></lily-dial>');
    dial.setAttribute("disabled", "");
    dial.removeAttribute("disabled");
    expect(dial.tabIndex).toBe(-1);
    expect(dial.getAttribute("aria-disabled")).toBe("true");
    dial.removeAttribute("aria-disabled");
    expect(dial.tabIndex).toBe(0);
    dial.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(dial.getAttribute("aria-valuenow")).toBe("100");
});

test("--dial-value is the position within the range, and the caller's style is kept", async () => {
    const dial = render(
        '<lily-dial label="Volume" value="30" min="20" max="60" style="color: red"></lily-dial>',
    );
    expect(dial.style.getPropertyValue("--dial-value")).toBe("25");
    expect(dial.style.color).toBe("red");
    dial.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );

    expect(dial.style.getPropertyValue("--dial-value")).toBe("27.5");
    expect(dial.style.color).toBe("red");
});
