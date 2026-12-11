// The framework pages' data, one JSON file per framework, written by bin/generate-framework-docs.
// Import this from a +page.server.ts only: each file is one to two megabytes and must stay out of the browser.

export type FrameworkComponent = {
    name: string;
    description: string;
    national: boolean;
    /** Repository paths. */
    impl: string;
    test?: string;
    story?: string;
    /** The line that brings the component into a file, in this framework's own syntax. */
    use?: string;
    /** Web Components: the custom element's tag. */
    tag?: string;
    /** The catalog's own page for the component, as Markdown, and where it lives. */
    docPath?: string;
    doc?: string;
    /** Where a catalog has no written page: the implementation. */
    source?: string;
};

export type FrameworkData = {
    id: string;
    label: string;
    language: string;
    package: string;
    identifiersPackage: string;
    version: string;
    identifiersVersion: string;
    supports: string;
    registry: "npm" | "nuget";
    components: Record<string, FrameworkComponent>;
};

const loaders = import.meta.glob<FrameworkData>("./framework-docs/*.json", { import: "default" });

export async function loadFramework(id: string): Promise<FrameworkData | undefined> {
    const loader = loaders[`./framework-docs/${id}.json`];
    return loader ? await loader() : undefined;
}

export const REPOSITORY = "https://github.com/LilyDesignSystem/lily-design-system/blob/main/";
