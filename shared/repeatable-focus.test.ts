// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest";
import { appendRow, finishRowChange, rowChange } from "./repeatable-focus.js";

afterEach(() => document.body.replaceChildren());

function setup(shadow = false) {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = shadow ? host.attachShadow({ mode: "open" }) : document;
    const parent = shadow ? scope : host;
    const root = parent.appendChild(document.createElement("fieldset"));
    root.className = "repeatable-fieldset";
    root.innerHTML = '<button class="repeatable-fieldset-add">Add</button>';
    const add = root.querySelector("button")!;
    const append = (html: string) => {
        const row = document.createElement("fieldset");
        row.className = "repeatable-fieldset-item";
        row.tabIndex = -1;
        row.innerHTML = html + '<button class="repeatable-fieldset-remove">Remove</button>';
        root.insertBefore(row, add);
        return row;
    };
    const event = { currentTarget: add, defaultPrevented: false };
    return { root, scope, append, add, event };
}

test("rejects orphaned, cancelled, disabled and stale controls", () => {
    const { add, event } = setup();
    expect(rowChange({ ...event, currentTarget: null }, 0)).toBeUndefined();
    expect(rowChange({ ...event, defaultPrevented: true }, 0)).toBeUndefined();
    add.disabled = true;
    expect(rowChange(event, 0)).toBeUndefined();
    add.disabled = false;
    add.remove();
    expect(rowChange(event, 0)).toBeUndefined();
    const { append: insert } = setup();
    const currentTarget = insert("").querySelector("button")!;
    insert("");
    for (const index of [-1, 1, 2]) {
        expect(rowChange({ ...event, currentTarget }, 2, index)).toBeUndefined();
    }
});

test("skips unavailable controls, closed details, hidden ancestors and the remove action", () => {
    const { add, append, event } = setup();
    add.focus();
    const change = rowChange(event, 0)!;
    expect(finishRowChange(change)).toBe(false);
    const row = append(
        '<input type="hidden"><input disabled><input tabindex="-1"><div hidden><input></div><div inert><textarea></textarea></div><div aria-hidden="true"><button>Action</button></div><details><input></details><div style="display:none"><input></div><input style="visibility:hidden"><span tabindex="0"></span><textarea></textarea>',
    );
    const hidden = row.querySelector("span")!;
    hidden.checkVisibility = () => false;
    expect(finishRowChange(change)).toBe(true);
    expect(document.activeElement).toBe(row.lastElementChild!.previousElementSibling);
    row.remove();
    const fallback = append("<details><summary>Details</summary><input></details>");
    const summary = fallback.querySelector("summary")!;
    summary.checkVisibility = () => true;
    finishRowChange(change);
    expect(document.activeElement).toBe(summary);
    fallback.remove();
    add.focus();
    const empty = append("");
    finishRowChange(change);
    expect(document.activeElement).toBe(empty);
});

test("ignores a nested add button when a removal returns focus to the outer add", () => {
    const { append, scope, add } = setup(true);
    append(
        '<fieldset class="repeatable-fieldset"><fieldset class="repeatable-fieldset-item"></fieldset><button class="repeatable-fieldset-add">Nested</button></fieldset>',
    );
    const row = append("");
    const trigger = row.querySelector("button")!;
    trigger.focus();
    const change = rowChange({ currentTarget: trigger, defaultPrevented: false }, 2, 1)!;
    row.remove();
    expect(finishRowChange(change)).toBe(true);
    expect(scope.activeElement).toBe(add);
});

test("honours focus chosen in the callback or forwarded by a field", () => {
    const { root, append, event } = setup();
    const change = rowChange(event, 0)!;
    const row = append("<input><input>");
    const [first, second] = row.querySelectorAll("input");
    second.focus();
    expect(finishRowChange(change)).toBe(true);
    expect(document.activeElement).toBe(second);
    second.blur();
    first.addEventListener("focus", () => second.focus());
    finishRowChange(change);
    expect(document.activeElement).toBe(second);
    root.remove();
    expect(finishRowChange(change)).toBe(false);
});

test("continues after a focus attempt fails and stops on an already focused field", () => {
    const { append, event } = setup();
    const change = rowChange(event, 0)!;
    const row = append("<input><textarea></textarea>");
    const first = row.querySelector("input")!;
    first.focus = () => {};
    finishRowChange(change);
    const field = row.querySelector("textarea")!;
    expect(document.activeElement).toBe(field);
    finishRowChange({ ...change, previous: field });
    expect(document.activeElement).toBe(field);
});

test("requires the current rows and an active group even for programmatic actions", () => {
    const { root, append, event } = setup();
    const row = append("");
    expect(rowChange(event, 0)).toBeUndefined();
    const remove = { ...event, currentTarget: row.querySelector("button")! };
    expect(rowChange(remove, 2, 0)).toBeUndefined();
    for (const attribute of ["inert", "hidden"]) {
        root.setAttribute(attribute, "");
        expect(rowChange(event, 1)).toBeUndefined();
        expect(rowChange(remove, 1, 0)).toBeUndefined();
        root.removeAttribute(attribute);
    }
    expect(rowChange(event, 1)?.index).toBe(1);
});

test("a newly hidden group never takes focus from another field", () => {
    const { root, append, event } = setup();
    const outside = document.body.appendChild(document.createElement("input"));
    outside.focus();
    const change = rowChange(event, 0)!;
    append("<input>");
    root.hidden = true;
    expect(finishRowChange(change)).toBe(false);
    expect(document.activeElement).toBe(outside);
});

test("an added row skips unavailable fields and any negative tab index", () => {
    const { append, event } = setup();
    const change = rowChange(event, 0)!;
    const row = append(
        '<input aria-disabled="true"><button tabindex="-2">Skip</button><input tabindex="0">',
    );
    expect(finishRowChange(change)).toBe(true);
    expect(document.activeElement).toBe(row.querySelector('[tabindex="0"]'));
});

test("appends only while the rows and the add button are still current", () => {
    const { append, event, add } = setup();
    append("");
    const change = rowChange(event, 1)!;
    let rows = ["A"];
    const attempt = (during: () => void) =>
        appendRow(
            change,
            () => rows,
            () => {
                during();
                return "B";
            },
        );
    expect(attempt(() => {})).toEqual(["A", "B"]);
    expect(rows).toEqual(["A"]);
    expect(
        attempt(() => {
            rows = ["replacement"];
        }),
    ).toBeUndefined();
    expect(attempt(() => rows.push("extra"))).toBeUndefined();
    rows = ["A"];
    expect(
        attempt(() => {
            add.disabled = true;
        }),
    ).toBeUndefined();
    add.disabled = false;
    expect(attempt(() => add.remove())).toBeUndefined();
});
