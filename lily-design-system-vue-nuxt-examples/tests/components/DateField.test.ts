import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/DateField.vue";

const labels = { dayLabel: "Day", monthLabel: "Month", yearLabel: "Year" };

describe("DateField", () => {
    test("renders a fieldset named by its legend, with three labelled parts", () => {
        const { container } = render(Subject, { props: { label: "Date of birth", ...labels } });
        const fieldset = container.querySelector("fieldset.date-field");
        expect(screen.getByRole("group", { name: "Date of birth" })).toBe(fieldset);
        for (const name of ["Day", "Month", "Year"]) {
            const input = screen.getByLabelText(name) as HTMLInputElement;
            expect(input.type).toBe("text");
            expect(input.getAttribute("inputmode")).toBe("numeric");
        }
    });

    test("puts the parts in ISO 8601 order by default, and in the order asked for", () => {
        const order = (container: Element) =>
            [...container.querySelectorAll("input")].map((input) => input.className);
        const { container, unmount } = render(Subject, { props: { label: "D", ...labels } });
        expect(order(container)).toEqual(["date-field-year", "date-field-month", "date-field-day"]);
        unmount();
        const dmy = render(Subject, { props: { label: "D", ...labels, order: "dmy" } });
        expect(order(dmy.container)).toEqual([
            "date-field-day",
            "date-field-month",
            "date-field-year",
        ]);
    });

    test("fills the parts from v-model, and names them from name", () => {
        render(Subject, {
            props: { label: "D", ...labels, modelValue: "2007-03-27", name: "dob" },
        });
        const day = screen.getByLabelText("Day") as HTMLInputElement;
        expect(day.value).toBe("27");
        expect(day.name).toBe("dob-day");
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2007");
    });

    test("emits YYYY-MM-DD once every part is filled, and nothing before", async () => {
        const { emitted } = render(Subject, { props: { label: "D", ...labels } });
        await fireEvent.update(screen.getByLabelText("Day"), "5");
        await fireEvent.update(screen.getByLabelText("Month"), "9");
        expect(emitted()["update:modelValue"]).toBeUndefined();
        await fireEvent.update(screen.getByLabelText("Year"), "1990");
        expect(emitted()["update:modelValue"].at(-1)).toEqual(["1990-09-05"]);
    });

    test("links the description and the error from the fieldset, and marks the parts invalid", () => {
        const { container } = render(Subject, {
            props: {
                label: "D",
                ...labels,
                description: "For example, 27 3 2007",
                error: "Enter a real date",
            },
        });
        const ids = container
            .querySelector("fieldset")!
            .getAttribute("aria-describedby")!
            .split(" ");
        expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual([
            "For example, 27 3 2007",
            "Enter a real date",
        ]);
        expect(screen.getByRole("alert").textContent?.trim()).toBe("Enter a real date");
        expect(screen.getByLabelText("Day").getAttribute("aria-invalid")).toBe("true");
    });

    test("autocomplete bday marks the parts for a date of birth", () => {
        render(Subject, { props: { label: "D", ...labels, autocomplete: "bday" } });
        expect(screen.getByLabelText("Month").getAttribute("autocomplete")).toBe("bday-month");
    });

    test("supports required and disabled", () => {
        const { container } = render(Subject, {
            props: { label: "D", ...labels, required: true, disabled: true },
        });
        expect(screen.getByLabelText("Year").hasAttribute("required")).toBe(true);
        expect((container.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "D", ...labels }, attrs: { "data-testid": "df" } });
        expect(screen.getByTestId("df").tagName).toBe("FIELDSET");
    });

    test("precision month asks for month and year only, with no invented day", async () => {
        const { container, emitted } = render(Subject, {
            props: { label: "Onset", monthLabel: "Month", yearLabel: "Year", precision: "month" },
        });
        expect(screen.queryByLabelText("Day")).toBeNull();
        expect(container.querySelector("fieldset")!.getAttribute("data-precision")).toBe("month");
        await fireEvent.update(screen.getByLabelText("Month"), "3");
        await fireEvent.update(screen.getByLabelText("Year"), "2019");
        const values = emitted()["update:modelValue"] as string[][];
        expect(values.at(-1)).toEqual(["2019-03"]);
    });

    test("precision year asks for the year alone, and fills from a year value", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Onset", yearLabel: "Year", precision: "year", modelValue: "2018" },
        });
        expect(screen.queryByLabelText("Month")).toBeNull();
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2018");
        await fireEvent.update(screen.getByLabelText("Year"), "2019");
        const values = emitted()["update:modelValue"] as string[][];
        expect(values.at(-1)).toEqual(["2019"]);
    });
});

test.each(["day", "month"] as const)(
    "an external form submits only the displayed %s date parts and restores the original values",
    async (precision) => {
        const form = document.createElement("form");
        form.id = "booking";
        document.body.append(form);
        try {
            const initial = precision === "day" ? "2024-02-29" : "2024-02";
            const { container } = render(Subject, {
                props: {
                    label: "Date",
                    ...labels,
                    precision,
                    modelValue: initial,
                    order: "dmy",
                    name: "start",
                    form: form.id,
                },
            });
            const read = () => Object.fromEntries(new FormData(form));
            const original =
                precision === "day"
                    ? { "start-day": "29", "start-month": "02", "start-year": "2024" }
                    : { "start-month": "02", "start-year": "2024" };
            expect(read()).toEqual(original);
            const year = container.querySelector<HTMLInputElement>(".date-field-year")!;
            await fireEvent.input(year, { target: { value: "" } });

            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(read()).toEqual({ ...original, "start-year": "" });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(read()).toEqual(original);
        } finally {
            form.remove();
        }
    },
);

test.each([false, true])(
    "the first edit after reset uses the correct year and survives the timer (cancelled=%s)",
    async (cancelled) => {
        const form = document.createElement("form");
        form.id = "booking";
        document.body.append(form);
        try {
            const { container, emitted } = render(Subject, {
                props: {
                    label: "Onset",
                    ...labels,
                    order: "dmy",
                    name: "start",
                    form: form.id,
                    modelValue: "2024-02-29",
                },
            });
            const read = () => (emitted()["update:modelValue"] as string[][]).at(-1)?.[0];
            const field = (part: string) =>
                container.querySelector<HTMLInputElement>(".date-field-" + part)!;
            const edit = async (part: string, value: string) => {
                await fireEvent.input(field(part), { target: { value } });
            };
            await edit("year", "1999");
            expect(read()).toBe("1999-02-29");
            if (cancelled)
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            const year = cancelled ? "1999" : "2024";
            await edit("month", "3");
            expect(read()).toBe(year + "-03-29");
            await edit("day", "7");
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(read()).toBe(year + "-03-07");
            expect(Object.fromEntries(new FormData(form))).toEqual({
                "start-year": year,
                "start-month": "3",
                "start-day": "7",
            });
            await edit("year", "10000");
            expect(read()).toBe("");
            await edit("year", "9");
            expect(read()).toBe("0009-03-07");
        } finally {
            form.remove();
        }
    },
);
