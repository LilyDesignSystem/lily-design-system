import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";

import { Button } from "./button.js";

if (!customElements.get("lily-button")) {
    customElements.define("lily-button", Button);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Button", () => {
    test("renders as a native button", () => {
        const host = render("<lily-button>Click me</lily-button>");

        const button = host.querySelector("button.button") as HTMLButtonElement;
        expect(button).toBeTruthy();
        expect(button.textContent).toBe("Click me");
    });

    test("defaults to type button", () => {
        const host = render("<lily-button>Click</lily-button>");

        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.type).toBe("button");
    });

    test("accepts submit type", () => {
        const host = render('<lily-button type="submit">Submit</lily-button>');

        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.type).toBe("submit");
    });

    test("can be disabled", () => {
        const host = render("<lily-button disabled>Disabled</lily-button>");

        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.disabled).toBe(true);
    });

    test("renders aria-pressed only when the pressed attribute is present", () => {
        const withPressed = render('<lily-button pressed="true">A</lily-button>');
        const withoutPressed = render("<lily-button>B</lily-button>");

        expect(withPressed.querySelector("button")!.getAttribute("aria-pressed")).toBe("true");
        expect(withoutPressed.querySelector("button")!.hasAttribute("aria-pressed")).toBe(false);
    });

    test("renders aria-pressed=false when pressed=false", () => {
        const host = render('<lily-button pressed="false">A</lily-button>');

        expect(host.querySelector("button")!.getAttribute("aria-pressed")).toBe("false");
    });

    test("uses the label attribute as aria-label", () => {
        const host = render(
            '<lily-button label="Close dialog"><span aria-hidden="true">x</span></lily-button>',
        );

        expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Close dialog");
    });

    test("root class hook includes the consumer's class attribute", () => {
        const host = render('<lily-button class="my-class">Click</lily-button>');

        expect(host.querySelector("button")!.className).toBe("button my-class");
    });

    test("passes through rest attributes to the inner button", () => {
        const host = render('<lily-button data-testid="save-button">Save</lily-button>');

        expect(host.querySelector("button")!.getAttribute("data-testid")).toBe("save-button");
    });

    test("handles click events dispatched on the inner button", () => {
        const host = render("<lily-button>Click</lily-button>");
        const button = host.querySelector("button") as HTMLButtonElement;
        let clicked = false;
        button.addEventListener("click", () => {
            clicked = true;
        });

        button.click();

        expect(clicked).toBe(true);
    });

    test("keeps a pending button focused while a consumer guard ignores a second click", () => {
        const host = render(
            '<lily-button aria-busy="true" aria-disabled="true">Saving</lily-button>',
        );
        const button = host.querySelector("button") as HTMLButtonElement;
        let pending = false;
        let starts = 0;
        button.addEventListener("click", () => {
            if (pending) return;
            pending = true;
            starts += 1;
        });

        button.focus();
        button.click();
        button.click();

        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-busy")).toBe("true");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        expect(document.activeElement).toBe(button);
        expect(starts).toBe(1);
    });

    test("is idempotent if connectedCallback runs more than once", () => {
        const host = render("<lily-button>Click</lily-button>");
        const instance = host as unknown as Button;

        instance.connectedCallback();

        expect(host.querySelectorAll("button.button").length).toBe(1);
    });

    // P96-T38: a theme's staff density (P96-T6) reads data-density on the <button> itself.
    test("passes data-density through to the inner button", () => {
        const host = render('<lily-button data-density="more">Save</lily-button>');

        expect(host.querySelector("button")!.getAttribute("data-density")).toBe("more");
    });
});

describe("disabled-focusable (tasks.md P85-T15, P96-T35)", () => {
    test("stays focusable: aria-disabled, never the native disabled", () => {
        const host = render("<lily-button disabled disabled-focusable>Publish</lily-button>");
        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        expect(button.hasAttribute("disabled-focusable")).toBe(false);
        button.focus();
        expect(document.activeElement).toBe(button);
    });

    test("a click does nothing: listeners on the host and the button never hear it", () => {
        const host = render("<lily-button disabled disabled-focusable>Publish</lily-button>");
        const button = host.querySelector("button") as HTMLButtonElement;
        const onHost = vi.fn();
        const onButton = vi.fn();
        host.addEventListener("click", onHost);
        button.addEventListener("click", onButton);
        button.focus();
        button.click();
        expect(onHost).not.toHaveBeenCalled();
        expect(onButton).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(button);
    });

    test("a submit button does not submit its form", () => {
        document.body.innerHTML =
            '<form><lily-button type="submit" disabled disabled-focusable>Send</lily-button></form>';
        const form = document.querySelector("form")!;
        const submit = vi.fn((event: Event) => event.preventDefault());
        form.addEventListener("submit", submit);
        (document.querySelector("button") as HTMLButtonElement).click();
        expect(submit).not.toHaveBeenCalled();
    });

    test("it only modifies disabled: without disabled the button is ordinary, and it follows disabled back", () => {
        const host = render("<lily-button disabled disabled-focusable>Publish</lily-button>");
        const button = host.querySelector("button") as HTMLButtonElement;
        const onHost = vi.fn();
        host.addEventListener("click", onHost);
        host.removeAttribute("disabled");
        expect(button.hasAttribute("aria-disabled")).toBe(false);
        expect(button.disabled).toBe(false);
        button.click();
        expect(onHost).toHaveBeenCalledOnce();
        host.setAttribute("disabled", "");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        expect(button.disabled).toBe(false);
    });

    test("without it a disabled button is natively disabled", () => {
        const host = render("<lily-button disabled>Publish</lily-button>");
        const button = host.querySelector("button") as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        expect(button.hasAttribute("aria-disabled")).toBe(false);
    });
});
