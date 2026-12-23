import { fireEvent, render } from "@testing-library/svelte";
import { mount, unmount, flushSync, type Component } from "svelte";
import { test, expect } from "vitest";
import MeasurementInstanceInput from "./MeasurementInstanceInput/MeasurementInstanceInput.svelte";
import MeasurementSystemInput from "./MeasurementSystemInput/MeasurementSystemInput.svelte";
import MeasurementUnitInput from "./MeasurementUnitInput/MeasurementUnitInput.svelte";
import IbanInput from "./IbanInput/IbanInput.svelte";
import PostalCodeInput from "./PostalCodeInput/PostalCodeInput.svelte";
import QuantityInputDiv from "./QuantityInputDiv/QuantityInputDiv.svelte";
type TextField = Component<{ label: string; form: string; value: string }>;
const fields: [TextField, string, string][] = [
    [MeasurementInstanceInput, "Measurement", "12.5"],
    [MeasurementSystemInput, "System", "metric"],
    [MeasurementUnitInput, "Unit", "kg"],
    [PostalCodeInput, "Postal code", "01234"],
    [IbanInput, "IBAN", ""],
];
const settle = () => new Promise<void>((done) => setTimeout(done, 0));
for (const [Subject, label, initial] of fields) {
    test(
        label + " restores the bound value only for the current external form in a shadow tree",
        async () => {
            const host = document.body.appendChild(document.createElement("div"));
            const root = host.attachShadow({ mode: "open" });
            root.innerHTML = '<form id="old"></form><form id="current"></form><div></div>';
            const [old, current] = root.querySelectorAll("form");
            const props = $state({ label, form: "old", value: initial });
            const component = mount(Subject, { target: root.querySelector("div")!, props });
            try {
                flushSync();
                const field = root.querySelector("input")!;
                await fireEvent.input(field, { target: { value: "987" } });
                expect(props.value).toBe("987");
                props.form = "current";
                flushSync();
                expect(field.form).toBe(current);
                old.reset();
                await settle();
                expect(props.value).toBe("987");
                current.reset();
                await settle();
                expect(field.value).toBe(initial);
                expect(props.value).toBe(initial);
            } finally {
                await unmount(component);
                host.remove();
            }
        },
    );
}
test("a quantity submits both parts to its external form and follows the available units", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "dimensions";
    try {
        const units = [
            { value: "m", label: "Metres", step: 1 },
            { value: "cm", label: "Centimetres", step: 5 },
        ];
        const { container, rerender } = render(QuantityInputDiv, {
            props: {
                form: form.id,
                label: "Length",
                name: "length",
                magnitudeLabel: "Length",
                unitLabel: "Unit",
                units,
                unit: "m",
                magnitude: "2",
            },
        });
        const read = () => Array.from(new FormData(form).values());
        expect(read()).toEqual(["2", "m"]);
        await rerender({ units: [units[1]] });
        await fireEvent.input(container.querySelector("input")!, { target: { value: "5" } });
        expect(read()).toEqual(["5", "cm"]);
        form.reset();
        await settle();
        expect(read()).toEqual(["2", "cm"]);
    } finally {
        form.remove();
    }
});
