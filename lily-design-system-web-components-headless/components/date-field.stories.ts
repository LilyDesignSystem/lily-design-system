import { expect, waitFor } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { DateField } from "./date-field.js";
import { h } from "../stories/render.js";

if (!customElements.get("lily-date-field")) customElements.define("lily-date-field", DateField);

const meta: Meta = {
    title: "Content/DateField",
    render: (args) => h("lily-date-field", args as Record<string, string | boolean>),
    args: {
        label: "Date of birth",
        "day-label": "Day",
        "month-label": "Month",
        "year-label": "Year",
        order: "dmy",
        description: "For example, 27 3 2007",
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const WithError: Story = {
    args: {
        label: "End date",
        error: "End date is required",
        required: true,
    },
};

export const StartMonth: Story = {
    args: {
        label: "Start month",
        precision: "month",
        value: "2019-03",
        name: "start",
        description: "For example, 3 2019",
    },
    render: (args) => {
        const form = h("form");
        form.append(
            h("lily-date-field", args as Record<string, string | boolean>),
            h("button", { type: "reset" }, "Reset"),
        );
        return form;
    },
    play: async ({ canvas, userEvent }) => {
        const month = canvas.getByRole("textbox", { name: "Month" });
        const year = canvas.getByRole("textbox", { name: "Year" });
        await expect(canvas.getAllByRole("textbox")).toHaveLength(2);
        await userEvent.clear(month);
        await userEvent.type(month, "9");
        await expect(month).toHaveFocus();
        await expect(month).toHaveValue("9");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(month).toHaveValue("03"));
        await expect(year).toHaveValue("2019");
    },
};
