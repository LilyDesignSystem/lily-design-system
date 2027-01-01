// Write the whole name of each file that a built declaration imports: "./x" becomes "./x.js" and "./X.vue" becomes
// "./X.vue.js", which TypeScript reads as x.d.ts and X.vue.d.ts. The sources leave the extension out, which a bundler allows and
// TypeScript's "nodenext" does not: it cannot follow such an import, so with skipLibCheck, which most projects set, the types
// become `any` and nothing is said (tasks.md P109-T1). The build scripts of the Vue and Solid packages call this; the
// Svelte packages' own builds do the same for their modules too.
//
//   node shared/declaration-imports.mjs DIST   for a build that is a shell script
import * as fs from "node:fs";
import * as path from "node:path";

const RELATIVE = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}(?:\/[^"'\n]*)?)\2/g;

/** The declaration's text, its relative imports named in full. `exists` says whether a file, named from this one, is there. */
export function nameImports(text, exists) {
    return text.replace(RELATIVE, (all, before, quote, to) => {
        const name = [to, to.replace(/\/?$/, "/index")].find((stem) => exists(stem + ".d.ts"));
        return name === undefined ? all : before + quote + name + ".js" + quote;
    });
}

/** Rewrite every .d.ts file under `dist`. */
export function nameDeclarationImports(dist) {
    for (const file of fs.readdirSync(dist, { recursive: true })) {
        if (!file.endsWith(".d.ts")) continue;
        const at = path.join(dist, file);
        const text = fs.readFileSync(at, "utf8");
        const named = nameImports(text, (to) => fs.existsSync(path.join(path.dirname(at), to)));
        if (named !== text) fs.writeFileSync(at, named);
    }
}

if (import.meta.main) nameDeclarationImports(process.argv[2]);
