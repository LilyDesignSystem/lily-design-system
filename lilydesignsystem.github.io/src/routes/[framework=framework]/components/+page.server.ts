import { error } from "@sveltejs/kit";
import { LILY_FRAMEWORKS } from "#lib/frameworks.js";
import { loadFramework } from "#lib/framework-data.js";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => LILY_FRAMEWORKS.map(({ id }) => ({ framework: id }));

export const load: PageServerLoad = async ({ params }) => {
    const data = await loadFramework(params.framework);
    if (!data) error(404, "Not found");
    // The index needs names and descriptions only; the documents stay on the server.
    const { components, ...framework } = data;
    return {
        framework,
        components: Object.entries(components).map(([slug, c]) => ({
            slug,
            name: c.name,
            description: c.description,
            national: c.national,
        })),
    };
};
