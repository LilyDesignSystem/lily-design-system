// Vendored by bin/sync from lily-design-system-html-filter: source fe1fb31ab4666c0c, text f480f9d7d5bde1b4. Do not edit.
// search-text.ts
function foldText(text) {
    return text
        .normalize("NFD")
        .replace(/\p{M}+/gu, "")
        .toLowerCase();
}
function searchTerms(query) {
    return foldText(query).split(/\s+/).filter(Boolean);
}
function matchesSearch(text, query) {
    const terms = searchTerms(query);
    if (terms.length === 0) return true;
    const folded = foldText(text);
    return terms.every((term) => folded.includes(term));
}
function highlightSegments(text, query) {
    const terms = searchTerms(query);
    if (terms.length === 0 || text === "") return [{ text, match: false }];
    const chars = Array.from(text);
    const folded = chars.map((c) => Array.from(foldText(c)));
    if (folded.some((f) => f.length !== 1)) return [{ text, match: false }];
    const flat = folded.map((f) => f[0]);
    const marked = new Array(chars.length).fill(false);
    for (const term of terms) {
        const needle = Array.from(term);
        for (let at = 0; at + needle.length <= flat.length; at++) {
            if (needle.every((c, k) => flat[at + k] === c)) {
                for (let i = at; i < at + needle.length; i++) marked[i] = true;
            }
        }
    }
    const out = [];
    chars.forEach((c, i) => {
        const last = out[out.length - 1];
        if (last && last.match === marked[i]) last.text += c;
        else out.push({ text: c, match: marked[i] });
    });
    return out;
}

// filter-model.ts
var FilterError = class extends Error {};
var OPERATORS_BY_TYPE = {
    text: [
        "contains",
        "not-contains",
        "equals",
        "not-equals",
        "starts-with",
        "ends-with",
        "is-empty",
        "is-not-empty",
    ],
    number: [
        "equals",
        "not-equals",
        "gt",
        "gte",
        "lt",
        "lte",
        "between",
        "not-between",
        "is-empty",
        "is-not-empty",
    ],
    date: [
        "equals",
        "not-equals",
        "gt",
        "gte",
        "lt",
        "lte",
        "between",
        "not-between",
        "is-empty",
        "is-not-empty",
    ],
    "partial-date": [
        "equals",
        "not-equals",
        "gt",
        "gte",
        "lt",
        "lte",
        "between",
        "not-between",
        "is-empty",
        "is-not-empty",
    ],
    select: ["equals", "not-equals", "in", "not-in", "is-empty", "is-not-empty"],
    boolean: ["is-true", "is-false", "is-empty", "is-not-empty"],
};
var ALL_OPERATORS = [
    "contains",
    "not-contains",
    "equals",
    "not-equals",
    "starts-with",
    "ends-with",
    "gt",
    "gte",
    "lt",
    "lte",
    "between",
    "not-between",
    "in",
    "not-in",
    "is-empty",
    "is-not-empty",
    "is-true",
    "is-false",
];
var fieldType = (field) => field?.type ?? "text";
function operatorsFor(field) {
    return field?.operators?.length ? field.operators : OPERATORS_BY_TYPE[fieldType(field)];
}
function valueArity(operator) {
    switch (operator) {
        case "is-empty":
        case "is-not-empty":
        case "is-true":
        case "is-false":
            return 0;
        case "between":
        case "not-between":
            return 2;
        case "in":
        case "not-in":
            return "many";
        default:
            return 1;
    }
}
var counter = 0;
var newId = (prefix = "n") => `${prefix}${++counter}`;
function createRule(fields, fieldId) {
    const field = fields.find((f) => f.id === fieldId) ?? fields[0];
    return {
        type: "rule",
        id: newId("r"),
        field: field?.id ?? "",
        operator: operatorsFor(field)[0],
    };
}
var createGroup = (combinator = "and", children = []) => ({
    type: "group",
    id: newId("g"),
    combinator,
    children,
});
var EMPTY_FILTER = () => createGroup("and");
function updateNode(root, id, change) {
    if (root.id === id) {
        const next = change(root);
        return next && next.type === "group" ? next : root;
    }
    let changed = false;
    const children = [];
    for (const child of root.children) {
        if (child.id === id) {
            const next = change(child);
            changed = true;
            if (next) children.push(next);
        } else if (child.type === "group") {
            const next = updateNode(child, id, change);
            if (next !== child) changed = true;
            children.push(next);
        } else children.push(child);
    }
    return changed ? { ...root, children } : root;
}
var removeNode = (root, id) => updateNode(root, id, () => null);
function addNode(root, parentId, node) {
    return updateNode(root, parentId, (g) =>
        g.type === "group" ? { ...g, children: [...g.children, node] } : g,
    );
}
var clearFilter = (root) =>
    root.children.length === 0 && !root.not ? root : { ...root, not: false, children: [] };
function changeField(rule, fields, fieldId) {
    const field = fields.find((f) => f.id === fieldId);
    const operators = operatorsFor(field);
    return {
        ...rule,
        field: fieldId,
        operator: operators.includes(rule.operator) ? rule.operator : operators[0],
        value: void 0,
        value2: void 0,
    };
}
function changeOperator(rule, operator) {
    const arity = valueArity(operator);
    const wasMany = valueArity(rule.operator) === "many";
    return {
        ...rule,
        operator,
        value:
            arity === 0
                ? void 0
                : arity === "many"
                  ? wasMany
                      ? rule.value
                      : void 0
                  : wasMany
                    ? void 0
                    : rule.value,
        value2: arity === 2 ? rule.value2 : void 0,
    };
}
function rulesOf(group) {
    return group.children.flatMap((c) => (c.type === "rule" ? [c] : rulesOf(c)));
}
var ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
function isIsoDate(value) {
    if (typeof value !== "string") return false;
    const m = ISO_DATE.exec(value);
    if (!m) return false;
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const t = /* @__PURE__ */ new Date(0);
    t.setUTCFullYear(y, mo - 1, d);
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d;
}
var isNumber = (v) => typeof v === "number" && Number.isFinite(v);
function ruleIssue(rule, fields) {
    const field = fields.find((f) => f.id === rule.field);
    if (!field) return "unknown-field";
    if (!operatorsFor(field).includes(rule.operator)) return "unknown-operator";
    const type = fieldType(field);
    const arity = valueArity(rule.operator);
    if (arity === 0) return void 0;
    const check = (v) => {
        if (v === void 0 || v === null || v === "") return "missing-value";
        if (type === "number") return isNumber(v) ? void 0 : "invalid-value";
        if (type === "date" || type === "partial-date")
            return isIsoDate(v) ? void 0 : "invalid-value";
        if (type === "select")
            return typeof v === "string" && (field.options ?? []).some((o) => o.id === v)
                ? void 0
                : "unknown-option";
        return typeof v === "string" ? void 0 : "invalid-value";
    };
    if (arity === "many") {
        if (!Array.isArray(rule.value) || rule.value.length === 0) return "missing-value";
        for (const v of rule.value) {
            const issue = check(v);
            if (issue) return issue;
        }
        return void 0;
    }
    const first = check(rule.value);
    if (first) return first;
    if (arity === 2) {
        const second = check(rule.value2);
        if (second) return second;
        const [a, b] = [rule.value, rule.value2];
        if (a > b) return "range-order";
    }
    return void 0;
}
function normalise(group, fields) {
    const children = [];
    for (const child of group.children) {
        if (child.type === "rule") {
            if (!ruleIssue(child, fields)) children.push(child);
        } else {
            const inner = normalise(child, fields);
            if (inner) children.push(inner);
        }
    }
    return children.length ? { ...group, children } : null;
}
function isPartialDate(value) {
    if (typeof value !== "string") return false;
    if (/^\d{4}$/.test(value)) return true;
    if (/^\d{4}-\d{2}$/.test(value)) {
        const month = Number(value.slice(5, 7));
        return month >= 1 && month <= 12;
    }
    return isIsoDate(value);
}
var PARTIAL_LENGTHS = [4, 7, 10];
function checkedRelations(relations) {
    const known = relations.every((r) => r === "<" || r === "=" || r === ">");
    if (
        !known ||
        relations.length < 1 ||
        relations.length > 2 ||
        new Set(relations).size !== relations.length
    )
        throw new FilterError(
            `a partial-date atom needs one or two different relations, not ${JSON.stringify(relations)}`,
        );
    return relations;
}
function checkedList(list) {
    if (list.length === 0)
        throw new FilterError(
            "a partial-date `any` or `all` condition needs at least one condition",
        );
    return list;
}
var lastDayOfMonth = (year, month) => {
    const t = /* @__PURE__ */ new Date(0);
    t.setUTCFullYear(year, month, 0);
    return t.getUTCDate();
};
function boundRails(op, date) {
    const year = Number(date.slice(0, 4));
    const month = Number(date.slice(5, 7));
    const day = Number(date.slice(8, 10));
    const whenTrue = [];
    const whenFalse = [{ blank: true }];
    for (const length of PARTIAL_LENGTHS) {
        const key = date.slice(0, length);
        const first = length === 10 || (length === 7 ? day === 1 : month === 1 && day === 1);
        const last =
            length === 10 ||
            (length === 7 ? day === lastDayOfMonth(year, month) : month === 12 && day === 31);
        const t = [];
        const f = [];
        switch (op) {
            case "lt":
                t.push("<");
                f.push(">");
                if (first) f.push("=");
                break;
            case "lte":
                t.push("<");
                if (last) t.push("=");
                f.push(">");
                break;
            case "gt":
                t.push(">");
                f.push("<");
                if (last) f.push("=");
                break;
            case "gte":
                t.push(">");
                if (first) t.push("=");
                f.push("<");
                break;
            case "equals":
                if (length === 10) t.push("=");
                f.push("<", ">");
                break;
        }
        if (t.length) whenTrue.push({ atom: { length, relations: checkedRelations(t), key } });
        whenFalse.push({ atom: { length, relations: checkedRelations(f), key } });
    }
    return { whenTrue: { any: checkedList(whenTrue) }, whenFalse: { any: checkedList(whenFalse) } };
}
function partialDateRails(rule) {
    const v = rule.value;
    const swap = (r) => ({
        whenTrue: r.whenFalse,
        whenFalse: r.whenTrue,
    });
    const between = () => {
        const low = boundRails("gte", v);
        const high = boundRails("lte", rule.value2);
        return {
            whenTrue: { all: [low.whenTrue, high.whenTrue] },
            whenFalse: { any: [low.whenFalse, high.whenFalse] },
        };
    };
    switch (rule.operator) {
        case "lt":
        case "lte":
        case "gt":
        case "gte":
        case "equals":
            return boundRails(rule.operator, v);
        case "not-equals":
            return swap(boundRails("equals", v));
        case "between":
            return between();
        case "not-between":
            return swap(between());
        default:
            throw new FilterError("partialDateRails: not a comparison operator");
    }
}
function partialDateHolds(condition, raw) {
    if ("blank" in condition) return isBlank(raw);
    if ("any" in condition) return checkedList(condition.any).some((c) => partialDateHolds(c, raw));
    if ("all" in condition)
        return checkedList(condition.all).every((c) => partialDateHolds(c, raw));
    const { length, key } = condition.atom;
    const relations = checkedRelations(condition.atom.relations);
    if (!isPartialDate(raw) || raw.length !== length) return false;
    const relation = raw < key ? "<" : raw > key ? ">" : "=";
    return relations.includes(relation);
}
var isPartialComparison = (rule, field) =>
    fieldType(field) === "partial-date" &&
    rule.operator !== "is-empty" &&
    rule.operator !== "is-not-empty";
var asText = (v) => (v === null || v === void 0 ? "" : String(v));
var isBlank = (v) => v === null || v === void 0 || v === "" || (Array.isArray(v) && v.length === 0);
function cellOf(field, row) {
    const raw = row[field.id];
    const type = fieldType(field);
    if (!(raw instanceof Date) || (type !== "date" && type !== "partial-date")) return raw;
    return Number.isNaN(raw.getTime()) ? null : raw.toISOString().slice(0, 10);
}
function ruleMatches(rule, field, row) {
    const raw = cellOf(field, row);
    const type = fieldType(field);
    const { operator, value, value2 } = rule;
    switch (operator) {
        case "is-empty":
            return isBlank(raw);
        case "is-not-empty":
            return !isBlank(raw);
        case "is-true":
            return raw === true;
        case "is-false":
            return raw === false;
        case "contains":
            return foldText(asText(raw)).includes(foldText(asText(value)));
        case "not-contains":
            return !foldText(asText(raw)).includes(foldText(asText(value)));
        case "starts-with":
            return foldText(asText(raw)).startsWith(foldText(asText(value)));
        case "ends-with":
            return foldText(asText(raw)).endsWith(foldText(asText(value)));
        case "in":
            return Array.isArray(value) && value.some((v) => asText(raw) === asText(v));
        case "not-in":
            return !(Array.isArray(value) && value.some((v) => asText(raw) === asText(v)));
        default:
            break;
    }
    const left = type === "number" ? Number(raw) : asText(raw);
    const a = type === "number" ? Number(value) : asText(value);
    const b = type === "number" ? Number(value2) : asText(value2);
    if (isBlank(raw) || (typeof left === "number" && Number.isNaN(left)))
        return operator === "not-equals" || operator === "not-between";
    switch (operator) {
        case "equals":
            return type === "text" ? foldText(left) === foldText(a) : left === a;
        case "not-equals":
            return type === "text" ? foldText(left) !== foldText(a) : left !== a;
        case "gt":
            return left > a;
        case "gte":
            return left >= a;
        case "lt":
            return left < a;
        case "lte":
            return left <= a;
        case "between":
            return left >= a && left <= b;
        default:
            return left < a || left > b;
    }
}
function toPredicate(group, fields) {
    const tree = normalise(group, fields);
    if (!tree) return () => true;
    const byId = new Map(fields.map((f) => [f.id, f]));
    const test = (node, row) => {
        if (node.type === "rule") {
            const field = byId.get(node.field);
            if (!isPartialComparison(node, field)) return ruleMatches(node, field, row);
            const rails = partialDateRails(node);
            const raw = cellOf(field, row);
            if (partialDateHolds(rails.whenTrue, raw)) return true;
            return partialDateHolds(rails.whenFalse, raw) ? false : null;
        }
        const results = node.children.map((c) => test(c, row));
        const ok =
            node.combinator === "and"
                ? results.includes(false)
                    ? false
                    : results.includes(null)
                      ? null
                      : true
                : results.includes(true)
                  ? true
                  : results.includes(null)
                    ? null
                    : false;
        return node.not && ok !== null ? !ok : ok;
    };
    return (row) => test(tree, row) === true;
}
function toJson(group, fields) {
    const tree = normalise(group, fields);
    if (!tree) return null;
    const write = (g) => ({
        combinator: g.combinator,
        ...(g.not ? { not: true } : {}),
        rules: g.children.map((c) => {
            if (c.type === "group") return write(c);
            const out = { field: c.field, operator: c.operator };
            const arity = valueArity(c.operator);
            if (arity !== 0) out.value = c.value;
            if (arity === 2) out.value2 = c.value2;
            return out;
        }),
    });
    return write(tree);
}
function fromJson(json, fields) {
    const errors = [];
    const read = (node, path) => {
        if (typeof node !== "object" || node === null) {
            errors.push(`${path}: not an object`);
            return null;
        }
        const o = node;
        if (Array.isArray(o.rules)) {
            const combinator =
                o.combinator === "or"
                    ? "or"
                    : o.combinator === "and" || o.combinator === void 0
                      ? "and"
                      : null;
            if (!combinator) {
                errors.push(`${path}: unknown combinator`);
                return null;
            }
            const children = o.rules
                .map((r, i) => read(r, `${path}.rules[${i}]`))
                .filter((c) => c !== null);
            return {
                ...createGroup(combinator, children),
                ...(o.not === true ? { not: true } : {}),
            };
        }
        if (typeof o.field === "string" && typeof o.operator === "string") {
            const rule = {
                type: "rule",
                id: newId("r"),
                field: o.field,
                operator: o.operator,
                value: o.value,
                value2: o.value2,
            };
            const issue = ruleIssue(rule, fields);
            if (issue) {
                errors.push(`${path}: ${issue}`);
                return null;
            }
            return rule;
        }
        errors.push(`${path}: neither a rule nor a group`);
        return null;
    };
    const root = read(json, "$");
    if (root && root.type === "group") return { group: root, errors };
    return { group: root ? createGroup("and", [root]) : EMPTY_FILTER(), errors };
}
function hasPartialComparison(node, byId) {
    return node.type === "rule"
        ? isPartialComparison(node, byId.get(node.field))
        : node.children.some((c) => hasPartialComparison(c, byId));
}
function writeRails(node, byId, out) {
    if (node.type === "rule") {
        const field = byId.get(node.field);
        if (isPartialComparison(node, field)) {
            const rails2 = partialDateRails(node);
            return {
                whenTrue: () => out.condition(rails2.whenTrue, field),
                whenFalse: () => out.condition(rails2.whenFalse, field),
            };
        }
        return {
            whenTrue: () => out.plainRule(node),
            whenFalse: () => out.negate(out.plainRule(node)),
        };
    }
    if (!hasPartialComparison(node, byId))
        return {
            whenTrue: () => out.plainGroup(node),
            whenFalse: () => out.negate(out.plainGroup(node)),
        };
    const children = node.children.map((c) => writeRails(c, byId, out));
    const other = node.combinator === "and" ? "or" : "and";
    const rails = {
        whenTrue: () =>
            out.join(
                children.map((c) => c.whenTrue()),
                node.combinator,
            ),
        whenFalse: () =>
            out.join(
                children.map((c) => c.whenFalse()),
                other,
            ),
    };
    return node.not ? { whenTrue: rails.whenFalse, whenFalse: rails.whenTrue } : rails;
}
function relationOperator(relations) {
    const checked = checkedRelations(relations);
    const has = (r) => checked.includes(r);
    if (has("<") && has("=")) return "<=";
    if (has(">") && has("=")) return ">=";
    if (has("<") && has(">")) return "<>";
    return has("<") ? "<" : has(">") ? ">" : "=";
}
var LENGTH_PATTERN = { 4: "____", 7: "____-__", 10: "____-__-__" };
var IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/;
function quoteIdentifier(name, dialect) {
    if (!IDENTIFIER.test(name))
        throw new FilterError(`not a plain SQL identifier: ${JSON.stringify(name)}`);
    const open = dialect === "mysql" ? "`" : dialect === "mssql" ? "[" : '"';
    const close = dialect === "mysql" ? "`" : dialect === "mssql" ? "]" : '"';
    return name
        .split(".")
        .map((part) => open + part + close)
        .join(".");
}
var escapeLike = (text) => text.replace(/[\\%_]/g, (c) => `\\${c}`);
function sqlLiteral(value) {
    if (typeof value === "number") return String(value);
    if (typeof value === "boolean") return value ? "1" : "0";
    return `'${String(value).replace(/'/g, "''")}'`;
}
function toSql(group, fields, options = {}) {
    const { dialect = "ansi", inline = false } = options;
    const tree = normalise(group, fields);
    if (!tree) return { sql: "", params: [] };
    const byId = new Map(fields.map((f) => [f.id, f]));
    const params = [];
    const bind = (value) => {
        if (inline) return sqlLiteral(value);
        params.push(
            typeof value === "boolean" && (dialect === "mssql" || dialect === "sqlite")
                ? value
                    ? 1
                    : 0
                : value,
        );
        return dialect === "postgres"
            ? `$${params.length}`
            : dialect === "mssql"
              ? `@p${params.length}`
              : "?";
    };
    const escapeClause = dialect === "mysql" ? "ESCAPE '\\\\'" : "ESCAPE '\\'";
    const like = (column, pattern, negate) => {
        const op = negate ? "NOT LIKE" : "LIKE";
        if (dialect === "postgres")
            return `${column} ${negate ? "NOT ILIKE" : "ILIKE"} ${bind(pattern)} ${escapeClause}`;
        return `LOWER(${column}) ${op} LOWER(${bind(pattern)}) ${escapeClause}`;
    };
    const rule = (r, negated) => {
        const field = byId.get(r.field);
        const column = quoteIdentifier(field.column ?? field.id, dialect);
        const type = fieldType(field);
        const v = r.value;
        const orMissing = (x) => `(${column} IS NULL OR ${x})`;
        const present = (x) => (negated ? `(${column} IS NOT NULL AND ${x})` : x);
        switch (r.operator) {
            case "contains":
                return present(like(column, `%${escapeLike(String(v))}%`, false));
            case "not-contains":
                return orMissing(like(column, `%${escapeLike(String(v))}%`, true));
            case "starts-with":
                return present(like(column, `${escapeLike(String(v))}%`, false));
            case "ends-with":
                return present(like(column, `%${escapeLike(String(v))}`, false));
            // Text equality ignores case, to agree with the in-memory predicate; other types compare exactly.
            case "equals":
                return present(
                    type === "text"
                        ? `LOWER(${column}) = LOWER(${bind(v)})`
                        : `${column} = ${bind(v)}`,
                );
            case "not-equals":
                return orMissing(
                    type === "text"
                        ? `LOWER(${column}) <> LOWER(${bind(v)})`
                        : `${column} <> ${bind(v)}`,
                );
            case "gt":
                return present(`${column} > ${bind(v)}`);
            case "gte":
                return present(`${column} >= ${bind(v)}`);
            case "lt":
                return present(`${column} < ${bind(v)}`);
            case "lte":
                return present(`${column} <= ${bind(v)}`);
            case "between":
                return present(`${column} BETWEEN ${bind(v)} AND ${bind(r.value2)}`);
            case "not-between":
                return orMissing(`${column} NOT BETWEEN ${bind(v)} AND ${bind(r.value2)}`);
            case "in":
                return present(`${column} IN (${v.map(bind).join(", ")})`);
            case "not-in":
                return orMissing(`${column} NOT IN (${v.map(bind).join(", ")})`);
            // For text, "empty" means null or the empty string, as in the predicate; for other types only null can be empty.
            case "is-empty":
                return type === "text" || type === "partial-date"
                    ? `(${column} IS NULL OR ${column} = '')`
                    : `${column} IS NULL`;
            case "is-not-empty":
                return type === "text" || type === "partial-date"
                    ? `(${column} IS NOT NULL AND ${column} <> '')`
                    : `${column} IS NOT NULL`;
            case "is-true":
                return present(`${column} = ${bind(true)}`);
            case "is-false":
                return present(`${column} = ${bind(false)}`);
        }
    };
    const write = (g, top, negated) => {
        const under = negated || g.not === true;
        const parts = g.children.map((c) =>
            c.type === "rule" ? rule(c, under) : write(c, false, under),
        );
        const joined = parts.join(g.combinator === "and" ? " AND " : " OR ");
        if (g.not) return `NOT (${joined})`;
        return parts.length > 1 && !top ? `(${joined})` : joined;
    };
    if (!hasPartialComparison(tree, byId)) return { sql: write(tree, true, false), params };
    const condition = (c, field) => {
        const column = quoteIdentifier(field.column ?? field.id, dialect);
        if ("blank" in c) return `(${column} IS NULL OR ${column} = '')`;
        if ("atom" in c) {
            const op = relationOperator(c.atom.relations);
            const shape = `${column} LIKE '${LENGTH_PATTERN[c.atom.length]}'`;
            return `(${shape} AND ${column} ${op} ${bind(c.atom.key)})`;
        }
        const list = checkedList("any" in c ? c.any : c.all);
        const parts = list.map((x) => condition(x, field));
        return parts.length === 1 ? parts[0] : `(${parts.join("any" in c ? " OR " : " AND ")})`;
    };
    const rails = writeRails(tree, byId, {
        // Both rails may be negated, so these are written as if under a `NOT`.
        plainRule: (r) => rule(r, true),
        plainGroup: (g) => write(g, false, true),
        negate: (x) => `NOT (${x})`,
        join: (parts, combinator) =>
            parts.length === 1
                ? parts[0]
                : `(${parts.join(combinator === "and" ? " AND " : " OR ")})`,
        condition,
    });
    return { sql: rails.whenTrue(), params };
}
var escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function toMongo(group, fields) {
    const tree = normalise(group, fields);
    if (!tree) return {};
    const byId = new Map(fields.map((f) => [f.id, f]));
    const rule = (r) => {
        const field = byId.get(r.field);
        const key = field.column ?? field.id;
        const type = fieldType(field);
        const v = r.value;
        const regex = (source) => ({ $regex: source, $options: "i" });
        switch (r.operator) {
            case "contains":
                return { [key]: regex(escapeRegex(String(v))) };
            // Not a RegExp: the document is copied as JSON, which writes a RegExp as `{}`. MongoDB 4.0.7 and later takes `$regex` in `$not`.
            case "not-contains":
                return { [key]: { $not: regex(escapeRegex(String(v))) } };
            case "starts-with":
                return { [key]: regex(`^${escapeRegex(String(v))}`) };
            case "ends-with":
                return { [key]: regex(`${escapeRegex(String(v))}$`) };
            case "equals":
                return { [key]: v };
            case "not-equals":
                return { [key]: { $ne: v } };
            case "gt":
                return { [key]: { $gt: v } };
            case "gte":
                return { [key]: { $gte: v } };
            case "lt":
                return { [key]: { $lt: v } };
            case "lte":
                return { [key]: { $lte: v } };
            case "between":
                return { [key]: { $gte: v, $lte: r.value2 } };
            // No single operator means "outside a range", so it is two comparisons joined by `$or`.
            case "not-between":
                return {
                    $or: [{ [key]: null }, { [key]: { $lt: v } }, { [key]: { $gt: r.value2 } }],
                };
            case "in":
                return { [key]: { $in: v } };
            case "not-in":
                return { [key]: { $nin: v } };
            case "is-empty":
                return type === "text" || type === "partial-date"
                    ? { $or: [{ [key]: null }, { [key]: "" }] }
                    : { [key]: null };
            case "is-not-empty":
                return type === "text" || type === "partial-date"
                    ? { $and: [{ [key]: { $ne: null } }, { [key]: { $ne: "" } }] }
                    : { [key]: { $ne: null } };
            case "is-true":
                return { [key]: true };
            case "is-false":
                return { [key]: false };
        }
    };
    const write = (g) => {
        const parts = g.children.map((c) => (c.type === "rule" ? rule(c) : write(c)));
        const body =
            parts.length === 1 ? parts[0] : { [g.combinator === "and" ? "$and" : "$or"]: parts };
        return g.not ? { $nor: [body] } : body;
    };
    if (!hasPartialComparison(tree, byId)) return write(tree);
    const MONGO_OP = { "<": "$lt", ">": "$gt", "<=": "$lte", ">=": "$gte", "<>": "$ne" };
    const condition = (c, field) => {
        const key = field.column ?? field.id;
        if ("blank" in c) return { $or: [{ [key]: null }, { [key]: "" }] };
        if ("atom" in c) {
            const op = relationOperator(c.atom.relations);
            const shape = { [key]: { $regex: `^.{${c.atom.length}}$` } };
            const compare =
                op === "=" ? { [key]: c.atom.key } : { [key]: { [MONGO_OP[op]]: c.atom.key } };
            return { $and: [shape, compare] };
        }
        const list = checkedList("any" in c ? c.any : c.all);
        const parts = list.map((x) => condition(x, field));
        return parts.length === 1 ? parts[0] : { ["any" in c ? "$or" : "$and"]: parts };
    };
    const rails = writeRails(tree, byId, {
        plainRule: rule,
        plainGroup: write,
        negate: (x) => ({ $nor: [x] }),
        join: (parts, combinator) =>
            parts.length === 1 ? parts[0] : { [combinator === "and" ? "$and" : "$or"]: parts },
        condition,
    });
    return rails.whenTrue();
}
var odataString = (v) => `'${String(v).replace(/'/g, "''")}'`;
function toOData(group, fields) {
    const tree = normalise(group, fields);
    if (!tree) return "";
    const byId = new Map(fields.map((f) => [f.id, f]));
    const rule = (r, negated) => {
        const field = byId.get(r.field);
        const name = field.column ?? field.id;
        const type = fieldType(field);
        const lit = (v2) =>
            type === "number" ? String(v2) : type === "date" ? String(v2) : odataString(v2);
        const v = r.value;
        const orMissing = (x) => `(${name} eq null or ${x})`;
        const present = (x) => (negated ? `(${name} ne null and ${x})` : x);
        switch (r.operator) {
            case "contains":
                return present(`contains(tolower(${name}),tolower(${odataString(v)}))`);
            case "not-contains":
                return orMissing(`not contains(tolower(${name}),tolower(${odataString(v)}))`);
            case "starts-with":
                return present(`startswith(tolower(${name}),tolower(${odataString(v)}))`);
            case "ends-with":
                return present(`endswith(tolower(${name}),tolower(${odataString(v)}))`);
            case "equals":
                return `${name} eq ${lit(v)}`;
            case "not-equals":
                return `${name} ne ${lit(v)}`;
            case "gt":
                return `${name} gt ${lit(v)}`;
            case "gte":
                return `${name} ge ${lit(v)}`;
            case "lt":
                return `${name} lt ${lit(v)}`;
            case "lte":
                return `${name} le ${lit(v)}`;
            case "between":
                return `(${name} ge ${lit(v)} and ${name} le ${lit(r.value2)})`;
            case "not-between":
                return orMissing(`${name} lt ${lit(v)} or ${name} gt ${lit(r.value2)}`);
            // The `in` operator needs OData 4.01 or later; a 4.0 service would need an `or` chain instead.
            case "in":
                return `${name} in (${v.map(lit).join(",")})`;
            case "not-in":
                return `not (${name} in (${v.map(lit).join(",")}))`;
            case "is-empty":
                return type === "text" || type === "partial-date"
                    ? `(${name} eq null or ${name} eq '')`
                    : `${name} eq null`;
            case "is-not-empty":
                return type === "text" || type === "partial-date"
                    ? `(${name} ne null and ${name} ne '')`
                    : `${name} ne null`;
            case "is-true":
                return `${name} eq true`;
            case "is-false":
                return `${name} eq false`;
        }
    };
    const write = (g, top, negated) => {
        const under = negated || g.not === true;
        const parts = g.children.map((c) =>
            c.type === "rule" ? rule(c, under) : write(c, false, under),
        );
        const joined = parts.join(g.combinator === "and" ? " and " : " or ");
        if (g.not) return `not (${joined})`;
        return parts.length > 1 && !top ? `(${joined})` : joined;
    };
    if (!hasPartialComparison(tree, byId)) return write(tree, true, false);
    const ODATA_OP = {
        "<": "lt",
        ">": "gt",
        "=": "eq",
        "<=": "le",
        ">=": "ge",
        "<>": "ne",
    };
    const condition = (c, field) => {
        const name = field.column ?? field.id;
        if ("blank" in c) return `(${name} eq null or ${name} eq '')`;
        if ("atom" in c) {
            const op = relationOperator(c.atom.relations);
            const shape = `length(${name}) eq ${c.atom.length}`;
            return `(${shape} and ${name} ${ODATA_OP[op]} ${odataString(c.atom.key)})`;
        }
        const list = checkedList("any" in c ? c.any : c.all);
        const parts = list.map((x) => condition(x, field));
        return `(${parts.join("any" in c ? " or " : " and ")})`;
    };
    const rails = writeRails(tree, byId, {
        plainRule: (r) => rule(r, true),
        plainGroup: (g) => write(g, false, true),
        negate: (x) => `not (${x})`,
        join: (parts, combinator) =>
            parts.length === 1
                ? parts[0]
                : `(${parts.join(combinator === "and" ? " and " : " or ")})`,
        condition,
    });
    return rails.whenTrue();
}
function formatFilter(group, fields, format, dialect = "ansi") {
    switch (format) {
        case "json":
            return JSON.stringify(toJson(group, fields), null, 2);
        case "sql":
            return toSql(group, fields, { dialect, inline: true }).sql;
        case "mongo":
            return JSON.stringify(toMongo(group, fields), null, 2);
        case "odata":
            return toOData(group, fields);
    }
}

// filter-builder.ts
function parseTyped(type, raw) {
    if (raw === "") return void 0;
    return type === "number" ? Number(raw) : raw;
}
var textOf = (v) =>
    v === void 0 || v === null || (typeof v === "number" && Number.isNaN(v)) ? "" : String(v);
function numberRules(root) {
    const numbers = /* @__PURE__ */ new Map();
    let n = 0;
    const walk = (g) => {
        for (const child of g.children) {
            if (child.type === "rule") numbers.set(child.id, ++n);
            else walk(child);
        }
    };
    walk(root);
    return numbers;
}
function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
        if (value === void 0 || value === false) continue;
        node.setAttribute(name, value === true ? "" : value);
    }
    for (const child of children) {
        if (child === null || child === false) continue;
        node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
}
var FilterBuilder = class extends HTMLElement {
    static get observedAttributes() {
        return ["label", "format", "dialect", "max-depth", "readonly"];
    }
    #fields = [];
    #labels;
    #value = EMPTY_FILTER();
    // The filter a form reset restores: the last one the consumer set through `value` (user edits do not change it).
    #initial = this.#value;
    #form = null;
    #resetTimer;
    #onChange;
    #status = "";
    #focusKey = null;
    // ---- Properties ----
    /** What can be filtered on. */
    get fields() {
        return [...this.#fields];
    }
    set fields(v) {
        this.#fields = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }
    /** Every string the filter shows. Required: with none, nothing is rendered. */
    get labels() {
        return this.#labels;
    }
    set labels(v) {
        this.#labels = v;
        this.#render();
    }
    /** The filter. Every change is a new object, never a mutation. */
    get value() {
        return this.#value;
    }
    set value(v) {
        this.#value = v ?? EMPTY_FILTER();
        this.#initial = this.#value;
        this.#beforeClear = null;
        this.#render();
    }
    /** Called with the new filter after every change (the `filterchange` event carries it too). */
    get onChange() {
        return this.#onChange;
    }
    set onChange(fn) {
        this.#onChange = typeof fn === "function" ? fn : void 0;
    }
    /** Accessible name of the whole filter. */
    get label() {
        return this.getAttribute("label") ?? "";
    }
    set label(v) {
        this.setAttribute("label", v);
    }
    /** Show the filter written out in this format under the builder. Needs `labels.output`. */
    get format() {
        const f = this.getAttribute("format");
        return f === "json" || f === "sql" || f === "mongo" || f === "odata" ? f : void 0;
    }
    set format(v) {
        if (v) this.setAttribute("format", v);
        else this.removeAttribute("format");
    }
    /** SQL dialect for `format="sql"`. Default `ansi`. */
    get dialect() {
        const d = this.getAttribute("dialect");
        return d === "postgres" || d === "mysql" || d === "sqlite" || d === "mssql" ? d : "ansi";
    }
    set dialect(v) {
        this.setAttribute("dialect", v);
    }
    /** The deepest group nesting offered (1 = no nested groups). Default 3. */
    get maxDepth() {
        const n = Number(this.getAttribute("max-depth"));
        return this.hasAttribute("max-depth") && Number.isFinite(n) ? n : 3;
    }
    set maxDepth(v) {
        this.setAttribute("max-depth", String(v));
    }
    /** Show the filter without letting it be edited. */
    get readonly() {
        return this.hasAttribute("readonly");
    }
    set readonly(v) {
        this.toggleAttribute("readonly", !!v);
    }
    // ---- Lifecycle ----
    connectedCallback() {
        this.#render();
        this.#form = this.closest("form");
        this.#form?.addEventListener("reset", this.#onFormReset);
    }
    disconnectedCallback() {
        clearTimeout(this.#resetTimer);
        this.#form?.removeEventListener("reset", this.#onFormReset);
        this.#form = null;
    }
    // Form reset (tasks.md P10-T9): inside a <form>, a reset rewrites every editor field's DOM to its empty default
    // without telling this element, so the fields would show "" while `value` keeps the user's filter. Restore the
    // filter the consumer last set, one tick later (after the browser has reset the DOM) and not when the reset was
    // cancelled; the commit rebuilds the editor, so every field is redrawn. Same as the Svelte reference.
    #onFormReset = (event) => {
        clearTimeout(this.#resetTimer);
        this.#resetTimer = setTimeout(() => {
            if (!event.defaultPrevented) this.#commit(this.#initial);
        }, 0);
    };
    attributeChangedCallback() {
        this.#render();
    }
    // ---- Editing ----
    // One level of undo for "remove all" (tasks.md P48-T11): the filter before it, kept until the next commit or a new
    // `value` from the app. `#commit` takes it as its third argument, because it renders.
    #beforeClear = null;
    #commit(next, rebuild = true, beforeClear = null) {
        this.#beforeClear = beforeClear;
        this.#value = next;
        this.#onChange?.(next);
        this.dispatchEvent(
            new CustomEvent("filterchange", {
                detail: next,
                bubbles: true,
                composed: true,
            }),
        );
        if (rebuild) this.#render();
        else this.#renderOutput();
    }
    #setRule(id, change, rebuild = true) {
        if (this.readonly) return;
        this.#commit(
            updateNode(this.#value, id, (node) => (node.type === "rule" ? change(node) : node)),
            rebuild,
        );
    }
    #setGroup(id, change) {
        if (this.readonly) return;
        this.#commit(
            updateNode(this.#value, id, (node) => (node.type === "group" ? change(node) : node)),
        );
    }
    #addRule(groupId) {
        if (this.readonly || this.#fields.length === 0 || !this.#labels) return;
        const rule = createRule(this.#fields);
        const next = addNode(this.#value, groupId, rule);
        this.#focusKey = `${rule.id}:field`;
        this.#status =
            this.#labels.ruleAdded?.(numberRules(next).get(rule.id) ?? 0) ?? this.#status;
        this.#commit(next);
    }
    #addGroup(parentId, depth) {
        if (this.readonly || depth >= this.maxDepth || !this.#labels) return;
        const group = createGroup("and", this.#fields.length ? [createRule(this.#fields)] : []);
        const first = group.children[0];
        if (first) this.#focusKey = `${first.id}:field`;
        this.#status = this.#labels.groupAdded?.(depth + 1) ?? this.#status;
        this.#commit(addNode(this.#value, parentId, group));
    }
    #removeRule(rule, groupId) {
        if (this.readonly || !this.#labels) return;
        const n = numberRules(this.#value).get(rule.id) ?? 0;
        this.#focusKey = `${groupId}:add-rule`;
        this.#status = this.#labels.ruleRemoved?.(n) ?? this.#status;
        this.#commit(removeNode(this.#value, rule.id));
    }
    #removeGroup(group, parentId, depth) {
        if (this.readonly || !this.#labels) return;
        this.#focusKey = `${parentId}:add-rule`;
        this.#status = this.#labels.groupRemoved?.(depth) ?? this.#status;
        this.#commit(removeNode(this.#value, group.id));
    }
    /** Remove every condition and group, then put focus on the filter's own "Add condition", since the button goes. */
    #clearAll() {
        if (this.readonly || !this.#labels) return;
        this.#focusKey = `${this.#value.id}:add-rule`;
        this.#status = this.#labels.allRemoved ?? this.#status;
        const before = this.#value;
        this.#commit(clearFilter(before), true, before);
    }
    /** Put back the filter "remove all" removed, then focus "remove all", which is back. */
    #undoClearAll() {
        const before = this.#beforeClear;
        if (this.readonly || !this.#labels?.undoClearAll || !before) return;
        this.#focusKey = "clear-all";
        this.#status = this.#labels.allRestored ?? this.#status;
        this.#commit(before);
    }
    #toggleOption(rule, optionId, checked) {
        const current = Array.isArray(rule.value) ? rule.value : [];
        const next = checked
            ? [...current.filter((v) => v !== optionId), optionId]
            : current.filter((v) => v !== optionId);
        this.#focusKey = `${rule.id}:choice:${optionId}`;
        this.#setRule(rule.id, (r) => ({ ...r, value: next.length ? next : void 0 }));
    }
    // ---- Rendering ----
    /** The focus key of the control that has focus now, so a rebuild can give it back. */
    #activeKey() {
        const active = document.activeElement;
        return active && this.contains(active) ? active.getAttribute("data-focus-key") : null;
    }
    #render() {
        if (!this.isConnected) return;
        const labels = this.#labels;
        const keep = this.#focusKey ?? this.#activeKey();
        this.#focusKey = null;
        if (!labels) {
            this.replaceChildren();
            return;
        }
        const ruleNumbers = numberRules(this.#value);
        const fieldById = new Map(this.#fields.map((f) => [f.id, f]));
        const readonly = this.readonly;
        const maxDepth = this.maxDepth;
        const valueEditor = (rule, field) => {
            const type = fieldType(field);
            const arity = valueArity(rule.operator);
            if (arity === 1 || arity === 2) {
                if (type === "select") {
                    const select = el(
                        "select",
                        {
                            class: "filter-value",
                            "aria-label": labels.value,
                            disabled: readonly,
                            "data-focus-key": `${rule.id}:value`,
                        },
                        el("option", { value: "" }, labels.choose ?? ""),
                        ...(field.options ?? []).map((option) =>
                            el("option", { value: option.id }, option.label),
                        ),
                    );
                    select.value = textOf(rule.value);
                    select.addEventListener("change", () =>
                        this.#setRule(rule.id, (r) => ({
                            ...r,
                            value: parseTyped("text", select.value),
                        })),
                    );
                    return [select];
                }
                const inputType =
                    type === "number"
                        ? "number"
                        : type === "date" || type === "partial-date"
                          ? "date"
                          : "text";
                const make = (cls, name, stored, key, focusKey) => {
                    const input = el("input", {
                        class: cls,
                        type: inputType,
                        inputmode: type === "number" ? "decimal" : void 0,
                        "aria-label": name,
                        readonly,
                        "data-focus-key": focusKey,
                    });
                    input.value = textOf(stored);
                    input.addEventListener("input", () =>
                        this.#setRule(
                            rule.id,
                            (r) => ({ ...r, [key]: parseTyped(type, input.value) }),
                            false,
                        ),
                    );
                    return input;
                };
                const first = make(
                    "filter-value",
                    arity === 2 ? labels.valueFrom : labels.value,
                    rule.value,
                    "value",
                    `${rule.id}:value`,
                );
                return arity === 2
                    ? [
                          first,
                          make(
                              "filter-value filter-value-to",
                              labels.valueTo,
                              rule.value2,
                              "value2",
                              `${rule.id}:value2`,
                          ),
                      ]
                    : [first];
            }
            if (arity === "many") {
                return [
                    el(
                        "div",
                        { class: "filter-choices", role: "group", "aria-label": labels.value },
                        ...(field.options ?? []).map((option) => {
                            const box = el("input", {
                                type: "checkbox",
                                disabled: readonly,
                                "data-focus-key": `${rule.id}:choice:${option.id}`,
                            });
                            box.checked =
                                Array.isArray(rule.value) && rule.value.includes(option.id);
                            box.addEventListener("change", () =>
                                this.#toggleOption(rule, option.id, box.checked),
                            );
                            return el("label", { class: "filter-choice" }, box, option.label);
                        }),
                    ),
                ];
            }
            return [];
        };
        const ruleView = (rule, group) => {
            const field = fieldById.get(rule.field);
            const n = ruleNumbers.get(rule.id) ?? 0;
            const fieldSelect = el(
                "select",
                {
                    class: "filter-field",
                    "data-filter-field": rule.id,
                    "aria-label": labels.field,
                    disabled: readonly,
                    "data-focus-key": `${rule.id}:field`,
                },
                ...this.#fields.map((f) => el("option", { value: f.id }, f.label)),
            );
            fieldSelect.value = rule.field;
            fieldSelect.addEventListener("change", () =>
                this.#setRule(rule.id, (r) => changeField(r, this.#fields, fieldSelect.value)),
            );
            const parts = [fieldSelect];
            if (field) {
                const operatorSelect = el(
                    "select",
                    {
                        class: "filter-operator",
                        "aria-label": labels.operator,
                        disabled: readonly,
                        "data-focus-key": `${rule.id}:operator`,
                    },
                    ...operatorsFor(field).map((op) =>
                        el("option", { value: op }, labels.operatorName(op, field)),
                    ),
                );
                operatorSelect.value = rule.operator;
                operatorSelect.addEventListener("change", () =>
                    this.#setRule(rule.id, (r) => changeOperator(r, operatorSelect.value)),
                );
                parts.push(operatorSelect, ...valueEditor(rule, field));
            }
            if (!readonly) {
                const remove = el(
                    "button",
                    {
                        type: "button",
                        class: "filter-remove-rule-button",
                        "data-focus-key": `${rule.id}:remove`,
                    },
                    labels.removeRule(n),
                );
                remove.addEventListener("click", () => this.#removeRule(rule, group.id));
                parts.push(remove);
            }
            return el(
                "div",
                {
                    class: "filter-rule",
                    role: "group",
                    "aria-label": labels.rule(n),
                    "data-rule-id": rule.id,
                },
                ...parts,
            );
        };
        const groupView = (group, depth, parentId) => {
            const combinator = el(
                "select",
                {
                    class: "filter-combinator",
                    "aria-label": labels.combinator,
                    disabled: readonly,
                    "data-focus-key": `${group.id}:combinator`,
                },
                el("option", { value: "and" }, labels.and),
                el("option", { value: "or" }, labels.or),
            );
            combinator.value = group.combinator;
            combinator.addEventListener("change", () =>
                this.#setGroup(group.id, (g) => ({
                    ...g,
                    combinator: combinator.value === "or" ? "or" : "and",
                })),
            );
            const not = el("input", {
                type: "checkbox",
                disabled: readonly,
                "data-focus-key": `${group.id}:not`,
            });
            not.checked = !!group.not;
            not.addEventListener("change", () =>
                this.#setGroup(group.id, (g) => ({ ...g, not: not.checked || void 0 })),
            );
            const header = el(
                "div",
                { class: "filter-group-header" },
                combinator,
                el("label", { class: "filter-not" }, not, labels.not),
            );
            if (parentId !== null && !readonly) {
                const remove = el(
                    "button",
                    {
                        type: "button",
                        class: "filter-remove-group-button",
                        "data-focus-key": `${group.id}:remove`,
                    },
                    labels.removeGroup(depth),
                );
                remove.addEventListener("click", () => this.#removeGroup(group, parentId, depth));
                header.append(remove);
            }
            const list = el(
                "ul",
                { class: "filter-rules" },
                ...group.children.map((child) =>
                    el(
                        "li",
                        { class: "filter-item" },
                        child.type === "group"
                            ? groupView(child, depth + 1, group.id)
                            : ruleView(child, group),
                    ),
                ),
            );
            const view = el(
                "div",
                {
                    class: "filter-group",
                    role: "group",
                    "aria-label": labels.group(depth),
                    "data-depth": String(depth),
                    "data-group-id": group.id,
                },
                header,
                group.children.length === 0 && labels.empty
                    ? el("p", { class: "filter-empty" }, labels.empty)
                    : null,
                list,
            );
            if (!readonly) {
                const addRule = el(
                    "button",
                    {
                        type: "button",
                        class: "filter-add-rule-button",
                        "data-filter-add-rule": group.id,
                        "data-focus-key": `${group.id}:add-rule`,
                    },
                    labels.addRule,
                );
                addRule.addEventListener("click", () => this.#addRule(group.id));
                const actions = el("div", { class: "filter-group-actions" }, addRule);
                if (depth < maxDepth) {
                    const addGroup = el(
                        "button",
                        {
                            type: "button",
                            class: "filter-add-group-button",
                            "data-focus-key": `${group.id}:add-group`,
                        },
                        labels.addGroup,
                    );
                    addGroup.addEventListener("click", () => this.#addGroup(group.id, depth));
                    actions.append(addGroup);
                }
                view.append(actions);
            }
            return view;
        };
        const format = this.format;
        let clearAll = null;
        if (labels.clearAll && !readonly && (this.#value.children.length > 0 || this.#value.not)) {
            clearAll = el(
                "button",
                { type: "button", class: "filter-clear-all", "data-focus-key": "clear-all" },
                labels.clearAll,
            );
            clearAll.addEventListener("click", () => this.#clearAll());
        } else if (labels.undoClearAll && !readonly && this.#beforeClear) {
            clearAll = el(
                "button",
                { type: "button", class: "filter-undo-clear-all" },
                labels.undoClearAll,
            );
            clearAll.addEventListener("click", () => this.#undoClearAll());
        }
        const root = el(
            "div",
            {
                class: `filter ${this.getAttribute("class") ?? ""}`.trim(),
                role: "group",
                "aria-label": this.label,
                "data-readonly": readonly || void 0,
            },
            labels.summary
                ? el("p", { class: "filter-summary" }, labels.summary(ruleNumbers.size))
                : null,
            clearAll,
            groupView(this.#value, 1, null),
            format && labels.output
                ? el(
                      "div",
                      {
                          class: "filter-output",
                          role: "group",
                          "aria-label": labels.output,
                          "data-format": format,
                      },
                      el("pre", { class: "filter-output-text" }, this.#outputText()),
                  )
                : null,
            el("p", { class: "filter-status", "aria-live": "polite" }, this.#status),
        );
        this.replaceChildren(root);
        if (keep) this.querySelector(`[data-focus-key="${CSS.escape(keep)}"]`)?.focus();
    }
    #outputText() {
        const format = this.format;
        return format && this.#labels?.output
            ? formatFilter(this.#value, this.#fields, format, this.dialect)
            : "";
    }
    #renderOutput() {
        const text = this.querySelector(".filter-output-text");
        if (text) text.textContent = this.#outputText();
    }
};

// index.ts
if (typeof customElements !== "undefined" && !customElements.get("filter-builder")) {
    customElements.define("filter-builder", FilterBuilder);
}
export {
    ALL_OPERATORS,
    EMPTY_FILTER,
    FilterBuilder,
    FilterError,
    addNode,
    changeField,
    changeOperator,
    createGroup,
    createRule,
    fieldType,
    foldText,
    formatFilter,
    fromJson,
    highlightSegments,
    isIsoDate,
    matchesSearch,
    newId,
    normalise,
    operatorsFor,
    removeNode,
    ruleIssue,
    rulesOf,
    searchTerms,
    toJson,
    toMongo,
    toOData,
    toPredicate,
    toSql,
    updateNode,
    valueArity,
};
