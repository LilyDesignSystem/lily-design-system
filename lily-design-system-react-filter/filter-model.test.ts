// Some packages that copy this file have no @types/node; vitest runs it in Node, so the import is real.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { DatabaseSync } from "node:sqlite";
import { describe, expect, test } from "vitest";
import {
    FilterError,
    addNode,
    changeField,
    changeOperator,
    clearFilter,
    createGroup,
    createRule,
    formatFilter,
    fromJson,
    isIsoDate,
    normalise,
    operatorsFor,
    removeNode,
    ruleIssue,
    rulesOf,
    toJson,
    toMongo,
    toOData,
    toPredicate,
    toSql,
    updateNode,
    valueArity,
    type FilterField,
    type FilterGroup,
    type FilterRule,
} from "./filter-model";

const FIELDS: FilterField[] = [
    { id: "name", label: "Name" },
    { id: "age", label: "Age", type: "number" },
    { id: "joined", label: "Joined", type: "date", column: "joined_on" },
    {
        id: "team",
        label: "Team",
        type: "select",
        options: [
            { id: "red", label: "Red" },
            { id: "blue", label: "Blue" },
        ],
    },
    { id: "active", label: "Active", type: "boolean" },
];

const rule = (
    field: string,
    operator: FilterRule["operator"],
    value?: unknown,
    value2?: unknown,
): FilterRule => ({ type: "rule", id: `r-${field}-${operator}`, field, operator, value, value2 });
const group = (combinator: "and" | "or", ...children: FilterGroup["children"]): FilterGroup => ({
    type: "group",
    id: `g-${combinator}-${children.length}`,
    combinator,
    children,
});

describe("operators", () => {
    test("each type offers its own, in order, and a field can restrict them", () => {
        expect(operatorsFor(FIELDS[0])[0]).toBe("contains");
        expect(operatorsFor(FIELDS[1])).toContain("between");
        expect(operatorsFor(FIELDS[3])).toContain("in");
        expect(operatorsFor(FIELDS[4])).toEqual([
            "is-true",
            "is-false",
            "is-empty",
            "is-not-empty",
        ]);
        expect(operatorsFor({ ...FIELDS[1], operators: ["gte", "lte"] })).toEqual(["gte", "lte"]);
        expect(operatorsFor(undefined)[0]).toBe("contains");
    });
    test("arity", () => {
        expect(valueArity("is-empty")).toBe(0);
        expect(valueArity("contains")).toBe(1);
        expect(valueArity("between")).toBe(2);
        expect(valueArity("in")).toBe("many");
    });
});

describe("building and editing", () => {
    test("createRule starts on the first field with its first operator", () => {
        const r = createRule(FIELDS);
        expect(r).toMatchObject({ type: "rule", field: "name", operator: "contains" });
        expect(createRule(FIELDS, "age")).toMatchObject({ field: "age", operator: "equals" });
        expect(createRule(FIELDS, "nope").field).toBe("name");
    });
    test("addNode / updateNode / removeNode are immutable and share what did not change", () => {
        const a = rule("name", "contains", "x");
        const inner = group("or", a);
        const root = group("and", inner);
        const b = rule("age", "gt", 3);
        const added = addNode(root, inner.id, b);
        expect(rulesOf(added)).toHaveLength(2);
        expect(rulesOf(root)).toHaveLength(1);
        const renamed = updateNode(
            root,
            a.id,
            (n) => ({ ...n, id: a.id, ...(n.type === "rule" ? { value: "y" } : {}) }) as FilterRule,
        );
        expect((rulesOf(renamed)[0] as FilterRule).value).toBe("y");
        expect(removeNode(added, b.id)).toEqual(root);
        expect(removeNode(root, "missing")).toBe(root);
    });
    test("clearFilter removes every condition and group, keeps the root's id and combinator, and drops its not", () => {
        const root = {
            ...group("or", rule("name", "contains", "x"), group("and", rule("age", "gt", 3))),
            not: true,
        };
        const cleared = clearFilter(root);
        expect(cleared).toEqual({
            type: "group",
            id: root.id,
            combinator: "or",
            not: false,
            children: [],
        });
        expect(rulesOf(cleared)).toHaveLength(0);
        expect(root.children).toHaveLength(2);
        expect(toPredicate(cleared, FIELDS)({ name: "anything" })).toBe(true);
        const empty = group("and");
        expect(clearFilter(empty)).toBe(empty);
    });
    test("changeField resets values and keeps an operator the new field also offers", () => {
        const r = changeField(rule("name", "equals", "x"), FIELDS, "age");
        expect(r).toMatchObject({ field: "age", operator: "equals", value: undefined });
        expect(changeField(rule("name", "contains", "x"), FIELDS, "age").operator).toBe("equals");
    });
    test("changeOperator drops values the new arity does not need", () => {
        expect(changeOperator(rule("age", "between", 1, 9), "gt")).toMatchObject({
            operator: "gt",
            value: 1,
            value2: undefined,
        });
        expect(changeOperator(rule("age", "gt", 1), "is-empty")).toMatchObject({
            value: undefined,
        });
        expect(changeOperator(rule("team", "in", ["red"]), "equals").value).toBeUndefined();
        expect(changeOperator(rule("team", "in", ["red"]), "not-in").value).toEqual(["red"]);
    });
});

describe("validation", () => {
    test("dates", () => {
        expect(isIsoDate("2026-02-28")).toBe(true);
        expect(isIsoDate("2026-02-31")).toBe(false);
        expect(isIsoDate("26-02-28")).toBe(false);
    });
    test("issues", () => {
        expect(ruleIssue(rule("nope", "equals", 1), FIELDS)).toBe("unknown-field");
        expect(ruleIssue(rule("name", "gt", "a"), FIELDS)).toBe("unknown-operator");
        expect(ruleIssue(rule("name", "contains"), FIELDS)).toBe("missing-value");
        expect(ruleIssue(rule("name", "contains", ""), FIELDS)).toBe("missing-value");
        expect(ruleIssue(rule("age", "gt", "x"), FIELDS)).toBe("invalid-value");
        expect(ruleIssue(rule("age", "gt", Number.NaN), FIELDS)).toBe("invalid-value");
        expect(ruleIssue(rule("joined", "gt", "tomorrow"), FIELDS)).toBe("invalid-value");
        expect(ruleIssue(rule("team", "equals", "green"), FIELDS)).toBe("unknown-option");
        expect(ruleIssue(rule("age", "between", 5, 1), FIELDS)).toBe("range-order");
        expect(ruleIssue(rule("age", "between", 1), FIELDS)).toBe("missing-value");
        expect(ruleIssue(rule("team", "in", []), FIELDS)).toBe("missing-value");
        expect(ruleIssue(rule("team", "in", ["red", "green"]), FIELDS)).toBe("unknown-option");
    });
    test("complete rules have none", () => {
        expect(ruleIssue(rule("name", "contains", "a"), FIELDS)).toBeUndefined();
        expect(ruleIssue(rule("age", "between", 1, 5), FIELDS)).toBeUndefined();
        expect(
            ruleIssue(rule("joined", "between", "2026-01-01", "2026-12-31"), FIELDS),
        ).toBeUndefined();
        expect(ruleIssue(rule("team", "in", ["red", "blue"]), FIELDS)).toBeUndefined();
        expect(ruleIssue(rule("active", "is-true"), FIELDS)).toBeUndefined();
        expect(ruleIssue(rule("name", "is-empty"), FIELDS)).toBeUndefined();
    });
    test("normalise drops incomplete rules and groups left empty", () => {
        const g = group(
            "and",
            rule("name", "contains", "a"),
            rule("age", "gt"),
            group("or", rule("age", "lt")),
        );
        expect(rulesOf(normalise(g, FIELDS)!)).toHaveLength(1);
        expect(normalise(group("and", rule("age", "gt")), FIELDS)).toBeNull();
        expect(normalise(group("and"), FIELDS)).toBeNull();
    });
});

describe("predicate", () => {
    const rows = [
        { name: "Zoë Müller", age: 30, joined: "2026-03-01", team: "red", active: true },
        { name: "Bob", age: 41, joined: "2025-12-31", team: "blue", active: false },
        { name: "Cara", age: null, joined: "", team: "red", active: true },
    ];
    const run = (g: FilterGroup) => rows.filter(toPredicate(g, FIELDS)).map((r) => r.name);

    test("an empty or all-incomplete filter passes everything", () => {
        expect(run(group("and"))).toHaveLength(3);
        expect(run(group("and", rule("age", "gt")))).toHaveLength(3);
    });
    test("text: case- and diacritic-blind", () => {
        expect(run(group("and", rule("name", "contains", "MULLER")))).toEqual(["Zoë Müller"]);
        expect(run(group("and", rule("name", "starts-with", "zo")))).toEqual(["Zoë Müller"]);
        expect(run(group("and", rule("name", "ends-with", "OB")))).toEqual(["Bob"]);
        expect(run(group("and", rule("name", "not-contains", "o")))).toEqual(["Cara"]);
        expect(run(group("and", rule("name", "equals", "bob")))).toEqual(["Bob"]);
    });
    test("numbers: upper and lower limits and ranges, and a missing value is not a match", () => {
        expect(run(group("and", rule("age", "gte", 30)))).toEqual(["Zoë Müller", "Bob"]);
        expect(run(group("and", rule("age", "lte", 30)))).toEqual(["Zoë Müller"]);
        expect(run(group("and", rule("age", "between", 31, 50)))).toEqual(["Bob"]);
        expect(run(group("and", rule("age", "not-between", 31, 50)))).toEqual([
            "Zoë Müller",
            "Cara",
        ]);
        expect(run(group("and", rule("age", "is-empty")))).toEqual(["Cara"]);
    });
    test("dates compare as ISO text", () => {
        expect(run(group("and", rule("joined", "between", "2026-01-01", "2026-12-31")))).toEqual([
            "Zoë Müller",
        ]);
        expect(run(group("and", rule("joined", "lt", "2026-01-01")))).toEqual(["Bob"]);
    });
    test("choices and booleans", () => {
        expect(run(group("and", rule("team", "in", ["blue"])))).toEqual(["Bob"]);
        expect(run(group("and", rule("team", "in", ["blue", "green"])))).toHaveLength(3); // an unknown option makes the rule incomplete, so it is not applied
        expect(run(group("and", rule("team", "not-in", ["blue"])))).toEqual(["Zoë Müller", "Cara"]);
        expect(run(group("and", rule("active", "is-false")))).toEqual(["Bob"]);
        expect(run(group("and", rule("active", "is-true")))).toEqual(["Zoë Müller", "Cara"]);
    });
    test("and, or, nested groups and not", () => {
        expect(run(group("and", rule("team", "equals", "red"), rule("age", "gt", 20)))).toEqual([
            "Zoë Müller",
        ]);
        expect(
            run(group("or", rule("name", "equals", "bob"), rule("name", "equals", "cara"))),
        ).toEqual(["Bob", "Cara"]);
        expect(
            run(
                group(
                    "and",
                    rule("team", "equals", "red"),
                    group("or", rule("age", "gt", 100), rule("name", "contains", "z")),
                ),
            ),
        ).toEqual(["Zoë Müller"]);
        expect({ ...group("and", rule("team", "equals", "red")), not: true }).toBeTruthy();
        expect(run({ ...group("and", rule("team", "equals", "red")), not: true })).toEqual(["Bob"]);
    });
});

describe("JSON", () => {
    const g = group("and", rule("name", "contains", "a"), {
        ...group("or", rule("age", "between", 1, 9), rule("active", "is-true")),
        not: true,
    });
    test("writes plain id-free JSON and leaves incomplete rules out", () => {
        const withJunk = group("and", ...g.children, rule("age", "gt"));
        expect(toJson(withJunk, FIELDS)).toEqual({
            combinator: "and",
            rules: [
                { field: "name", operator: "contains", value: "a" },
                {
                    combinator: "or",
                    not: true,
                    rules: [
                        { field: "age", operator: "between", value: 1, value2: 9 },
                        { field: "active", operator: "is-true" },
                    ],
                },
            ],
        });
        expect(toJson(group("and"), FIELDS)).toBeNull();
    });
    test("round-trips through fromJson with fresh ids", () => {
        const json = toJson(g, FIELDS);
        const back = fromJson(json, FIELDS);
        expect(back.errors).toEqual([]);
        expect(toJson(back.group, FIELDS)).toEqual(json);
        expect(back.group.id).not.toBe(g.id);
    });
    test("fromJson reports what it cannot read instead of guessing", () => {
        const bad = fromJson(
            {
                combinator: "and",
                rules: [
                    { field: "nope", operator: "equals", value: 1 },
                    { field: "age", operator: "gt", value: "x" },
                    5,
                    { combinator: "xor", rules: [] },
                    { field: "name", operator: "contains", value: "ok" },
                ],
            },
            FIELDS,
        );
        expect(bad.errors).toEqual([
            "$.rules[0]: unknown-field",
            "$.rules[1]: invalid-value",
            "$.rules[2]: not an object",
            "$.rules[3]: unknown combinator",
        ]);
        expect(rulesOf(bad.group)).toHaveLength(1);
        expect(fromJson("x", FIELDS).group.children).toEqual([]);
        expect(
            fromJson({ field: "name", operator: "contains", value: "a" }, FIELDS).group.children,
        ).toHaveLength(1);
    });
});

describe("SQL", () => {
    test("parameterises every value, ansi by default", () => {
        const g = group("and", rule("name", "contains", "o'brien"), rule("age", "between", 18, 65));
        expect(toSql(g, FIELDS)).toEqual({
            sql: `LOWER("name") LIKE LOWER(?) ESCAPE '\\' AND "age" BETWEEN ? AND ?`,
            params: ["%o'brien%", 18, 65],
        });
    });
    test("an empty filter is an empty condition", () => {
        expect(toSql(group("and"), FIELDS)).toEqual({ sql: "", params: [] });
    });
    test("dialects: quoting, placeholders, case-insensitive match, booleans", () => {
        const g = group("and", rule("name", "starts-with", "a"), rule("active", "is-true"));
        expect(toSql(g, FIELDS, { dialect: "postgres" })).toEqual({
            sql: `"name" ILIKE $1 ESCAPE '\\' AND "active" = $2`,
            params: ["a%", true],
        });
        expect(toSql(g, FIELDS, { dialect: "mysql" })).toEqual({
            sql: "LOWER(`name`) LIKE LOWER(?) ESCAPE '\\\\' AND `active` = ?",
            params: ["a%", true],
        });
        expect(toSql(g, FIELDS, { dialect: "mssql" })).toEqual({
            sql: `LOWER([name]) LIKE LOWER(@p1) ESCAPE '\\' AND [active] = @p2`,
            params: ["a%", 1],
        });
        expect(toSql(g, FIELDS, { dialect: "sqlite" }).params).toEqual(["a%", 1]);
    });
    test("LIKE wildcards in the value are escaped", () => {
        expect(toSql(group("and", rule("name", "contains", "50%_off\\")), FIELDS).params).toEqual([
            "%50\\%\\_off\\\\%",
        ]);
    });
    test("operators", () => {
        const sql = (r: FilterRule) => toSql(group("and", r), FIELDS).sql;
        expect(sql(rule("age", "gte", 5))).toBe('"age" >= ?');
        expect(sql(rule("age", "lte", 5))).toBe('"age" <= ?');
        expect(sql(rule("age", "gt", 5))).toBe('"age" > ?');
        expect(sql(rule("age", "lt", 5))).toBe('"age" < ?');
        expect(sql(rule("age", "equals", 5))).toBe('"age" = ?');
        expect(sql(rule("age", "not-equals", 5))).toBe('("age" IS NULL OR "age" <> ?)');
        expect(sql(rule("age", "not-between", 1, 5))).toBe(
            '("age" IS NULL OR "age" NOT BETWEEN ? AND ?)',
        );
        expect(sql(rule("name", "equals", "x"))).toBe('LOWER("name") = LOWER(?)');
        expect(sql(rule("name", "not-equals", "x"))).toBe(
            '("name" IS NULL OR LOWER("name") <> LOWER(?))',
        );
        expect(sql(rule("name", "ends-with", "x"))).toBe(`LOWER("name") LIKE LOWER(?) ESCAPE '\\'`);
        expect(sql(rule("name", "not-contains", "x"))).toBe(
            `("name" IS NULL OR LOWER("name") NOT LIKE LOWER(?) ESCAPE '\\')`,
        );
        expect(sql(rule("team", "in", ["red", "blue"]))).toBe('"team" IN (?, ?)');
        expect(sql(rule("team", "not-in", ["red"]))).toBe('("team" IS NULL OR "team" NOT IN (?))');
        expect(sql(rule("name", "is-empty"))).toBe(`("name" IS NULL OR "name" = '')`);
        expect(sql(rule("name", "is-not-empty"))).toBe(`("name" IS NOT NULL AND "name" <> '')`);
        expect(sql(rule("age", "is-empty"))).toBe('"age" IS NULL');
        expect(sql(rule("age", "is-not-empty"))).toBe('"age" IS NOT NULL');
        expect(sql(rule("active", "is-false"))).toBe('"active" = ?');
    });
    test("uses the declared column name", () => {
        expect(toSql(group("and", rule("joined", "gt", "2026-01-01")), FIELDS).sql).toBe(
            '"joined_on" > ?',
        );
    });
    test("nested groups are parenthesised, not negates the group", () => {
        const g = group(
            "and",
            rule("age", "gt", 1),
            {
                ...group("or", rule("name", "contains", "a"), rule("name", "contains", "b")),
                not: true,
            },
            group("or", rule("age", "lt", 9), rule("age", "gt", 20)),
        );
        expect(toSql(g, FIELDS).sql).toBe(
            `"age" > ? AND NOT (("name" IS NOT NULL AND LOWER("name") LIKE LOWER(?) ESCAPE '\\') OR ("name" IS NOT NULL AND LOWER("name") LIKE LOWER(?) ESCAPE '\\')) AND ("age" < ? OR "age" > ?)`,
        );
    });
    test("a column that is not a plain identifier is refused, never quoted around", () => {
        const evil: FilterField[] = [{ id: "x", label: "X", column: 'a"; DROP TABLE users; --' }];
        expect(() => toSql(group("and", rule("x", "contains", "a")), evil)).toThrow(FilterError);
    });
    test("a value is never part of the text unless inline, and inline doubles quotes", () => {
        const g = group("and", rule("name", "equals", "Robert'); DROP TABLE x;--"));
        expect(toSql(g, FIELDS).sql).not.toContain("DROP");
        expect(toSql(g, FIELDS, { inline: true }).sql).toContain("'Robert''); DROP TABLE x;--'");
        expect(toSql(g, FIELDS, { inline: true }).params).toEqual([]);
    });
});

describe("MongoDB", () => {
    test("rules and groups", () => {
        const g = group(
            "and",
            rule("name", "contains", "a.b"),
            rule("age", "between", 1, 5),
            group("or", rule("team", "in", ["red"]), rule("active", "is-false")),
        );
        expect(toMongo(g, FIELDS)).toEqual({
            $and: [
                { name: { $regex: "a\\.b", $options: "i" } },
                { age: { $gte: 1, $lte: 5 } },
                { $or: [{ team: { $in: ["red"] } }, { active: false }] },
            ],
        });
    });
    test("a lone rule is not wrapped, not becomes $nor, empty is {}, columns are honoured", () => {
        expect(toMongo(group("and", rule("age", "gte", 3)), FIELDS)).toEqual({ age: { $gte: 3 } });
        expect(toMongo({ ...group("and", rule("age", "gte", 3)), not: true }, FIELDS)).toEqual({
            $nor: [{ age: { $gte: 3 } }],
        });
        expect(toMongo(group("and"), FIELDS)).toEqual({});
        expect(toMongo(group("and", rule("joined", "lt", "2026-01-01")), FIELDS)).toEqual({
            joined_on: { $lt: "2026-01-01" },
        });
    });
    test("the other operators", () => {
        const m = (r: FilterRule) => toMongo(group("and", r), FIELDS);
        expect(m(rule("name", "starts-with", "a"))).toEqual({
            name: { $regex: "^a", $options: "i" },
        });
        expect(m(rule("name", "ends-with", "a"))).toEqual({
            name: { $regex: "a$", $options: "i" },
        });
        expect(m(rule("name", "not-contains", "a"))).toEqual({
            name: { $not: { $regex: "a", $options: "i" } },
        });
        expect(m(rule("name", "is-empty"))).toEqual({ $or: [{ name: null }, { name: "" }] });
        expect(m(rule("age", "is-empty"))).toEqual({ age: null });
        expect(m(rule("age", "not-between", 1, 5))).toEqual({
            $or: [{ age: null }, { age: { $lt: 1 } }, { age: { $gt: 5 } }],
        });
        expect(m(rule("team", "not-in", ["red"]))).toEqual({ team: { $nin: ["red"] } });
        expect(m(rule("age", "not-equals", 5))).toEqual({ age: { $ne: 5 } });
        expect(m(rule("age", "is-not-empty"))).toEqual({ age: { $ne: null } });
    });
});

describe("OData", () => {
    test("rules and groups", () => {
        const g = group(
            "and",
            rule("name", "contains", "o'b"),
            rule("age", "between", 1, 5),
            group("or", rule("team", "in", ["red", "blue"]), rule("joined", "gte", "2026-01-01")),
        );
        expect(toOData(g, FIELDS)).toBe(
            "contains(tolower(name),tolower('o''b')) and (age ge 1 and age le 5) and (team in ('red','blue') or joined_on ge 2026-01-01)",
        );
    });
    test("not, empty, and the other operators", () => {
        expect(toOData({ ...group("and", rule("age", "lt", 3)), not: true }, FIELDS)).toBe(
            "not (age lt 3)",
        );
        expect(toOData(group("and"), FIELDS)).toBe("");
        const o = (r: FilterRule) => toOData(group("and", r), FIELDS);
        expect(o(rule("name", "is-empty"))).toBe("(name eq null or name eq '')");
        expect(o(rule("age", "not-between", 1, 5))).toBe("(age eq null or age lt 1 or age gt 5)");
        expect(o(rule("team", "not-in", ["red"]))).toBe("not (team in ('red'))");
        expect(o(rule("active", "is-true"))).toBe("active eq true");
        expect(o(rule("name", "starts-with", "a"))).toBe("startswith(tolower(name),tolower('a'))");
        expect(o(rule("name", "ends-with", "a"))).toBe("endswith(tolower(name),tolower('a'))");
        expect(o(rule("name", "not-contains", "a"))).toBe(
            "(name eq null or not contains(tolower(name),tolower('a')))",
        );
        expect(o(rule("age", "not-equals", 5))).toBe("age ne 5");
        expect(o(rule("age", "is-not-empty"))).toBe("age ne null");
    });
});

describe("formatFilter", () => {
    // P65-T15: a RegExp becomes {} in JSON, so the copied query lost the term.
    test("a copied MongoDB filter keeps a not-contains term, its punctuation and its case flag", () => {
        const g = group("and", rule("name", "not-contains", 'a.b (c)/d "e"'));
        const copied = JSON.parse(formatFilter(g, FIELDS, "mongo"));
        expect(copied).toEqual({
            name: { $not: { $regex: 'a\\.b \\(c\\)/d "e"', $options: "i" } },
        });
        expect(new RegExp(copied.name.$not.$regex, "i").test('X A.B (C)/D "E" y')).toBe(true);
        expect(new RegExp(copied.name.$not.$regex, "i").test('axb (c)/d "e"')).toBe(false);
    });
    const g = group("and", rule("name", "contains", "a"));
    test("each format", () => {
        expect(formatFilter(g, FIELDS, "json")).toContain('"operator": "contains"');
        expect(formatFilter(g, FIELDS, "sql")).toBe(`LOWER("name") LIKE LOWER('%a%') ESCAPE '\\'`);
        expect(formatFilter(g, FIELDS, "sql", "postgres")).toBe(`"name" ILIKE '%a%' ESCAPE '\\'`);
        expect(formatFilter(g, FIELDS, "mongo")).toContain("$regex");
        expect(formatFilter(g, FIELDS, "odata")).toBe("contains(tolower(name),tolower('a'))");
    });
});

describe("createGroup", () => {
    test("defaults to and", () => {
        expect(createGroup()).toMatchObject({ type: "group", combinator: "and", children: [] });
        expect(createGroup("or").combinator).toBe("or");
    });
});

// P65-T16: a missing value matches only the negative operators, negated or not, in every output as in the predicate.
describe("missing values", () => {
    const VALUES: [string, unknown, unknown?][] = [
        ["name", "an"],
        ["age", 5],
        ["age", 2, 6],
        ["joined", "2026-03-01"],
        ["joined", "2026-02-01", "2026-04-01"],
        ["team", "red"],
        ["team", ["red"]],
        ["active", undefined],
    ];
    const rules = VALUES.flatMap(([id, value, value2]) =>
        operatorsFor(FIELDS.find((f) => f.id === id))
            .map((operator) => rule(id, operator, value, value2))
            .filter((r) => !ruleIssue(r, FIELDS)),
    );
    const not = (g: FilterGroup): FilterGroup => ({ ...g, not: true });
    const other = rule("age", "gt", 3);
    const filters = rules.flatMap((r) => [
        group("and", r),
        not(group("and", r)),
        not(group("and", not(group("and", r)))),
        not(group("or", r, other)),
        not(group("and", r, other)),
    ]);
    // Text is null, empty or filled; the other types are null or filled. All lower case: MongoDB equality keeps case.
    const columns = {
        name: [null, "", "ann", "bob"],
        age: [null, 1, 5],
        joined_on: [null, "2026-01-01", "2026-03-01", "2026-06-01"],
        team: [null, "red", "blue"],
        active: [null, 0, 1],
    };
    const rows = Array.from({ length: 144 }, (_, i) => ({
        id: i,
        name: columns.name[i % 4],
        age: columns.age[i % 3],
        joined_on: columns.joined_on[Math.floor(i / 4) % 4],
        team: columns.team[Math.floor(i / 3) % 3],
        active: columns.active[Math.floor(i / 16) % 3],
    }));
    const record = (r: (typeof rows)[number]): Record<string, unknown> => ({
        ...r,
        joined: r.joined_on,
        active: r.active === null ? null : r.active === 1,
    });
    const expected = (g: FilterGroup) => {
        const keep = toPredicate(g, FIELDS);
        return rows.filter((r) => keep(record(r))).map((r) => r.id);
    };
    const text = (g: FilterGroup) => JSON.stringify(toJson(g, FIELDS));

    test.each([false, true])(
        "SQL run in SQLite finds the predicate's rows (inline %s)",
        (inline) => {
            const db = new DatabaseSync(":memory:");
            db.exec(
                "CREATE TABLE t (id INTEGER, name TEXT, age INTEGER, joined_on TEXT, team TEXT, active INTEGER)",
            );
            const insert = db.prepare("INSERT INTO t VALUES (?, ?, ?, ?, ?, ?)");
            for (const r of rows) insert.run(r.id, r.name, r.age, r.joined_on, r.team, r.active);
            const wrong: string[] = [];
            for (const g of filters) {
                const { sql, params } = toSql(g, FIELDS, { dialect: "sqlite", inline });
                const found = db
                    .prepare(`SELECT id FROM t WHERE ${sql} ORDER BY id`)
                    .all(...(params as string[]))
                    .map((r: unknown) => (r as { id: number }).id);
                if (found.join() !== expected(g).join()) wrong.push(text(g));
            }
            expect(wrong).toEqual([]);
        },
    );

    // The subset of MongoDB's query language toMongo writes: null matches a missing value, and only that, $ne, $nin and
    // $not match one, and no comparison does.
    const mongo = (query: Record<string, unknown>, doc: Record<string, unknown>): boolean =>
        Object.entries(query).every(([key, cond]) => {
            const each = () => cond as Record<string, unknown>[];
            if (key === "$and") return each().every((q) => mongo(q, doc));
            if (key === "$or") return each().some((q) => mongo(q, doc));
            if (key === "$nor") return !each().some((q) => mongo(q, doc));
            const value = doc[key] ?? null;
            if (cond === null || typeof cond !== "object") return value === cond;
            const operators = (o: Record<string, unknown>): boolean =>
                Object.entries(o).every(([op, arg]) => {
                    const a = arg as string;
                    const v = value as string;
                    if (op === "$options") return true;
                    if (op === "$regex")
                        return typeof value === "string" && new RegExp(a, "i").test(value);
                    if (op === "$not") return !operators(arg as Record<string, unknown>);
                    if (op === "$ne") return value !== arg;
                    if (op === "$in") return (arg as unknown[]).includes(value);
                    if (op === "$nin") return !(arg as unknown[]).includes(value);
                    if (value === null) return false;
                    if (op === "$lt") return v < a;
                    if (op === "$lte") return v <= a;
                    if (op === "$gt") return v > a;
                    if (op === "$gte") return v >= a;
                    throw new Error(`not modelled: ${op}`);
                });
            return operators(cond as Record<string, unknown>);
        });
    test("MongoDB's meaning of the query finds the predicate's rows", () => {
        const wrong = filters.filter((g) => {
            const query = toMongo(g, FIELDS);
            const found = rows.filter((r) => mongo(query, record(r))).map((r) => r.id);
            return found.join() !== expected(g).join();
        });
        expect(wrong.map(text)).toEqual([]);
    });

    test("OData says what a null is wherever OData would not answer true or false", () => {
        const one = (r: FilterRule, negated = false) =>
            toOData(negated ? not(group("and", r)) : group("and", r), FIELDS);
        expect(one(rule("name", "contains", "a"))).toBe("contains(tolower(name),tolower('a'))");
        expect(one(rule("name", "contains", "a"), true)).toBe(
            "not ((name ne null and contains(tolower(name),tolower('a'))))",
        );
        expect(one(rule("name", "starts-with", "a"), true)).toBe(
            "not ((name ne null and startswith(tolower(name),tolower('a'))))",
        );
        expect(one(rule("name", "ends-with", "a"), true)).toBe(
            "not ((name ne null and endswith(tolower(name),tolower('a'))))",
        );
        expect(one(rule("name", "not-contains", "a"))).toBe(
            "(name eq null or not contains(tolower(name),tolower('a')))",
        );
        expect(one(rule("age", "not-between", 2, 6))).toBe("(age eq null or age lt 2 or age gt 6)");
    });
});

describe("first-century dates (tasks.md P72-T8)", () => {
    // Date.UTC reads the years 0 to 99 as 1900 to 1999, so 0099-01-01 failed validation, the rule was dropped, and the
    // filter matched every row.
    for (const [day, other] of [
        ["0099-01-01", "1999-01-01"],
        ["0100-01-01", "2026-12-07"],
    ]) {
        test(`equals ${day} keeps that day and only that day`, () => {
            const g = group("and", rule("joined", "equals", day));
            expect(toSql(g, FIELDS)).toEqual({ sql: '"joined_on" = ?', params: [day] });
            const match = toPredicate(g, FIELDS);
            expect(match({ joined: day })).toBe(true);
            expect(match({ joined: other })).toBe(false);
            expect(match({ joined: "2026-12-07" })).toBe(false);
        });
    }
    test("an impossible leap day is still not a date, and a real one in year 0 is", () => {
        expect(isIsoDate("2026-02-29")).toBe(false);
        expect(isIsoDate("0100-02-29")).toBe(false);
        expect(isIsoDate("0000-02-29")).toBe(true);
        expect(isIsoDate("0099-01-01")).toBe(true);
    });
});
