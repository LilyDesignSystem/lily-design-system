// Choosing a date range without Shift, in real browsers with a theme loaded (tasks.md P97-T3), and the date-time picker's
// step buttons at their limits (P97-T1). The components are the helper packages' own.
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount, unmount } from "svelte";
import CalendarView from "../../lily-design-system-svelte-calendar/CalendarView.svelte";
import DateTimePicker from "../../lily-design-system-svelte-date-time-picker/DateTimePicker.svelte";
import light from "../../themes/light.css?raw";

let app: Record<string, unknown> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(async () => {
    if (app) await unmount(app);
    style?.remove();
    document.body.innerHTML = "";
    document.body.removeAttribute("style");
    delete document.documentElement.dataset.targetSize;
    document.documentElement.removeAttribute("dir");
    await page.viewport(1280, 720);
});
function load() {
    style = document.createElement("style");
    style.textContent = light + "\n* { transition: none !important; }";
    document.head.append(style);
}
const cell = (date: string) => document.querySelector<HTMLElement>(`td[data-date="${date}"]`)!;
const fill = (date: string) => getComputedStyle(cell(date)).backgroundColor;

test("a range is chosen with two presses and no Shift, previewed, and drawn by the theme", async () => {
    load();
    const chosen: string[] = [];
    app = mount(CalendarView, {
        target: document.body,
        props: {
            label: "Leave",
            view: "month",
            anchorDate: "2026-01-06",
            locale: "en-GB",
            selectionMode: "range",
            onRangeSelect: (start: string, end: string) => chosen.push(`${start}/${end}`),
        },
    });
    const plain = fill("2026-01-28");
    await userEvent.click(cell("2026-01-12"));
    expect(chosen).toEqual([]);
    await userEvent.hover(cell("2026-01-15"));
    await expect.poll(() => fill("2026-01-14")).not.toBe(plain);
    await userEvent.click(cell("2026-01-15"));
    expect(chosen).toEqual(["2026-01-12/2026-01-15"]);
    await userEvent.hover(cell("2026-01-27"));
    expect(fill("2026-01-13")).not.toBe(plain);
    expect(fill("2026-01-20")).toBe(plain);
    // The same by keyboard, from where focus is.
    cell("2026-01-15").focus();
    await userEvent.keyboard("{ArrowDown}{Enter}{ArrowRight}{ArrowRight}{Enter}");
    expect(chosen[1]).toBe("2026-01-22/2026-01-24");
});

test("the picker's keyboard keeps working at its limit, and the limit is said", async () => {
    load();
    app = mount(DateTimePicker, {
        target: document.body,
        props: {
            label: "Date",
            locale: "en-GB",
            value: "2026-03-18",
            max: "2026-03-25",
            messages: {
                previousYear: "Previous year",
                previousMonth: "Previous month",
                previousWeek: "Previous week",
                previousDay: "Previous day",
                nextDay: "Next day",
                nextWeek: "Next week",
                nextMonth: "Next month",
                nextYear: "Next year",
                confirm: "Choose",
                cancel: "Cancel",
                rangeLimit: (_limit: string, date: string) =>
                    `${date} is the last day you can choose`,
            },
        },
    });
    const focused = () => (document.activeElement as HTMLElement).dataset.date;
    await userEvent.click(page.getByRole("button", { name: "Date", exact: true }));
    await expect.poll(focused).toBe("2026-03-18");
    await userEvent.keyboard("{PageDown}");
    await expect.poll(focused).toBe("2026-03-25");
    await expect
        .element(page.getByRole("status"))
        .toHaveTextContent("2026-03-25 is the last day you can choose");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(focused).toBe("2026-03-24");
    const next = document.querySelector<HTMLElement>(".date-time-picker-next-month")!;
    expect(getComputedStyle(next).opacity).toBe("0.5");
    expect(
        getComputedStyle(document.querySelector(".date-time-picker-previous-month")!).opacity,
    ).toBe("1");
});

test.each([
    ["320px wide, as at 400% zoom", 320, undefined],
    ["360px wide with 44px touch targets", 360, "enhanced"],
])(
    "the month and year selects reach a date decades away, and the dialog fits: %s",
    async (_name, width, size) => {
        load();
        document.body.style.paddingInline = "1rem";
        if (size) document.documentElement.dataset.targetSize = size;
        await page.viewport(width, 700);
        app = mount(DateTimePicker, {
            target: document.body,
            props: {
                label: "Date",
                locale: "en-GB",
                value: "2026-03-18",
                messages: {
                    previousYear: "Previous year",
                    previousMonth: "Previous month",
                    previousWeek: "Previous week",
                    previousDay: "Previous day",
                    nextDay: "Next day",
                    nextWeek: "Next week",
                    nextMonth: "Next month",
                    nextYear: "Next year",
                    confirm: "Choose",
                    cancel: "Cancel",
                    month: "Month",
                    year: "Year",
                },
            },
        });
        await userEvent.click(page.getByRole("button", { name: "Date", exact: true }));
        await userEvent.selectOptions(page.getByRole("combobox", { name: "Year" }), "1954");
        await userEvent.selectOptions(page.getByRole("combobox", { name: "Month" }), "November");
        await expect
            .poll(() => document.querySelector(".date-time-picker-period")!.textContent?.trim())
            .toBe("November 1954");
        expect(document.querySelector('[data-date="1954-11-18"]')!.getAttribute("tabindex")).toBe(
            "0",
        );
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
        const box = getComputedStyle(document.querySelector(".date-time-picker-year-select")!);
        expect(box.borderTopStyle).toBe("solid");
    },
);

test.each([
    ["at the start of a 320px page", 320, "ltr", "1rem"],
    ["at the end of a 390px page", 390, "ltr", "8rem"],
    ["at the end of a 390px right-to-left page", 390, "rtl", "8rem"],
])(
    "with 44px targets the dialog is wholly in view, just under its field: %s",
    async (_name, width, dir, start) => {
        load();
        document.documentElement.dir = dir;
        document.documentElement.dataset.targetSize = "enhanced";
        document.body.style.paddingInline = `${start} 1rem`;
        await page.viewport(width, 900);
        app = mount(DateTimePicker, {
            target: document.body,
            props: {
                label: "Date",
                locale: "en-GB",
                value: "2026-09-18",
                messages: {
                    previousYear: "Previous year",
                    previousMonth: "Previous month",
                    previousWeek: "Previous week",
                    previousDay: "Previous day",
                    nextDay: "Next day",
                    nextWeek: "Next week",
                    nextMonth: "Next month",
                    nextYear: "Next year",
                    confirm: "Choose",
                    cancel: "Cancel",
                },
            },
        });
        await userEvent.click(page.getByRole("button", { name: "Date", exact: true }));
        const dialog = () =>
            document.querySelector(".date-time-picker-dialog")!.getBoundingClientRect();
        await expect.poll(() => dialog().width).toBeGreaterThan(300);
        expect(dialog().left).toBeGreaterThanOrEqual(0);
        expect(dialog().right).toBeLessThanOrEqual(width);
        const field = document.querySelector(".date-time-picker-field")!.getBoundingClientRect();
        expect(dialog().top - field.bottom).toBeGreaterThanOrEqual(0);
        expect(dialog().top - field.bottom).toBeLessThan(16);
        expect(document.querySelector(".date-time-picker-day")!.getBoundingClientRect().width).toBe(
            44,
        );
    },
);
