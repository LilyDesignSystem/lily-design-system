import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import Host from "../components/DateField/DateFieldTestHost.svelte";

test.each(["2024-02-29", ""])(
    "a date edit before the reset timer uses the original parts of %s",
    async (value) => {
        const form = document.body.appendChild(document.createElement("form"));
        const app = mount(Host, {
            target: form,
            props: {
                value,
                name: "start",
                dayLabel: "Day",
                monthLabel: "Month",
                yearLabel: "Year",
            },
        });
        try {
            flushSync();
            const edit = (part: string, text: string) => {
                const field = form.querySelector<HTMLInputElement>(".date-field-" + part)!;
                field.value = text;
                field.dispatchEvent(new Event("input", { bubbles: true }));
                flushSync();
            };
            // The observer must not reset with the form. WebKit replaces the
            // output's text node during reset, detaching the test host's binding.
            const output = form.querySelector("output")!;
            output.setAttribute("form", "unassociated");
            const bound = () => output.textContent;
            edit("year", "1999");
            edit("month", "5");
            edit("day", "6");
            expect(bound()).toBe("1999-05-06");
            form.reset();
            // A second, cancelled reset cannot hide the accepted one.
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            edit("month", "3");
            expect(Object.fromEntries(new FormData(form))).toEqual({
                "start-year": value ? "2024" : "",
                "start-month": "3",
                "start-day": value ? "29" : "",
            });
            expect(bound()).toBe(value ? "2024-03-29" : "");
            edit("day", "7");
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(bound()).toBe(value ? "2024-03-07" : "");
            expect(new FormData(form).get("start-day")).toBe("7");
        } finally {
            await unmount(app);
            form.remove();
        }
    },
);
