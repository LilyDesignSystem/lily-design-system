import angular from "@analogjs/vite-plugin-angular";

// The harness page the Svelte record editor's specs drive (lily-design-system-svelte-record-editor/playwright.ports.config.ts).
export default {
    root: import.meta.dirname,
    plugins: [angular({ tsconfig: `${import.meta.dirname}/tsconfig.json`, liveReload: false })],
    server: { fs: { allow: ["../.."] } },
};
