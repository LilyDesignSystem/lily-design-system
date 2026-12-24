import { fireEvent, render, screen } from "./test-utils";
import { describe, expect, test, vi } from "vitest";

import Subject from "./DateField";

const labels = { dayLabel: "Day", monthLabel: "Month", yearLabel: "Year" };

describe("DateField", () => {
    test("renders a fieldset named by its legend, with three labelled parts", () => {
        const { container } = render(() => (
            <Subject
                label="Date of birth"
                {...labels}
            />
        ));
        const fieldset = container.querySelector("fieldset.date-field");
        expect(screen.getByRole("group", { name: "Date of birth" })).toBe(fieldset);
        for (const name of ["Day", "Month", "Year"]) {
            const input = screen.getByLabelText(name) as HTMLInputElement;
            expect(input.type).toBe("text");
            expect(input.getAttribute("inputmode")).toBe("numeric");
        }
    });

    test("puts the parts in ISO 8601 order by default, and in the order asked for", () => {
        const order = (container: HTMLElement) =>
            [...container.querySelectorAll("input")].map((input) => input.className);
        const { container, unmount } = render(() => (
            <Subject
                label="D"
                {...labels}
            />
        ));
        expect(order(container)).toEqual(["date-field-year", "date-field-month", "date-field-day"]);
        unmount();
        const mdy = render(() => (
            <Subject
                label="D"
                {...labels}
                order="mdy"
            />
        ));
        expect(order(mdy.container)).toEqual([
            "date-field-month",
            "date-field-day",
            "date-field-year",
        ]);
    });

    test("fills the parts from value, and names them from name", () => {
        render(() => (
            <Subject
                label="D"
                {...labels}
                value="2007-03-27"
                name="dob"
            />
        ));
        const day = screen.getByLabelText("Day") as HTMLInputElement;
        expect(day.value).toBe("27");
        expect(day.name).toBe("dob-day");
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2007");
    });

    test('onChange reports YYYY-MM-DD once every part is filled, and "" before', () => {
        const onChange = vi.fn();
        render(() => (
            <Subject
                label="D"
                {...labels}
                onChange={onChange}
            />
        ));
        fireEvent.input(screen.getByLabelText("Day"), { target: { value: "5" } });
        fireEvent.input(screen.getByLabelText("Month"), { target: { value: "9" } });
        expect(onChange).toHaveBeenLastCalledWith("");
        fireEvent.input(screen.getByLabelText("Year"), { target: { value: "1990" } });
        expect(onChange).toHaveBeenLastCalledWith("1990-09-05");
        expect((screen.getByLabelText("Day") as HTMLInputElement).value).toBe("5");
    });

    test("links the description and the error from the fieldset, and marks the parts invalid", () => {
        const { container } = render(() => (
            <Subject
                label="D"
                {...labels}
                description="For example, 27 3 2007"
                error="Enter a real date"
            />
        ));
        const ids = container
            .querySelector("fieldset")!
            .getAttribute("aria-describedby")!
            .split(" ");
        expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
            "For example, 27 3 2007",
            "Enter a real date",
        ]);
        expect(screen.getByRole("alert").textContent).toBe("Enter a real date");
        expect(screen.getByLabelText("Day").getAttribute("aria-invalid")).toBe("true");
    });

    test("autocomplete bday marks the parts for a date of birth", () => {
        render(() => (
            <Subject
                label="D"
                {...labels}
                autocomplete="bday"
            />
        ));
        expect(screen.getByLabelText("Month").getAttribute("autocomplete")).toBe("bday-month");
    });

    test("supports required and disabled", () => {
        const { container } = render(() => (
            <Subject
                label="D"
                {...labels}
                required
                disabled
            />
        ));
        expect(screen.getByLabelText("Year").hasAttribute("required")).toBe(true);
        expect((container.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="D"
                {...labels}
                data-testid="df"
            />
        ));
        expect(screen.getByTestId("df").tagName).toBe("FIELDSET");
    });

    test("precision month asks for month and year only, with no invented day", () => {
        const onChange = vi.fn();
        const { container } = render(() => (
            <Subject
                label="Onset"
                monthLabel="Month"
                yearLabel="Year"
                precision="month"
                onChange={onChange}
            />
        ));
        expect(screen.queryByLabelText("Day")).toBeNull();
        expect(container.querySelector("fieldset")!.getAttribute("data-precision")).toBe("month");
        fireEvent.input(screen.getByLabelText("Month"), { target: { value: "3" } });
        fireEvent.input(screen.getByLabelText("Year"), { target: { value: "2019" } });
        expect(onChange).toHaveBeenLastCalledWith("2019-03");
    });

    test("precision year asks for the year alone, and fills from a year value", () => {
        const onChange = vi.fn();
        render(() => (
            <Subject
                label="Onset"
                yearLabel="Year"
                precision="year"
                value="2018"
                onChange={onChange}
            />
        ));
        expect(screen.queryByLabelText("Month")).toBeNull();
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2018");
        fireEvent.input(screen.getByLabelText("Year"), { target: { value: "2019" } });
        expect(onChange).toHaveBeenLastCalledWith("2019");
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
            const { container } = render(() => (
                <Subject
                    label="Date"
                    {...labels}
                    precision={precision}
                    value={initial}
                    order="dmy"
                    name="start"
                    form={form.id}
                />
            ));
            const read = () => Object.fromEntries(new FormData(form));
            const original =
                precision === "day"
                    ? { "start-day": "29", "start-month": "02", "start-year": "2024" }
                    : { "start-month": "02", "start-year": "2024" };
            expect(read()).toEqual(original);
            const year = container.querySelector<HTMLInputElement>(".date-field-year")!;
            fireEvent.input(year, { target: { value: "" } });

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
            const onChange = vi.fn();
            const { container } = render(() => (
                <Subject
                    label="Onset"
                    {...labels}
                    order="dmy"
                    name="start"
                    form={form.id}
                    value="2024-02-29"
                    onChange={onChange}
                />
            ));
            const read = () => onChange.mock.lastCall?.[0];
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
