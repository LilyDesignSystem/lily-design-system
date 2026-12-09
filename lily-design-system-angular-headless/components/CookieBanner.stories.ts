import type { Meta, StoryObj } from "@storybook/angular";
import { CookieBanner } from "./CookieBanner";

const meta: Meta<CookieBanner> = {
    title: "Headless/CookieBanner",
    component: CookieBanner,
    tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<CookieBanner>;

export const Default: Story = {
    render: () => ({
        template: `<lily-cookie-banner
            label="Cookies on Example Service"
            acceptLabel="Accept additional cookies"
            rejectLabel="Reject additional cookies"
            hideLabel="Hide cookie message"
        >
            <p>We'd like to use analytics cookies to improve this service.</p>
            <p accepted>You've accepted additional cookies.</p>
            <p rejected>You've rejected additional cookies.</p>
        </lily-cookie-banner>`,
    }),
};
