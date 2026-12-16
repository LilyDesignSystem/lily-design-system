// Every component declares its props the Svelte 5 way, so a parent can set each one (user feedback, 2026-12-16).
//
// The feedback asked for `export let propName`, Svelte 4's syntax; in runes mode that is a compile error. The mistake it
// guards against is the same in Svelte 5: a prop that is typed but never taken from `$props()` cannot be set by a
// parent (it falls through `...restProps` onto the element as an attribute instead), and a default given to a local
// variable rather than in the destructure is not a prop default. So, for every component:
//
// - no `export let`;
// - props come from one `let { … } = $props()`;
// - every prop in the component's own type is destructured there (its default, if any, beside it);
// - every destructured name is in that type, except `class`, `children` and an element event handler (`onkeydown`)
//   taken out of the attributes to be wrapped.
//
// The component's own type is the type literal (or the named interface or alias) in the annotation, beside any
// `Omit<SvelteHTMLElements[…], …>` of the element's attributes.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "svelte/compiler";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname);
const files = readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) =>
        readdirSync(join(root, d.name))
            .filter((f) => f.endsWith(".svelte") && !f.includes(".stories."))
            .map((f) => join(d.name, f)),
    )
    .sort();

type Node = { type: string; [key: string]: any };

/** Walk an ESTree, calling visit on every node. */
function walk(node: unknown, visit: (n: Node) => void): void {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach((n) => walk(n, visit));
    const n = node as Node;
    if (typeof n.type === "string") visit(n);
    for (const [key, value] of Object.entries(n)) if (key !== "parent") walk(value, visit);
}

const keyName = (key: Node): string | undefined =>
    key.type === "Identifier" ? key.name : key.type === "Literal" ? String(key.value) : undefined;

/** The prop names a type annotation declares itself: type literals, and named interfaces or aliases in the script. */
function typedProps(type: Node, program: Node): Set<string> {
    const names = new Set<string>();
    const local = new Map<string, Node>();
    walk(program, (n) => {
        if (n.type === "TSInterfaceDeclaration") local.set(n.id.name, n.body);
        if (n.type === "TSTypeAliasDeclaration") local.set(n.id.name, n.typeAnnotation);
    });
    const visit = (t: Node | undefined): void => {
        if (!t) return;
        if (t.type === "TSTypeLiteral" || t.type === "TSInterfaceBody")
            for (const m of t.members ?? t.body ?? [])
                if (m.type === "TSPropertySignature" || m.type === "TSMethodSignature") {
                    const name = keyName(m.key);
                    if (name) names.add(name);
                }
        if (t.type === "TSIntersectionType" || t.type === "TSUnionType") t.types.forEach(visit);
        if (t.type === "TSParenthesizedType") visit(t.typeAnnotation);
        if (
            t.type === "TSTypeReference" &&
            t.typeName?.type === "Identifier" &&
            local.has(t.typeName.name)
        )
            visit(local.get(t.typeName.name));
    };
    visit(type);
    return names;
}

function contract(file: string) {
    const source = readFileSync(join(root, file), "utf8");
    const ast = parse(source, { modern: true }) as unknown as { instance?: { content: Node } };
    const program = ast.instance?.content;
    let exportLet = false;
    const destructures: { names: Set<string>; typed?: Set<string> }[] = [];
    if (program)
        walk(program, (n) => {
            if (
                n.type === "ExportNamedDeclaration" &&
                n.declaration?.type === "VariableDeclaration" &&
                n.declaration.kind === "let"
            )
                exportLet = true;
            if (
                n.type === "VariableDeclarator" &&
                n.init?.type === "CallExpression" &&
                n.init.callee?.name === "$props"
            ) {
                const names = new Set<string>();
                if (n.id.type === "ObjectPattern")
                    for (const p of n.id.properties)
                        if (p.type === "Property") names.add(keyName(p.key)!);
                const annotation = n.id.typeAnnotation?.typeAnnotation;
                destructures.push({
                    names,
                    typed: annotation ? typedProps(annotation, program) : undefined,
                });
            }
        });
    return { exportLet, destructures };
}

describe("every svelte-headless component declares its props in $props()", () => {
    it("finds the components", () => {
        expect(files.length).toBeGreaterThan(400);
    });

    for (const file of files) {
        it(file, () => {
            const { exportLet, destructures } = contract(file);
            expect(exportLet, "export let is Svelte 4; use let { … } = $props()").toBe(false);
            expect(destructures.length, "props come from one $props() call").toBeLessThanOrEqual(1);
            const [props] = destructures;
            if (!props?.typed) return;
            const notDestructured = [...props.typed].filter((name) => !props.names.has(name));
            const notTyped = [...props.names].filter(
                (name) =>
                    !props.typed!.has(name) &&
                    name !== "class" &&
                    name !== "children" &&
                    !/^on[a-z]+$/.test(name),
            );
            expect(
                notDestructured,
                "typed but not taken from $props(): a parent cannot set it",
            ).toEqual([]);
            expect(notTyped, "taken from $props() but not in the component's type").toEqual([]);
        });
    }
});
