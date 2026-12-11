import { error } from "@sveltejs/kit";
import { LILY_FRAMEWORKS } from "#lib/frameworks.js";
import { loadFramework, REPOSITORY } from "#lib/framework-data.js";
import { renderDoc } from "#lib/render-doc.js";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = async () => {
    const all = [];
    for (const { id } of LILY_FRAMEWORKS) {
        const data = await loadFramework(id);
        for (const slug of Object.keys(data?.components ?? {})) all.push({ framework: id, slug });
    }
    return all;
};

export const load: PageServerLoad = async ({ params }) => {
    const data = await loadFramework(params.framework);
    const component = data?.components[params.slug];
    if (!data || !component) error(404, "Not found");
    const { components: _components, ...framework } = data;
    const { doc, docPath, ...rest } = component;
    return {
        framework,
        slug: params.slug,
        component: rest,
        // The catalog's own page, with its links resolved from the directory it lives in.
        html: doc && docPath ? renderDoc(doc, docPath.replace(/[^/]+$/, "")) : "",
        docUrl: docPath ? REPOSITORY + docPath : "",
        repository: REPOSITORY,
        // The same component in the other frameworks that have it.
        others: LILY_FRAMEWORKS.filter((other) => !other.missing.includes(params.slug)).map(
            ({ id, label }) => ({ id, label }),
        ),
    };
};
