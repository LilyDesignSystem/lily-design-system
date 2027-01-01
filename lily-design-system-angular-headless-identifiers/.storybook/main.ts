import type { StorybookConfig } from "@storybook/angular";

type Webpack = Parameters<NonNullable<StorybookConfig["webpackFinal"]>>[0];

// html-minifier-terser is left out of the install (pnpm-workspace.yaml), so the preview page must not be minified.
const withoutHtmlMinifying = (config: Webpack): Webpack => {
    for (const plugin of config.plugins ?? []) {
        if (plugin?.constructor.name === "HtmlWebpackPlugin")
            (plugin as unknown as { options: { minify: boolean } }).options.minify = false;
    }
    return config;
};

const config: StorybookConfig = {
    stories: ["../components/**/*.stories.ts"],
    framework: {
        name: "@storybook/angular",
        options: {},
    },
    webpackFinal: withoutHtmlMinifying,
};

export default config;
