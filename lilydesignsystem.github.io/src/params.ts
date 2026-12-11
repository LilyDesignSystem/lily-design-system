import { defineParams } from "@sveltejs/kit/params";
import { LILY_FRAMEWORKS } from "./lib/frameworks.ts";

const IDS = new Set(LILY_FRAMEWORKS.map((framework) => framework.id));

export const params = defineParams({
    /** /{framework}/components/ exists only for a framework Lily has a headless catalog for. */
    framework: (param) => (IDS.has(param) ? param : undefined),
});
