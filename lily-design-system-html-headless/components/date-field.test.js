// date-field.test.js
// DateField component test

const path = require("path");

describe("DateField", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "date-field.html"));
    });

    it("should render the fieldset element with correct class", async function () {
        const el = await $("fieldset.date-field");
        await expect(el).toExist();
        expect(await el.getAttribute("class")).toContain("date-field");
        await expect($("fieldset.date-field > legend")).toExist();
    });

    it("has three labelled numeric parts, year first", async function () {
        const parts = await browser.execute(() =>
            [...document.querySelectorAll("fieldset.date-field input")].map((input) => [
                input.className,
                input.getAttribute("inputmode"),
                document.querySelector(`label[for="${input.id}"]`) !== null,
            ]),
        );
        expect(parts).toEqual([
            ["date-field-year", "numeric", true],
            ["date-field-month", "numeric", true],
            ["date-field-day", "numeric", true],
        ]);
    });

    it("submits the restored year and day with a new month immediately after reset", async function () {
        const result = await browser.execute(() => {
            const form = document.body.appendChild(document.createElement("form"));
            form.append(document.querySelector("fieldset.date-field"));
            const fields = [...form.querySelectorAll("input")];
            for (const [i, field] of fields.entries()) {
                field.name = field.id;
                field.defaultValue = ["2024", "02", "29"][i];
                field.value = "";
            }
            form.reset();
            fields[1].value = "3";
            return {
                widths: fields.map((field) => field.maxLength),
                data: Object.fromEntries(new FormData(form)),
            };
        });
        expect(result.widths).toEqual([4, 2, 2]);
        expect(result.data).toEqual({
            "date-field-year": "2024",
            "date-field-month": "3",
            "date-field-day": "29",
        });
    });
});
