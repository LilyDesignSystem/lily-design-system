import react from "@vitejs/plugin-react";

// The harness page the Svelte record editor's specs drive (lily-design-system-svelte-record-editor/playwright.ports.config.ts).
export default {
    root: import.meta.dirname,
    plugins: [react()],
    server: { fs: { allow: ["../.."] } },
};
