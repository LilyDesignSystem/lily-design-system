import type { Meta, StoryObj } from "@storybook/html-vite";

const html =
    '<section class="cookie-banner" aria-label="Cookies on Example Service" x-data="lilyCookieBanner()" :data-decision="decision">\n  <div class="cookie-banner-question">\n    <p>We\'d like to use analytics cookies to improve this service.</p>\n    <div class="cookie-banner-actions">\n      <button type="button" class="cookie-banner-accept">Accept additional cookies</button>\n      <button type="button" class="cookie-banner-reject">Reject additional cookies</button>\n    </div>\n  </div>\n  <div class="cookie-banner-accepted" tabindex="-1" hidden><p>You\'ve accepted additional cookies.</p></div>\n  <div class="cookie-banner-rejected" tabindex="-1" hidden><p>You\'ve rejected additional cookies.</p></div>\n  <button type="button" class="cookie-banner-hide" hidden>Hide cookie message</button>\n</section>';

const meta = {
    title: "Headless/Cookie Banner",
    render: () => html,
    tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
