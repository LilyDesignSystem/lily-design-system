import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

// A single-page app: `vite preview` (and any static host with a fallback to index.html) serves every route from the one
// page, and @solidjs/router renders the route from the URL. The themes are static files under public/themes, a link to
// the repository's themes/.
export default defineConfig({
    plugins: [solid()],
    resolve: {
        conditions: ["browser"],
    },
});
