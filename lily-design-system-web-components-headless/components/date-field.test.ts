import { afterEach, describe, expect, test } from "vitest";

import { DateField } from "./date-field.js";

if (!customElements.get("lily-date-field")) {
    customElements.define("lily-date-field", DateField);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

const LABELS = 'day-label="Day" month-label="Month" year-label="Year"';
const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
};
const order = (host: HTMLElement) => [...host.querySelectorAll("input")].map((i) => i.className);

describe("DateField", () => {
    test("builds a fieldset with the base class, named by its legend", () => {
        const host = render(
            `<lily-date-field label="Date of birth" ${LABELS} class="wide"></lily-date-field>`,
        );
        const fieldset = host.querySelector("fieldset")!;
        expect(fieldset.className).toBe("date-field wide");
        expect(fieldset.querySelector("legend")!.textContent).toBe("Date of birth");
    });

    test("labels each part, in ISO 8601 order by default", () => {
        const host = render(`<lily-date-field label="D" ${LABELS} id="dob"></lily-date-field>`);
        expect(host.hasAttribute("id")).toBe(false);
        expect(order(host)).toEqual(["date-field-year", "date-field-month", "date-field-day"]);
        expect(host.querySelector('label[for="dob-day"]')!.textContent).toBe("Day");
        expect(host.querySelector("#dob-day")!.getAttribute("inputmode")).toBe("numeric");
    });

    test("follows the order asked for", () => {
        const host = render(`<lily-date-field label="D" ${LABELS} order="mdy"></lily-date-field>`);
        expect(order(host)).toEqual(["date-field-month", "date-field-day", "date-field-year"]);
    });

    test("fills the parts from value, and names them from name", () => {
        const host = render(
            `<lily-date-field label="D" ${LABELS} value="2007-03-27" name="dob"></lily-date-field>`,
        );
        const day = host.querySelector(".date-field-day") as HTMLInputElement;
        expect(day.value).toBe("27");
        expect(day.name).toBe("dob-day");
        expect((host.querySelector(".date-field-year") as HTMLInputElement).value).toBe("2007");
    });

    test('value is YYYY-MM-DD once every part is filled, and "" before', () => {
        const host = render(`<lily-date-field label="D" ${LABELS}></lily-date-field>`) as DateField;
        type(host.querySelector(".date-field-day")!, "5");
        type(host.querySelector(".date-field-month")!, "9");
        expect(host.value).toBe("");
        type(host.querySelector(".date-field-year")!, "1990");
        expect(host.value).toBe("1990-09-05");
        expect(host.getAttribute("value")).toBe("1990-09-05");
        expect((host.querySelector(".date-field-day") as HTMLInputElement).value).toBe("5");
    });

    test("links the description and the error from the fieldset, and marks the parts invalid", () => {
        const host = render(
            `<lily-date-field label="D" ${LABELS} id="d" description="For example" error="Enter a real date"></lily-date-field>`,
        );
        expect(host.querySelector("fieldset")!.getAttribute("aria-describedby")).toBe(
            "d-desc d-error",
        );
        expect(host.querySelector("[role=alert]")!.textContent).toBe("Enter a real date");
        expect(host.querySelector(".date-field-day")!.getAttribute("aria-invalid")).toBe("true");
        host.removeAttribute("error");
        expect(host.querySelector("fieldset")!.getAttribute("aria-describedby")).toBe("d-desc");
        expect(host.querySelector(".date-field-day")!.hasAttribute("aria-invalid")).toBe(false);
    });

    test("autocomplete bday, required and disabled", () => {
        const host = render(
            `<lily-date-field label="D" ${LABELS} autocomplete="bday" required disabled></lily-date-field>`,
        );
        expect(host.querySelector(".date-field-month")!.getAttribute("autocomplete")).toBe(
            "bday-month",
        );
        expect((host.querySelector(".date-field-year") as HTMLInputElement).required).toBe(true);
        expect((host.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
    });

    test("precision month asks for month and year only, with no invented day", () => {
        const host = render(
            `<lily-date-field label="Onset" month-label="Month" year-label="Year" precision="month"></lily-date-field>`,
        ) as DateField;
        expect(order(host)).toEqual(["date-field-year", "date-field-month"]);
        expect(host.querySelector("fieldset")!.getAttribute("data-precision")).toBe("month");
        type(host.querySelector(".date-field-month")!, "3");
        type(host.querySelector(".date-field-year")!, "2019");
        expect(host.value).toBe("2019-03");
    });

    test("precision year asks for the year alone, and fills from a year value", () => {
        const host = render(
            `<lily-date-field label="Onset" year-label="Year" precision="year" value="2018"></lily-date-field>`,
        ) as DateField;
        expect(order(host)).toEqual(["date-field-year"]);
        expect((host.querySelector(".date-field-year") as HTMLInputElement).value).toBe("2018");
        type(host.querySelector(".date-field-year")!, "2019");
        expect(host.value).toBe("2019");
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
            const container = document.createElement("lily-date-field");
            for (const [key, value] of Object.entries({
                "day-label": "Day",
                "month-label": "Month",
                "year-label": "Year",
                label: "Date",
                precision,
                value: initial,
                order: "dmy",
                name: "start",
                form: form.id,
            }))
                container.setAttribute(key, value);
            document.body.append(container);
            const read = () => Object.fromEntries(new FormData(form));
            const original =
                precision === "day"
                    ? { "start-day": "29", "start-month": "02", "start-year": "2024" }
                    : { "start-month": "02", "start-year": "2024" };
            expect(read()).toEqual(original);
            const year = container.querySelector<HTMLInputElement>(".date-field-year")!;
            type(year, "");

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
            const container = document.createElement("lily-date-field") as DateField;
            for (const [key, value] of Object.entries({
                label: "Onset",
                "day-label": "Day",
                "month-label": "Month",
                "year-label": "Year",
                order: "dmy",
                name: "start",
                form: form.id,
                value: "2024-02-29",
            }))
                container.setAttribute(key, value);
            document.body.append(container);
            const read = () => container.value;
            const field = (part: string) =>
                container.querySelector<HTMLInputElement>(".date-field-" + part)!;
            const edit = async (part: string, value: string) => {
                type(field(part), value);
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

test("reapplying the same precision keeps an unfinished date until precision really changes", () => {
    const host = render(
        `<lily-date-field label="Date" ${LABELS} precision="day"></lily-date-field>`,
    );
    const year = host.querySelector<HTMLInputElement>(".date-field-year")!;
    type(year, "7");
    host.setAttribute("precision", "day");
    expect(year.value).toBe("7");
    host.setAttribute("precision", "year");
    expect(year.value).toBe("");
});

test("reflects a reset when the external form was inserted after upgrade", async () => {
    const host = render(
        `<lily-date-field label="Date" ${LABELS} value="2024-02-29" form="late"></lily-date-field>`,
    );
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "late";
    const day = host.querySelector<HTMLInputElement>(".date-field-day")!;
    type(day, "3");
    const replacement = document.createElement("form");
    replacement.id = "late";
    form.replaceWith(replacement);
    expect(host.getAttribute("value")).toBe("2024-02-03");
    replacement.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(day.value).toBe("29");
    expect(host.getAttribute("value")).toBe("2024-02-29");
});
