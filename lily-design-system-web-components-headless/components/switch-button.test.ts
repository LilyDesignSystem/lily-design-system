import { afterEach, describe, expect, test } from "vitest";

import { SwitchButton } from "./switch-button.js";

if (!customElements.get("lily-switch-button")) {
    customElements.define("lily-switch-button", SwitchButton);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("SwitchButton", () => {
    test("renders role=switch", () => {
        const host = render('<lily-switch-button label="Dark mode"></lily-switch-button>');

        expect(host.querySelector("button")!.getAttribute("role")).toBe("switch");
    });

    test("defaults aria-checked to false", () => {
        const host = render('<lily-switch-button label="Dark mode"></lily-switch-button>');

        expect(host.querySelector("button")!.getAttribute("aria-checked")).toBe("false");
    });

    test("reflects the checked attribute (not pressed)", () => {
        const host = render('<lily-switch-button label="Dark mode" checked></lily-switch-button>');

        expect(host.querySelector("button")!.getAttribute("aria-checked")).toBe("true");
    });

    test("toggles checked and dispatches lily-change with {checked} on click", () => {
        const host = render('<lily-switch-button label="Dark mode"></lily-switch-button>');
        const button = host.querySelector("button") as HTMLButtonElement;
        let detail: { checked: boolean } | undefined;
        host.addEventListener("lily-change", (event) => {
            detail = (event as CustomEvent<{ checked: boolean }>).detail;
        });

        button.click();

        expect(host.hasAttribute("checked")).toBe(true);
        expect(detail).toEqual({ checked: true });
    });

    test("does not toggle when disabled", () => {
        const host = render('<lily-switch-button label="Dark mode" disabled></lily-switch-button>');
        const button = host.querySelector("button") as HTMLButtonElement;

        button.click();

        expect(host.hasAttribute("checked")).toBe(false);
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-switch-button label="Dark mode"></lily-switch-button>');

        expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Dark mode");
    });
});

// jsdom has no form-associated custom elements, so ElementInternals is stood in for: what the element sends is what it
// last gave setFormValue. A real browser's FormData reads the same value.
const sent = new WeakMap<Element, unknown>();
const realAttachInternals = HTMLElement.prototype.attachInternals;
function fakeInternals(): void {
    HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
        return {
            setFormValue: (value: unknown) => sent.set(this, value),
        } as unknown as ElementInternals;
    };
}
function realInternals(): void {
    HTMLElement.prototype.attachInternals = realAttachInternals;
}

// P96-T45: with a name, the switch is a form field (ElementInternals), as a checkbox is.
describe("SwitchButton as a form field (P96-T45)", () => {
    afterEach(realInternals);

    test("is form-associated and sends name=value only while on and enabled", () => {
        fakeInternals();
        expect((SwitchButton as unknown as { formAssociated: boolean }).formAssociated).toBe(true);
        const host = render(
            '<lily-switch-button label="Reminders" name="reminders" value="yes"></lily-switch-button>',
        );
        const button = host.querySelector("button")!;
        expect(button.hasAttribute("name")).toBe(false);
        expect(button.hasAttribute("value")).toBe(false);
        expect(sent.get(host)).toBeNull();
        button.click();
        expect(sent.get(host)).toBe("yes");
        host.setAttribute("disabled", "");
        expect(sent.get(host)).toBeNull();
        host.removeAttribute("disabled");
        (host as SwitchButton).formDisabledCallback(true);
        expect(button.disabled).toBe(true);
        expect(sent.get(host)).toBeNull();
        (host as SwitchButton).formDisabledCallback(false);
        expect(sent.get(host)).toBe("yes");
    });

    test("the value defaults to on; no name sends nothing", () => {
        fakeInternals();
        const named = render(
            '<lily-switch-button label="Reminders" name="reminders" checked></lily-switch-button>',
        );
        expect(sent.get(named)).toBe("on");
        const plain = render('<lily-switch-button label="Reminders" checked></lily-switch-button>');
        expect(sent.get(plain)).toBeNull();
    });

    test("a form reset puts the switch back to the state it had when it first connected", () => {
        fakeInternals();
        const host = render(
            '<lily-switch-button label="Reminders" name="reminders" checked></lily-switch-button>',
        );
        host.querySelector("button")!.click();
        expect(sent.get(host)).toBeNull();
        (host as SwitchButton).formResetCallback();
        expect(host.hasAttribute("checked")).toBe(true);
        expect(sent.get(host)).toBe("on");
    });
});

test("a cancelled click or a disabled fieldset cannot toggle the switch", () => {
    const host = render(
        '<lily-switch-button label="Reminders" name="r"></lily-switch-button>',
    ) as SwitchButton;
    const button = host.querySelector("button")!;
    let changes = 0;
    host.addEventListener("lily-change", () => changes++);
    button.addEventListener("click", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    button.click();
    host.formDisabledCallback(true);
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(changes).toBe(0);
    host.formDisabledCallback(false);
    host.formResetCallback();
    button.click();
    expect(changes).toBe(1);
    expect(button.getAttribute("aria-checked")).toBe("true");
});
