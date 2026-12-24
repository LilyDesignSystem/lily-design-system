import { afterEach, describe, expect, test } from "vitest";

import { AngleSliderRangeInput } from "./angle-slider-range-input.js";

if (!customElements.get("lily-angle-slider-range-input")) {
    customElements.define("lily-angle-slider-range-input", AngleSliderRangeInput);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("AngleSliderRangeInput", () => {
    test("renders a native input type=range with the base class", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation"></lily-angle-slider-range-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.type).toBe("range");
        expect(input.classList.contains("angle-slider-range-input")).toBe(true);
    });

    test("uses label as the accessible name", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation"></lily-angle-slider-range-input>',
        );

        expect(host.querySelector("input")!.getAttribute("aria-label")).toBe("Rotation");
    });

    test("defaults min, max, step, and value", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation"></lily-angle-slider-range-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.min).toBe("0");
        expect(input.max).toBe("360");
        expect(input.step).toBe("1");
        expect(input.value).toBe("0");
    });

    test("min, max, step, and value attributes override the defaults", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation" min="10" max="180" step="15" value="90"></lily-angle-slider-range-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.min).toBe("10");
        expect(input.max).toBe("180");
        expect(input.step).toBe("15");
        expect(input.value).toBe("90");
    });

    test("sets aria-valuemin, aria-valuemax, aria-valuenow, and a suffixed aria-valuetext", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation" value="90"></lily-angle-slider-range-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.getAttribute("aria-valuemin")).toBe("0");
        expect(input.getAttribute("aria-valuemax")).toBe("360");
        expect(input.getAttribute("aria-valuenow")).toBe("90");
        expect(input.getAttribute("aria-valuetext")).toBe("90°");
    });

    test("value-text-suffix overrides the degree symbol", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation" value="90" value-text-suffix=" degrees"></lily-angle-slider-range-input>',
        );

        expect(host.querySelector("input")!.getAttribute("aria-valuetext")).toBe("90 degrees");
    });

    test("updates aria-valuetext live on input events", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation"></lily-angle-slider-range-input>',
        );
        const input = host.querySelector("input") as HTMLInputElement;

        input.value = "45";
        input.dispatchEvent(new Event("input"));

        expect(input.getAttribute("aria-valuetext")).toBe("45°");
        expect(input.getAttribute("aria-valuenow")).toBe("45");
    });

    test("exposes a live numeric value property proxying the inner input", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation"></lily-angle-slider-range-input>',
        ) as unknown as AngleSliderRangeInput;
        const input = host.querySelector("input") as HTMLInputElement;

        host.value = 270;

        expect(input.value).toBe("270");
        expect(host.value).toBe(270);
        expect(input.getAttribute("aria-valuetext")).toBe("270°");
    });

    test("disabled propagates to the inner input", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Rotation" disabled></lily-angle-slider-range-input>',
        );

        expect((host.querySelector("input") as HTMLInputElement).disabled).toBe(true);
    });
});

describe("AngleSliderRangeInput follows its attributes (P50-T28)", () => {
    test("shows a change to its attributes and writes the value text again", () => {
        const host = render(
            '<lily-angle-slider-range-input label="Old" value="90"></lily-angle-slider-range-input>',
        );
        host.setAttribute("label", "New");
        host.setAttribute("max", "180");
        host.setAttribute("value", "45");
        host.setAttribute("value-text-suffix", " degrees");
        host.setAttribute("disabled", "");
        host.setAttribute("class", "wide");
        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.getAttribute("aria-label")).toBe("New");
        expect(input.max).toBe("180");
        expect(input.getAttribute("aria-valuemax")).toBe("180");
        expect(input.value).toBe("45");
        expect(input.getAttribute("aria-valuetext")).toBe("45 degrees");
        expect(input.disabled).toBe(true);
        expect(input.className).toBe("angle-slider-range-input wide");
    });
});

test("angle text follows reset, cancellation, a new form and reconnection", async () => {
    const host = render(
        '<lily-angle-slider-range-input aria-label="Angle" value="165" name="angle" form="a"></lily-angle-slider-range-input><form id="a"></form><form id="b"></form>',
    ) as AngleSliderRangeInput;
    const field = host.querySelector("input")!;
    const [first, second] = document.forms;
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
    const read = () => [
        field.value,
        field.getAttribute("aria-valuenow"),
        field.getAttribute("aria-valuetext"),
    ];
    host.value = 240;
    first.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    first.reset();
    await settle();
    expect(read()).toEqual(["240", "240", "240°"]);
    first.reset();
    await settle();
    expect(read()).toEqual(["165", "165", "165°"]);
    host.setAttribute("form", "b");
    host.setAttribute("name", "rotation");
    host.setAttribute("value-text-suffix", " degrees");
    host.value = 225;
    first.reset();
    await settle();
    expect(new FormData(second).get("rotation")).toBe("225");
    second.reset();
    field.value = "255";
    field.dispatchEvent(new Event("input"));
    await settle();
    expect(read()).toEqual(["255", "255", "255 degrees"]);
    host.remove();
    document.body.append(host);
    second.reset();
    await settle();
    expect(read()).toEqual(["165", "165", "165 degrees"]);
    expect(field.getAttribute("aria-label")).toBe("Angle");
});

test("reversed and nonfinite limits keep a single valid native and spoken position", () => {
    const host = render(
        '<lily-angle-slider-range-input label="Rotation" min="120" max="40" value="90"></lily-angle-slider-range-input>',
    );
    const field = host.querySelector("input")!;
    expect([field.min, field.max, field.value, field.getAttribute("aria-valuetext")]).toEqual([
        "120",
        "120",
        "120",
        "120°",
    ]);
    host.setAttribute("min", "NaN");
    host.setAttribute("max", "Infinity");
    host.setAttribute("value", "bad");
    expect([field.min, field.max, field.value, field.getAttribute("aria-valuetext")]).toEqual([
        "0",
        "360",
        "180",
        "180°",
    ]);
});
