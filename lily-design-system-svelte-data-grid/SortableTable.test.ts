import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import SortableTable from "./SortableTable.svelte";

const rows = [
    { id: "2", name: "Beta", count: 10 },
    { id: "1", name: "Alpha", count: 2 },
    { id: "3", name: "Gamma", count: 20 },
];

describe("SortableTable", () => {
    test("renders a plain role=table with all columns sortable by default", async () => {
        const user = userEvent.setup();
        render(SortableTable, {
            props: {
                label: "Services",
                locale: "en-GB",
                columns: [
                    { id: "name", header: "Name" },
                    { id: "count", header: "Count", type: "number" },
                    { id: "id", header: "ID", sortable: false },
                ],
                rows,
                sortAnnouncement: (header, direction) => `${header} sorted ${direction}`,
            },
        });

        const table = screen.getByRole("table", { name: "Services" });
        expect(table).toBeTruthy();

        const nameButton = screen.getByRole("button", { name: "Name" });
        const countButton = screen.getByRole("button", { name: "Count" });
        expect(nameButton).toBeTruthy();
        expect(countButton).toBeTruthy();
        // sortable: false is respected
        expect(screen.queryByRole("button", { name: "ID" })).toBeNull();

        await user.click(nameButton);
        const bodyRows = table.querySelectorAll("tbody tr");
        expect(bodyRows[0].textContent).toContain("Alpha");
        expect(bodyRows[2].textContent).toContain("Gamma");
    });

    test("renders emptyText when rows is empty", () => {
        render(SortableTable, {
            props: {
                label: "Services",
                columns: [{ id: "name", header: "Name" }],
                rows: [],
                emptyText: "No services found.",
            },
        });

        expect(screen.getByText("No services found.")).toBeTruthy();
    });
});
