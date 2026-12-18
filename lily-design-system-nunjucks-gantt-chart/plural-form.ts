/**
 * Which plural form of a label template a count takes, for the Nunjucks clients (tasks.md P87-T13). A template is a string, or
 * CLDR plural forms (`{"one": "{count} card", "other": "{count} cards"}`, exact `=0` allowed). `table` is a label pack's
 * `pluralCategories`: 201 digits, the category of 0 to 199, then of a million. `shared/label-pack.ts` reads it the same way.
 */

const CATEGORIES = ["zero", "one", "two", "few", "many", "other"];

/** The template for `count`: a string as it is, else the exact form, the language's form, then `other`. */
export function pluralForm(
    template: string | Record<string, string>,
    count: number | undefined,
    table: string | undefined,
): string {
    if (typeof template === "string") return template;
    if (count === undefined) return template.other ?? "";
    const at =
        count > 0 && count % 1_000_000 === 0 ? 200 : count < 200 ? count : 100 + (count % 100);
    const category = CATEGORIES[Number((table ?? "")[at] ?? 5)] ?? "other";
    return template[`=${count}`] ?? template[category] ?? template.other ?? "";
}
