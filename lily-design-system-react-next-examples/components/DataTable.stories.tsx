import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import Button from "./Button";
import DataTable from "./DataTable";
import DataTableBody from "./DataTableBody";
import DataTableHead from "./DataTableHead";
import DataTableRow from "./DataTableRow";
import DataTableTD from "./DataTableTD";
import DataTableTH from "./DataTableTH";

const meta = {
    title: "Headless/DataTable",
    component: DataTable,
    tags: ["autodocs"],
    args: {
        label: "Shared documents",
        children: (
            <>
                <DataTableHead>
                    <DataTableRow>
                        <DataTableTH>Document</DataTableTH>
                        <DataTableTH>Actions</DataTableTH>
                    </DataTableRow>
                </DataTableHead>
                <DataTableBody>
                    <DataTableRow>
                        <DataTableTD active>Agenda</DataTableTD>
                        <DataTableTD>
                            <Button disabled>Archive</Button>
                            <Button>Download</Button>
                        </DataTableTD>
                    </DataTableRow>
                    <DataTableRow hidden>
                        <DataTableTD>Private notes</DataTableTD>
                        <DataTableTD>Draft</DataTableTD>
                    </DataTableRow>
                    <DataTableRow>
                        <DataTableTD>Minutes</DataTableTD>
                        <DataTableTD>Archived</DataTableTD>
                    </DataTableRow>
                </DataTableBody>
            </>
        ),
    },
    render: (args) => <DataTable {...args} />,
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof DataTable>;

export const Default: Story = {
    play: async ({ canvas, userEvent }) => {
        const agenda = canvas.getByRole("gridcell", { name: "Agenda" });
        agenda.focus();
        await userEvent.keyboard("{ArrowRight}{F2}");
        await expect(canvas.getByRole("button", { name: "Download" })).toHaveFocus();
        await userEvent.keyboard("{Escape}{ArrowDown}");
        await expect(canvas.getByRole("gridcell", { name: "Archived" })).toHaveFocus();
        await expect(agenda).toHaveAttribute("tabindex", "-1");
    },
};

export const NestedGrid: Story = {
    args: {
        label: "Projects",
        children: (
            <DataTableBody>
                <DataTableRow>
                    <DataTableTD>Website</DataTableTD>
                    <DataTableTD>
                        <DataTable label="Website owners">
                            <DataTableBody>
                                <DataTableRow>
                                    <DataTableTD>Design</DataTableTD>
                                    <DataTableTD>Alex</DataTableTD>
                                </DataTableRow>
                            </DataTableBody>
                        </DataTable>
                    </DataTableTD>
                </DataTableRow>
                <DataTableRow>
                    <DataTableTD>Newsletter</DataTableTD>
                    <DataTableTD>Sam</DataTableTD>
                </DataTableRow>
            </DataTableBody>
        ),
    },
    play: async ({ canvas, userEvent }) => {
        canvas.getByRole("gridcell", { name: "Website" }).focus();
        await userEvent.keyboard("{ArrowDown}");
        const newsletter = canvas.getByRole("gridcell", { name: "Newsletter" });
        await expect(newsletter).toHaveFocus();
        canvas.getByRole("gridcell", { name: "Design" }).focus();
        await userEvent.keyboard("{End}");
        await expect(canvas.getByRole("gridcell", { name: "Alex" })).toHaveFocus();
        await expect(newsletter).toHaveAttribute("tabindex", "0");
    },
};
