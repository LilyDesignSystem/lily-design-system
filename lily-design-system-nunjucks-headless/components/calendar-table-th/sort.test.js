import { describe, expect, test } from "vitest";
import nunjucks from "nunjucks";
import { fileURLToPath } from "node:url";

const env = nunjucks.configure(fileURLToPath(new URL(".", import.meta.url)), { autoescape: true });

const render = (params) =>
    env.renderString('{% from "macro.njk" import calendarTableTh %}{{ calendarTableTh(params) }}', {
        params,
    });

describe("CalendarTableTH sorting", () => {
    test("is not sortable unless asked", () => {
        const html = render({ text: "Name" });
        expect(html).not.toContain("aria-sort");
        expect(html).not.toContain("<button");
    });

    test("sort and sortOrder mark the column without a button", () => {
        const html = render({ text: "Name", sort: "descending", sortOrder: 2 });
        expect(html).toContain('aria-sort="descending"');
        expect(html).toContain('data-sort-order="2"');
        expect(html).not.toContain("<button");
    });

    test("sortable puts the content in a button and says none until sorted", () => {
        const html = render({ text: "Name", sortable: true });
        expect(html).toContain('aria-sort="none"');
        expect(html).toContain(
            '<button type="button" class="calendar-table-th-sort-button">Name</button>',
        );
    });
});
