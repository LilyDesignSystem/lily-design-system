// Hydration (tasks.md P75-T3): the server HTML that the server-render test wrote, hydrated under jsdom by the Solid
// compiler's hydratable browser output and Solid's browser build, as a consumer's SolidStart client does. Run by
// `pnpm run test:ssr`, after the server render.
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
    // The plugin turns hydratable output off under Vitest; a SolidStart build has it on, so turn it back on.
    plugins: [solid({ ssr: true, solid: { hydratable: true } })],
    resolve: { conditions: ["browser", "development"] },
    test: {
        environment: "jsdom",
        include: ["ssr-tests/**/*.hydrate.tsx"],
    },
});
