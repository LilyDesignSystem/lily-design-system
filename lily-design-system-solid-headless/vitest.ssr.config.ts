// Server rendering, in plain Node with no DOM (tasks.md P75-T3): the Solid compiler in its server mode, and Solid's
// server build, as a consumer's SolidStart server render uses.
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
    // The plugin turns hydratable output off under Vitest; a SolidStart build has it on, so turn it back on.
    plugins: [solid({ ssr: true, solid: { hydratable: true } })],
    resolve: { conditions: ["node", "server"] },
    ssr: { resolve: { conditions: ["node", "server"] } },
    test: {
        environment: "node",
        include: ["ssr-tests/**/*.ssr.tsx"],
    },
});
