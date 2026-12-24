import { afterEach, describe, expect, test } from "vitest";

import { RangeInput } from "./range-input.js";

if (!customElements.get("lily-range-input")) {
    customElements.define("lily-range-input", RangeInput);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("RangeInput", () => {
    test("renders a native input type=range", () => {
        const host = render('<lily-range-input label="Volume"></lily-range-input>');

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.type).toBe("range");
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-range-input label="Volume"></lily-range-input>');

        expect(host.querySelector("input")!.getAttribute("aria-label")).toBe("Volume");
    });

    test("defaults value to 50 and min/max/step to 0/100/1", () => {
        const host = render('<lily-range-input label="Volume"></lily-range-input>');

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.value).toBe("50");
        expect(input.min).toBe("0");
        expect(input.max).toBe("100");
        expect(input.step).toBe("1");
    });

    test("seeds min/max/step/value from attributes", () => {
        const host = render(
            '<lily-range-input label="Volume" value="5" min="1" max="10" step="1"></lily-range-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.value).toBe("5");
        expect(input.min).toBe("1");
        expect(input.max).toBe("10");
    });

    test("exposes a live value property proxying the inner input", () => {
        const host = render(
            '<lily-range-input label="Volume"></lily-range-input>',
        ) as unknown as RangeInput;
        const input = host.querySelector("input") as HTMLInputElement;

        host.value = "75";

        expect(input.value).toBe("75");
        expect(host.value).toBe("75");
    });

    test("disabled propagates to the inner input", () => {
        const host = render('<lily-range-input label="Volume" disabled></lily-range-input>');

        expect((host.querySelector("input") as HTMLInputElement).disabled).toBe(true);
    });

    test("root class hook includes the consumer's class attribute", () => {
        const host = render('<lily-range-input label="Volume" class="extra"></lily-range-input>');

        expect(host.querySelector("input")!.className).toBe("range-input extra");
    });
});

describe("RangeInput follows its attributes (P50-T28)", () => {
    test("shows a change to label, value, range, step, disabled and class", () => {
        const host = render('<lily-range-input label="Old" value="20"></lily-range-input>');
        host.setAttribute("label", "New");
        host.setAttribute("min", "10");
        host.setAttribute("max", "40");
        host.setAttribute("step", "5");
        host.setAttribute("value", "30");
        host.setAttribute("disabled", "");
        host.setAttribute("class", "wide");
        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.getAttribute("aria-label")).toBe("New");
        expect(input.min).toBe("10");
        expect(input.max).toBe("40");
        expect(input.step).toBe("5");
        expect(input.value).toBe("30");
        expect(input.disabled).toBe(true);
        expect(input.className).toBe("range-input wide");
    });
});

test("moves an edited range to the new form and name without losing its reset value", () => {
    const host = render(
        '<lily-range-input aria-label="Speed" min="100" max="200" value="150" name="speed" form="one"></lily-range-input><form id="one"></form><form id="two"></form>',
    ) as RangeInput;
    const [first, second] = document.forms;
    expect(new FormData(first).get("speed")).toBe("150");
    host.value = "175";
    host.setAttribute("form", "two");
    host.setAttribute("name", "rate");
    first.reset();
    expect(new FormData(first).has("speed")).toBe(false);
    expect(new FormData(second).get("rate")).toBe("175");
    expect(host.querySelector("input")!.getAttribute("aria-label")).toBe("Speed");
    host.setAttribute("min", "160");
    second.reset();
    expect(host.value).toBe("160");
    host.removeAttribute("form");
    host.removeAttribute("name");
    expect(host.querySelector("input")!.form).toBeNull();
    expect(host.querySelector("input")!.name).toBe("");
});

test("normalizes reversed limits and recovers the original default when the scale expands", () => {
    const host = render(
        '<lily-range-input label="Speed" min="120" max="50" value="135"></lily-range-input>',
    );
    const field = host.querySelector("input")!;
    expect([field.min, field.max, field.value]).toEqual(["120", "120", "120"]);
    host.setAttribute("max", "200");
    expect(field.value).toBe("135");
    host.setAttribute("min", "bad");
    host.setAttribute("max", "Infinity");
    host.setAttribute("value", "");
    expect([field.min, field.max, field.value]).toEqual(["0", "100", "50"]);
});
