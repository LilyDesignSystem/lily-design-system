import type { StorybookConfig } from "@storybook/angular";

const config: StorybookConfig = {
    stories: ["../components/**/*.stories.ts"],
    framework: {
        name: "@storybook/angular",
        options: {},
    },
    // The synced shared modules import each other as "./menu-keys.js", which TypeScript resolves to the .ts file; webpack must too.
    webpackFinal: (config) => ({
        ...config,
        resolve: {
            ...config.resolve,
            extensionAlias: { ...config.resolve?.extensionAlias, ".js": [".ts", ".js"] },
        },
    }),
};

export default config;
