import { readFile } from "node:fs/promises";

// Blazor serves the contents of wwwroot beside Components. Resolve the
// component's shared assets under Node exactly as the browser would.
export async function importComponent(name) {
    const assets = new URL("../../src/LilyBlazorHeadless/wwwroot/", import.meta.url);
    const file = new URL("../Components/" + name + ".razor.js", assets);
    const source = await readFile(file, "utf8");
    return import(
        "data:text/javascript," +
            encodeURIComponent(source.replaceAll('from "../', 'from "' + assets.href))
    );
}
