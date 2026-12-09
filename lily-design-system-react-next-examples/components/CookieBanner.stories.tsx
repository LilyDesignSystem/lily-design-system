import type { Meta, StoryObj } from "@storybook/react-vite";
import CookieBanner from "./CookieBanner";

const meta = {
    title: "Headless/CookieBanner",
    component: CookieBanner,
    tags: ["autodocs"],
} satisfies Meta<typeof CookieBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        label: "Cookies on Example Service",
        acceptLabel: "Accept additional cookies",
        rejectLabel: "Reject additional cookies",
        hideLabel: "Hide cookie message",
        children: <p>We'd like to use analytics cookies to improve this service.</p>,
        accepted: <p>You've accepted additional cookies.</p>,
        rejected: <p>You've rejected additional cookies.</p>,
    },
};
