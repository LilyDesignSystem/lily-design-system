// Every Alpine.data name is registered once. A composed page that reused a plugin's name replaced that component on every
// page: /file-upload-form/ registered "lilyFileUpload", and the catalog's file-upload demo then threw "trigger is not defined".
import { describe, expect, test } from "vitest";
import lily from "../../lily-design-system-alpine-headless/lily-alpine.js";
import lilyDataGrid from "../../lily-design-system-alpine-data-grid/index.ts";
import lilyKanbanBoard from "../../lily-design-system-alpine-kanban-board/index.ts";
import lilyCalendarView from "../../lily-design-system-alpine-calendar/index.ts";
import lilyGanttChart from "../../lily-design-system-alpine-gantt-chart/index.ts";
import registerPages from "../src/pages/register.js";

// A stand-in for Alpine that records each data name and ignores everything else a plugin registers.
function recorder() {
    const names = [];
    const alpine = new Proxy(
        {},
        {
            get: (_, key) => (key === "data" ? (name) => names.push(name) : () => {}),
        },
    );
    return { alpine, names };
}

describe("Alpine data names", () => {
    test("no composed page, plugin or helper registers a name another has", () => {
        const { alpine, names } = recorder();
        for (const plugin of [
            lily,
            lilyDataGrid,
            lilyKanbanBoard,
            lilyCalendarView,
            lilyGanttChart,
        ])
            plugin(alpine);
        registerPages(alpine);
        // app.js registers these two itself.
        names.push("lilyThemeSelect", "lilyComponentFilter");
        const repeated = names.filter((n, i) => names.indexOf(n) !== i);
        expect(repeated).toEqual([]);
        expect(names).toContain("lilyFileUpload");
    });
});
