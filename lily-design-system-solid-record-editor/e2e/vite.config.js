import solid from "@solidjs/vite-plugin";

// The harness page the Svelte record editor's specs drive (lily-design-system-svelte-record-editor/playwright.ports.config.ts).
export default {
    root: import.meta.dirname,
    plugins: [solid()],
    server: { fs: { allow: ["../.."] } },
};
