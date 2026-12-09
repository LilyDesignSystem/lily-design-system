import type { Meta, StoryObj } from "@storybook/web-components-vite";

import "./cookie-banner.js";

const meta: Meta = {
    title: "Headless/CookieBanner",
    render: () => {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = `<lily-cookie-banner label="Cookies on Example Service" accept-label="Accept additional cookies" reject-label="Reject additional cookies" hide-label="Hide cookie message"><p>We'd like to use analytics cookies to improve this service.</p><p accepted>You've accepted additional cookies.</p><p rejected>You've rejected additional cookies.</p></lily-cookie-banner>`;
        return wrapper;
    },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
