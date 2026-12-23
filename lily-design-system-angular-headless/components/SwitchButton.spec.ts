import { describe, expect, test } from "vitest";
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { SwitchButton } from "./SwitchButton";

describe("SwitchButton", () => {
    test("renders the button root with the base class", () => {
        const fixture = TestBed.createComponent(SwitchButton);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.switch-button");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(SwitchButton);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.switch-button");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });
});

describe("SwitchButton — switch semantics", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(SwitchButton);
        for (const [k, v] of Object.entries({ label: "Dark mode", ...inputs }))
            fixture.componentRef.setInput(k, v);
        fixture.detectChanges();
        return {
            fixture,
            button: fixture.nativeElement.querySelector("button") as HTMLButtonElement,
        };
    }

    test("is a button with role=switch, a name and aria-checked=false by default", () => {
        const { button } = create();
        expect(button.getAttribute("type")).toBe("button");
        expect(button.getAttribute("role")).toBe("switch");
        expect(button.getAttribute("aria-label")).toBe("Dark mode");
        expect(button.getAttribute("aria-checked")).toBe("false");
    });

    test("click toggles aria-checked and the bound model", () => {
        const { fixture, button } = create();
        button.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.checked()).toBe(true);
        expect(button.getAttribute("aria-checked")).toBe("true");
        button.click();
        fixture.detectChanges();
        expect(button.getAttribute("aria-checked")).toBe("false");
    });

    test("a disabled switch cannot be toggled", () => {
        const { fixture, button } = create({ disabled: true });
        expect(button.disabled).toBe(true);
        button.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.checked()).toBe(false);
    });

    test("is natively keyboard-operable: a real <button>, in the tab order", () => {
        const { button } = create();
        expect(button.tagName).toBe("BUTTON");
        expect(button.tabIndex).toBe(0);
    });
});

// P96-T45: with a name, the switch is a form field, as a checkbox is.
@Component({
    standalone: true,
    imports: [SwitchButton],
    template: `<form>
        <lily-switch-button label="Reminders" name="reminders" [value]="value()" [disabled]="disabled()" [(checked)]="on" />
    </form>`,
})
class SwitchInForm {
    readonly value = signal("yes");
    readonly disabled = signal(false);
    on = false;
}

describe("SwitchButton as a form field (P96-T45)", () => {
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

    test("sends name=value while on and nothing while off or disabled", async () => {
        const fixture = TestBed.createComponent(SwitchInForm);
        fixture.detectChanges();
        await fixture.whenStable();
        const form = fixture.nativeElement.querySelector("form") as HTMLFormElement;
        expect(new FormData(form).get("reminders")).toBeNull();
        (form.querySelector('[role="switch"]') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(new FormData(form).get("reminders")).toBe("yes");
        fixture.componentInstance.disabled.set(true);
        fixture.detectChanges();
        expect(new FormData(form).get("reminders")).toBeNull();
    });

    test("the value defaults to on, and a form reset puts the switch back to its first state", async () => {
        const fixture = TestBed.createComponent(SwitchInForm);
        fixture.componentInstance.value.set("on");
        fixture.detectChanges();
        await fixture.whenStable();
        const form = fixture.nativeElement.querySelector("form") as HTMLFormElement;
        const sw = form.querySelector('[role="switch"]') as HTMLButtonElement;
        sw.click();
        fixture.detectChanges();
        expect(new FormData(form).get("reminders")).toBe("on");
        form.reset();
        await settle();
        fixture.detectChanges();
        expect(sw.getAttribute("aria-checked")).toBe("false");
        expect(fixture.componentInstance.on).toBe(false);
        expect(new FormData(form).get("reminders")).toBeNull();
    });

    test("without a name there is no form field inside the button", () => {
        const fixture = TestBed.createComponent(SwitchButton);
        fixture.componentRef.setInput("label", "Reminders");
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector("button input")).toBeNull();
    });
});

test("a toggle in the reset task starts from the restored state and survives the timer", async () => {
    const fixture = TestBed.createComponent(SwitchInForm);
    fixture.detectChanges();
    await fixture.whenStable();
    const form = fixture.nativeElement.querySelector("form") as HTMLFormElement;
    const sw = form.querySelector("button")!;
    const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
    };
    try {
        sw.click();
        await settle();
        expect(sw.getAttribute("aria-checked")).toBe("true");
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        sw.click();
        await settle();
        expect(sw.getAttribute("aria-checked")).toBe("true");
        expect(new FormData(form).get("reminders")).toBe("yes");
        form.reset();
        await settle();
        expect(new FormData(form).get("reminders")).toBeNull();
    } finally {
        fixture.destroy();
    }
});
