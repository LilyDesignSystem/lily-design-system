import { afterEach, describe, expect, test, vi } from "vitest";

import { SliderButton } from "./slider-button.js";

if (!customElements.get("lily-slider-button")) {
    customElements.define("lily-slider-button", SliderButton);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("SliderButton", () => {
    test("renders a native button with role=slider", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm">Slide to confirm</lily-slider-button>',
        );

        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.className).toBe("slider-button");
        expect(button.getAttribute("role")).toBe("slider");
        expect(button.type).toBe("button");
    });

    test("uses label as the accessible name", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm">Slide</lily-slider-button>',
        );

        expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Slide to confirm");
    });

    test("defaults aria-valuenow to 0 with min 0 and max 100", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm">Slide</lily-slider-button>',
        );

        const button = host.querySelector("button")!;
        expect(button.getAttribute("aria-valuenow")).toBe("0");
        expect(button.getAttribute("aria-valuemin")).toBe("0");
        expect(button.getAttribute("aria-valuemax")).toBe("100");
    });

    test("disabled propagates to the native button", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm" disabled>Slide</lily-slider-button>',
        );

        expect((host.querySelector("button") as HTMLButtonElement).disabled).toBe(true);
    });

    test("ArrowRight increases the value, and reaching 100 fires lily-confirm", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm">Slide</lily-slider-button>',
        );
        const button = host.querySelector("button") as HTMLButtonElement;
        const handler = vi.fn();
        host.addEventListener("lily-confirm", handler);

        for (let i = 0; i < 10; i++) {
            button.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
            );
        }

        expect(button.getAttribute("aria-valuenow")).toBe("100");
        expect(handler).toHaveBeenCalledTimes(1);
    });

    test("Enter activates immediately", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm">Slide</lily-slider-button>',
        );
        const button = host.querySelector("button") as HTMLButtonElement;
        const handler = vi.fn();
        host.addEventListener("lily-confirm", handler);

        button.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

        expect(button.getAttribute("aria-valuenow")).toBe("100");
        expect(handler).toHaveBeenCalled();
    });

    test("clicking activates immediately", () => {
        const host = render(
            '<lily-slider-button label="Slide to confirm">Slide</lily-slider-button>',
        );
        const handler = vi.fn();
        host.addEventListener("lily-confirm", handler);

        (host.querySelector("button") as HTMLButtonElement).click();

        expect(handler).toHaveBeenCalled();
    });
});

describe("SliderButton follows its attributes (P50-T28)", () => {
    test("shows a change to label, disabled and class", () => {
        const host = render('<lily-slider-button label="Old">Slide</lily-slider-button>');
        host.setAttribute("label", "New");
        host.setAttribute("disabled", "");
        host.setAttribute("class", "wide");
        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.getAttribute("aria-label")).toBe("New");
        expect(button.disabled).toBe(true);
        expect(button.className).toBe("slider-button wide");
        host.removeAttribute("disabled");
        expect(button.disabled).toBe(false);
    });
});

describe("SliderButton in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", () => {
        const fire = (el: Element, key: string) =>
            el.dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        document.body.innerHTML = '<lily-slider-button label="Confirm"></lily-slider-button>';
        const el = document.querySelector("button") as HTMLElement;
        el.style.direction = "rtl";
        const start = Number(el.getAttribute("aria-valuenow"));
        fire(el, "ArrowLeft");
        const left = Number(el.getAttribute("aria-valuenow"));
        expect(left).toBeGreaterThan(start);
        fire(el, "ArrowRight");
        expect(Number(el.getAttribute("aria-valuenow"))).toBe(start);
    });
});

describe("SliderButton and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        document.body.innerHTML = '<lily-slider-button label="L"></lily-slider-button>';
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".slider-button")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowRight",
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

test("repeated, composing and handled keys cannot confirm and Escape cancels partial progress", () => {
    const host = render('<lily-slider-button label="Confirm"></lily-slider-button>');
    const button = host.querySelector("button")!;
    let count = 0;
    host.addEventListener("lily-confirm", () => count++);
    for (const init of [{ repeat: true }, { isComposing: true }, { keyCode: 229 }, {}]) {
        const event = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        if (!Object.keys(init).length) event.preventDefault();
        button.dispatchEvent(event);
    }
    expect(count).toBe(0);
    button.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }),
    );
    expect(button.getAttribute("aria-valuenow")).toBe("10");
    button.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(button.getAttribute("aria-valuenow")).toBe("0");
    button.dispatchEvent(
        new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }),
    );
    expect(count).toBe(1);
});

test("the completed thumb starts a fresh gesture and a disabled host blocks clicks and keys", () => {
    const host = render(
        '<lily-slider-button label="Confirm" aria-disabled="true"></lily-slider-button>',
    );
    const button = host.querySelector("button")!;
    const confirm = vi.fn();
    const press = (key: string) =>
        button.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
        );
    host.addEventListener("lily-confirm", confirm);
    button.click();
    press("Enter");
    expect(confirm).not.toHaveBeenCalled();
    host.removeAttribute("aria-disabled");
    press("Enter");
    expect(button.getAttribute("aria-valuenow")).toBe("100");
    press("ArrowRight");
    expect(confirm).toHaveBeenCalledOnce();
    expect(button.getAttribute("aria-valuenow")).toBe("10");
    host.setAttribute("disabled", "");
    press("End");
    expect(button.getAttribute("aria-valuenow")).toBe("0");
    expect(confirm).toHaveBeenCalledOnce();
});
