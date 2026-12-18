import { defineConfig, devices } from "@playwright/test";
import { E2E_HOST, e2ePort, e2eURL } from "./e2e-port";

// The same specs against the other five record editors (tasks.md P86-T12): each package's e2e/ holds a harness page with the
// same names, ids and log line as e2e/Harness.svelte. Run from here, with this package's Playwright and Vite, so the five
// need no browser dependency of their own: pnpm run test:e2e:ports, or --project='react *' for one.
const CATALOGS = ["react", "vue", "solid", "angular", "web-components"];
// Angular's package.json has no "type": "module".
const configOf = (catalog: string) =>
    catalog === "angular" ? "vite.config.mjs" : "vite.config.js";
const ENGINES = {
    chromium: devices["Desktop Chrome"],
    firefox: devices["Desktop Firefox"],
    webkit: devices["Desktop Safari"],
};

// One free port each, chosen in the first process and handed to the workers, as e2e-port.ts does for one.
const servers = CATALOGS.map((catalog) => {
    const name = `LILY_E2E_PORT_${catalog.replace("-", "_").toUpperCase()}`;
    const port = e2ePort({ LILY_E2E_PORT: process.env[name] } as NodeJS.ProcessEnv);
    process.env[name] = String(port);
    return { catalog, port };
});

export default defineConfig({
    testDir: "./e2e",
    testMatch: "*.spec.ts",
    workers: process.env.CI ? undefined : 4,
    reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
    use: { trace: "retain-on-failure" },
    projects: servers.flatMap(({ catalog, port }) =>
        Object.entries(ENGINES).map(([engine, device]) => ({
            name: `${catalog} ${engine}`,
            use: { ...device, baseURL: e2eURL(port) },
        })),
    ),
    webServer: servers.map(({ catalog, port }) => ({
        command: `npx vite --config ../lily-design-system-${catalog}-record-editor/e2e/${configOf(catalog)} --host ${E2E_HOST} --port ${port} --strictPort`,
        url: `${e2eURL(port)}/`,
        timeout: 60_000,
    })),
});
