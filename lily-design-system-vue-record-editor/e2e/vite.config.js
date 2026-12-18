import vue from "@vitejs/plugin-vue";

// The harness page the Svelte record editor's specs drive (lily-design-system-svelte-record-editor/playwright.ports.config.ts).
export default {
    root: import.meta.dirname,
    plugins: [vue()],
    server: { fs: { allow: ["../.."] } },
};
