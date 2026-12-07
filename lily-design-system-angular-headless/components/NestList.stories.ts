import type { Meta, StoryObj } from "@storybook/angular";
import { NestList } from "./NestList";

const meta: Meta<NestList> = {
    title: "Headless/NestList",
    component: NestList,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<NestList>;

export const Default: Story = {};
