// record-draft.ts — the draft of one record while it is edited, with no framework and no network.
//
// One opening of a record editor: the values read when it opened (`opened`), the values the person is typing
// (`draft`), and the errors of the last confirmation. Nothing here reads or writes a data source: confirm() returns a
// patch of only the fields the person changed, and the caller decides what to do with it (stage it, save it later).
//
// Rules (spec/index.md):
// - The draft is captured once, when the editor opens. Incoming data (a refresh) never changes it; the caller can
//   show newer data beside it, and `opened` stays available as the base for conflict review.
// - confirm() validates in field order and returns the first invalid field, or a patch of the changed fields only.
//   A deliberate clear of a populated field is in the patch as "". An unchanged field, or a fixed one, never is.
// - Equality is per field kind: text is compared after trimming (when the field trims), a set ignores order.
// - Validators see whether the value changed, so a limit can apply to new or changed values only and an untouched
//   legacy value over its limit does not block an unrelated edit.
// - "Changed" is measured from a baseline: the opening values, or `options.baseline` for a new record, whose defaults
//   are not saved values and so are validated and sent (P85-T2).
// - reject() shows a refused write's field errors without touching the draft, so a retry sends the current values.

import { measureText, textLength, type TextLength, type TextLengthOptions } from "./text-length.js";

/** The closed set of field kinds. A field descriptor cannot name an arbitrary component. */
export type RecordFieldKind =
    | "text"
    | "paragraph"
    | "number"
    | "date"
    | "time"
    | "email"
    | "url"
    | "tel"
    | "checkbox"
    | "choice"
    | "set"
    | "list"
    | "group"
    | "custom"
    | "fixed";

export const RECORD_FIELD_KINDS: readonly RecordFieldKind[] = [
    "text",
    "paragraph",
    "number",
    "date",
    "time",
    "email",
    "url",
    "tel",
    "checkbox",
    "choice",
    "set",
    "list",
    "group",
    "custom",
    "fixed",
];

/** What a validator is told about the value it checks. */
export interface ValidationContext<K extends string> {
    /** The field's key. */
    key: K;
    /** Whether the value differs from the opening value (by the field's equality). */
    changed: boolean;
    /** The value when the editor opened. */
    opened: string;
    /** The value a change is measured from: the opening value, unless the draft was given a separate `baseline`
     * (a new record's defaults are not its baseline). Item limits exempt only items already in it. */
    baseline: string;
    /** The whole draft, after trimming, for rules that span fields. */
    draft: Readonly<Record<K, string>>;
}

/** Returns an error message (the consumer's own words) or undefined when the value is valid. */
export type Validator<K extends string> = (
    value: string,
    context: ValidationContext<K>,
) => string | undefined;

/** What a record validator knows besides the draft. */
export interface RecordValidationContext<K extends string> {
    /** The fields the person changed, in field order. */
    changed: readonly K[];
    /** Every field's value when the editor opened. */
    opened: Readonly<Record<K, string>>;
    /** Every field's value a change is measured from. */
    baseline: Readonly<Record<K, string>>;
}

/**
 * Checks the whole draft, for a rule between fields ("the end must be after the start"). Returns messages by the key of the
 * field that shows each, one string for the form as a whole ("Enter a telephone number or an email"), or undefined when all
 * is well. Prefer a field: the person can be taken to it.
 */
export type RecordValidator<K extends string> = (
    draft: Readonly<Record<K, string>>,
    context: RecordValidationContext<K>,
) => string | Partial<Record<K, string | undefined>> | undefined;

export interface RecordChoice {
    value: string;
    label: string;
    disabled?: boolean;
    /** The option label's language, when it differs from the page's (an English-only name in a Welsh list). */
    lang?: string;
}

/** An attribute value, or a function read when the control renders and again when it takes focus (`max` = today). */
export type RecordAttributeValue = string | number | boolean;

/** One field of the record. Labels, hints and messages are the consumer's: the package ships no English. */
export interface RecordField<K extends string> {
    key: K;
    kind: RecordFieldKind;
    /** The visible label, which is also the control's accessible name. */
    label: string;
    /** Help text, linked to the control with aria-describedby. */
    hint?: string;
    /**
     * This field must be answered: the editor puts its `requiredText` after the label, and `data-required` on the field.
     * It only says so; pair it with `validate: required("Enter …")`, whose message is the error.
     */
    required?: boolean;
    /**
     * The choices of a `choice` or `set` field. For a read-only `checkbox`, the words for its two states: `"true"` and `""`.
     */
    options?: readonly RecordChoice[];
    /** How a `choice` field shows a current value that is no longer among the options (a retired choice). */
    unlistedLabel?: (value: string) => string;
    /** Trim the value before comparing and returning it. Default: true for `text`, `email`, `url` and `tel`, false otherwise. */
    trim?: boolean;
    /** Checked in order on confirm; the first message wins. */
    validate?: Validator<K> | readonly Validator<K>[];
    /**
     * The message when the browser reports input it cannot read (an incomplete date or time, a number that is not one), or when a `custom` field's value is
     * blank while one of its text boxes is not (a date in three parts with the month missing).
     */
    badInputMessage?: string;
    /** Replaces the kind's equality. */
    equals?: (a: string, b: string) => boolean;
    /**
     * Passed to the control: `rows` for a paragraph, `autocomplete`, `inputmode` and so on. A function is read when
     * the control renders and again when it takes focus, so a date's `max` can be today after midnight.
     */
    attributes?: Record<string, RecordAttributeValue | (() => RecordAttributeValue)>;
    /**
     * A `custom` or `list` field that draws its own label, hint and error (a disclosure with its own summary). The
     * editor draws none of them and passes their ids, text and the error prefix to the drawer. Any other kind throws.
     */
    ownLabel?: boolean;
    /**
     * The `group` this field is a part of: "Opening hours" holding a start and an end. The group comes first and its parts
     * straight after it. A group has a label, a hint and an error, and no value of its own: each part is changed, checked and
     * patched by itself, and a rule between them goes on the group's `validate`, which sees the whole draft. A part is hidden
     * or read-only when its group is.
     */
    partOf?: K;
    /**
     * Show the field only while this returns true ("Which medicine?" after "Yes"). A hidden field is not drawn, validated
     * or patched, and has no error; its draft is kept, so showing it again restores what was typed. Read in field order
     * with every hidden field's value as "" and trimming fields trimmed, so a follow-up of a hidden follow-up is hidden too:
     * depend on fields that come earlier. A value already saved is left as it is: clear it yourself if hiding should.
     */
    visibleWhen?: (draft: Readonly<Record<K, string>>) => boolean;
    /**
     * Show the label and value as selectable text, with no control: this person may see the field but not change it. It is
     * not validated or patched and ignores `change`, but the other fields' rules and validators still see its value. A
     * `custom` or `list` field is drawn whole by its drawer, told `readOnly`. For a value nobody edits, use `fixed`.
     */
    readOnly?: boolean;
    /**
     * A `text` or `paragraph` field shows a character count against `max`, measured as `measureText` measures (grapheme
     * clusters unless `unit` says otherwise), through the editor's `counter` snippet. It only counts: pair it with
     * `maxLength(max, message, options)` with the same options for the error, so the count and the error agree. Any other
     * kind, or a `max` that is not a whole number of 0 or more, throws.
     */
    characterCount?: { max: number } & TextLengthOptions;
}

export type RecordValues<K extends string> = Record<K, string>;

export interface RecordDraftOptions<K extends string> {
    /**
     * The values a change is measured from, when they are not the opening values. A new record opens with defaults
     * (a prefilled title) but has no saved values: pass `baseline: {}`, and the defaults are validated as changes
     * and returned in the patch. Default: the opening values. Cancel still returns to the opening values.
     */
    baseline?: Partial<RecordValues<K>>;
}

export interface CreateRecordDraftOptions<K extends string> extends RecordDraftOptions<K> {
    /**
     * Checked on confirm after the fields' own validators, on the same draft they see (trimmed, a hidden field ""). A
     * field's own message wins, then the first record validator's. A message must name a field the person can change: an
     * unknown, hidden, fixed or read-only one throws. They run whatever the fields' own validators found, so allow for blanks.
     */
    validate?: RecordValidator<K> | readonly RecordValidator<K>[];
}

export type RecordDraftResult<K extends string> =
    | {
          kind: "invalid";
          /** The first invalid field, in field order. Absent when only the form as a whole is in error. */
          first?: K;
          errors: Partial<Record<K, string>>;
          /** The errors of the form as a whole, when there are any. */
          formErrors?: readonly string[];
      }
    | {
          kind: "done";
          /** Only the fields the person changed, with their new values ("" for a deliberate clear). */
          patch: Partial<Record<K, string>>;
          /** The opening value of each field in the patch: the base for conflict review. */
          base: Partial<Record<K, string>>;
      };

export interface RecordDraftSnapshot<K extends string> {
    readonly draft: Readonly<RecordValues<K>>;
    readonly errors: Readonly<Partial<Record<K, string>>>;
    /** The errors of the form as a whole, with no field: show them above the fields. */
    readonly formErrors: readonly string[];
    /** Keys whose draft value differs from the opening value, in field order; hidden and read-only fields are left out. */
    readonly changed: readonly K[];
    /** Keys of the fields `visibleWhen` hides now, in field order: do not draw them. */
    readonly hidden: readonly K[];
    /**
     * A number no other start has: a new one for each draft, `cancel` and `reset`. Key a control that holds text its
     * value does not (a date half typed) on it, so starting over draws the control again, empty.
     */
    readonly start: number;
}

export interface ConfirmOptions<K extends string> {
    /** Fields whose control reports input the browser cannot read (`validity.badInput`). */
    badInput?: Iterable<K>;
}

export interface RecordDraft<K extends string> {
    readonly fields: readonly RecordField<K>[];
    readonly opened: Readonly<RecordValues<K>>;
    /** What changes are measured from: `options.baseline`, or the opening values. */
    readonly baseline: Readonly<RecordValues<K>>;
    readonly draft: Readonly<RecordValues<K>>;
    readonly errors: Readonly<Partial<Record<K, string>>>;
    /** The errors of the form as a whole, from a record validator or `reject`; kept until the next confirm. */
    readonly formErrors: readonly string[];
    readonly changed: readonly K[];
    /** The fields `visibleWhen` hides now. */
    readonly hidden: readonly K[];
    /** Sets one field's draft value. A fixed field, or a key that is not a field, is ignored. */
    change(key: K, value: string): void;
    /** Validates in field order; returns the first invalid field and the errors, or the patch. Never writes anywhere. */
    confirm(options?: ConfirmOptions<K>): RecordDraftResult<K>;
    /** Discards this draft (only this one). */
    cancel(): { kind: "cancel" };
    /**
     * Starts again from new opening values, as "Add and start another" does; clears the errors. The baseline is
     * `options.baseline` or the new values, as for createRecordDraft.
     */
    reset(values: Partial<RecordValues<K>>, options?: RecordDraftOptions<K>): void;
    /**
     * Shows errors the caller got back from a refused write (a server's field errors), keeping the draft as it is so
     * a retry sends the current values. Returns the first field in field order, for focus, or undefined for none.
     * Throws on a key that is not a field, or is hidden or read-only: an error the person cannot see or fix is a defect.
     * `formErrors` is for what has no field ("Somebody else has changed this record").
     */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined;
    /**
     * Records that part of the draft was saved: each given field's baseline and opening value become the saved value,
     * and its error is cleared. What did not save stays changed, so a retry sends only it. For a `set` saved item by
     * item, pass the baseline with the saved items applied. Throws on a key that is not a field.
     */
    accept(values: Partial<RecordValues<K>>): void;
    /**
     * Swaps the field definitions for the same fields in another language, keeping everything typed. The keys, their order
     * and their kinds must be the same, or it throws; labels, hints, options, messages and `options.validate` may change.
     * The errors of the last confirm are put in the new words, by checking the same answers again with the new validators;
     * the words given to `reject` are the caller's, and stay until it is called again.
     */
    relabel(
        fields: readonly RecordField<K>[],
        options?: Pick<CreateRecordDraftOptions<K>, "validate">,
    ): void;
    /** The current state, a new object after every change, for useSyncExternalStore-style bindings. */
    snapshot(): RecordDraftSnapshot<K>;
    /** Called after every change; returns the function that unsubscribes. */
    subscribe(listener: () => void): () => void;
}

/** The items of a `set` or `list` value: one per line, blank lines left out. */
export function itemsOf(value: string): string[] {
    return value
        .split("\n")
        .map((item) => item.trim())
        .filter((item) => item !== "");
}

/** The value of a `set` or `list` field from its items. */
export function valueOf(items: Iterable<string>): string {
    return [...items].join("\n");
}

function setEquals(a: string, b: string): boolean {
    const x = [...new Set(itemsOf(a))].sort();
    const y = [...new Set(itemsOf(b))].sort();
    return x.length === y.length && x.every((item, index) => item === y[index]);
}

/** A value as text, for a read-only field: a choice's label, a retired value by `unlistedLabel`, else the value. */
export function valueText<K extends string>(field: RecordField<K>, value: string): string {
    if (field.kind === "checkbox") {
        const state = field.options?.find((option) => option.value === ticked(value));
        if (state) return state.label;
        throw new Error(
            `valueText: read-only checkbox "${field.key}" needs options for "true" and "", the words for its two states`,
        );
    }
    if (field.kind !== "choice") return value;
    const chosen = field.options?.find((option) => option.value === value);
    return chosen?.label ?? (value === "" ? "" : (field.unlistedLabel?.(value) ?? value));
}

/** The chosen options of a `set` field, in the options' order. */
export function chosenOptions<K extends string>(
    field: RecordField<K>,
    value: string,
): RecordChoice[] {
    const items = itemsOf(value);
    return (field.options ?? []).filter((option) => items.includes(option.value));
}

function trims<K extends string>(field: RecordField<K>): boolean {
    return field.trim ?? ["text", "email", "url", "tel"].includes(field.kind);
}

function equalsFor<K extends string>(field: RecordField<K>): (a: string, b: string) => boolean {
    if (field.equals) return field.equals;
    if (field.kind === "set") return setEquals;
    if (field.kind === "list") return (a, b) => valueOf(itemsOf(a)) === valueOf(itemsOf(b));
    if (field.kind === "number") return (a, b) => decimal(a) === decimal(b);
    return (a, b) => a === b;
}

const INPUT_KINDS = ["text", "number", "date", "time", "email", "url", "tel"] as const;

/** Whether a kind is one `<input>` of text, whose `type` is the kind's name. */
export function isInputKind(kind: RecordFieldKind): kind is (typeof INPUT_KINDS)[number] {
    return (INPUT_KINDS as readonly string[]).includes(kind);
}

/** A checkbox's value: "true", or "" for anything else. */
const ticked = (value: string) => (value === "true" ? "true" : "");

/** A number without the zeros that do not change it, as text: 1.50 is 1.5, and no digit of a long one is lost. */
function decimal(value: string): string {
    const [, sign, whole, part] = /^(-?)0*(\d*)(?:\.(\d*?)0*)?$/.exec(value) ?? [];
    if (whole === undefined || value === "") return value;
    const digits = (whole || "0") + (part ? `.${part}` : "");
    return digits === "0" ? digits : sign + digits;
}

/** A field's value as the application holds it: see `toRecord`. */
export type RecordTypedValue = string | number | boolean | null | string[];

/**
 * The strings a draft needs from the application's own values: a number, true or false for a checkbox, a list for a `set` or
 * `list`, text for the rest; null is blank, and a field left out stays out. Text is taken as it is for every kind. Anything
 * else (NaN, a Date) throws, since the draft would hold something nobody wrote.
 */
export function toValues<K extends string>(
    fields: readonly RecordField<K>[],
    record: Readonly<Partial<Record<K, unknown>>>,
): Partial<RecordValues<K>> {
    const values: Partial<RecordValues<K>> = {};
    for (const { key, kind } of fields) {
        const value = record[key];
        if (value === undefined) continue;
        if (value === null) values[key] = "";
        else if (typeof value === "string") values[key] = value;
        else if (kind === "checkbox" && typeof value === "boolean")
            values[key] = value ? "true" : "";
        else if (kind === "number" && Number.isFinite(value)) values[key] = String(value);
        else if ((kind === "set" || kind === "list") && Array.isArray(value))
            values[key] = valueOf(value);
        else
            throw new Error(`toValues: ${String(value)} is not a value for ${kind} field "${key}"`);
    }
    return values;
}

/**
 * The application's own values from a draft's strings, such as a confirmed `patch`: a number, true or false for a checkbox, a
 * list for a `set` or `list`, text for the rest. A blank number, date or time is null. A whole number too long to be exact as a
 * number throws: it is an identifier, so make the field `text`.
 */
export function toRecord<K extends string>(
    fields: readonly RecordField<K>[],
    values: Readonly<Partial<RecordValues<K>>>,
): Partial<Record<K, RecordTypedValue>> {
    const record: Partial<Record<K, RecordTypedValue>> = {};
    for (const { key, kind } of fields) {
        const value = values[key];
        if (value === undefined || kind === "group") continue;
        if (kind === "checkbox") record[key] = value === "true";
        else if (kind === "set" || kind === "list") record[key] = itemsOf(value);
        else if (value === "" && (kind === "number" || kind === "date" || kind === "time"))
            record[key] = null;
        else if (kind === "number") {
            const number = Number(value);
            if (
                !Number.isFinite(number) ||
                (Number.isInteger(number) && !Number.isSafeInteger(number))
            )
                throw new Error(
                    `toRecord: "${value}" in field "${key}" cannot be held as a number`,
                );
            record[key] = number;
        } else record[key] = value;
    }
    return record;
}

function validatorsOf<K extends string>(field: RecordField<K>): readonly Validator<K>[] {
    if (!field.validate) return [];
    return typeof field.validate === "function" ? [field.validate] : field.validate;
}

/** Throws on fields that cannot work; gives them back, with the parts of a read-only group read-only too. */
function checkFields<K extends string>(
    fields: readonly RecordField<K>[],
): readonly RecordField<K>[] {
    const keys = new Set<string>();
    let group: RecordField<K> | undefined;
    for (const [index, field] of fields.entries()) {
        if (field.partOf === undefined) group = field.kind === "group" ? field : undefined;
        else if (field.partOf !== group?.key)
            throw new Error(
                `createRecordDraft: field "${field.key}" is part of "${field.partOf}", so it must follow that group`,
            );
        if (field.kind === "group" && (field.partOf ?? fields[index + 1]?.partOf) !== field.key)
            throw new Error(
                `createRecordDraft: group "${field.key}" needs parts after it, and cannot be a part itself`,
            );
        if (field.ownLabel && field.kind !== "custom" && field.kind !== "list")
            throw new Error(
                `createRecordDraft: field "${field.key}" is ${field.kind}; only custom and list fields draw their own label`,
            );
        if (field.characterCount) {
            if (field.kind !== "text" && field.kind !== "paragraph")
                throw new Error(
                    `createRecordDraft: field "${field.key}" is ${field.kind}; only text and paragraph fields count characters`,
                );
            measureText("", field.characterCount.max); // A bad max throws now, not at the first keystroke.
        }
        if (keys.has(field.key))
            throw new Error(`createRecordDraft: duplicate field key "${field.key}"`);
        keys.add(field.key);
    }
    const locked = new Set(
        fields.filter((field) => field.kind === "group" && field.readOnly).map(({ key }) => key),
    );
    if (locked.size === 0) return fields;
    return fields.map((field) =>
        field.partOf !== undefined && locked.has(field.partOf)
            ? { ...field, readOnly: true }
            : field,
    );
}

// Counted across drafts, so a new draft in place of an old one is a new start too.
let starts = 0;

/**
 * Captures a draft from the opening values. A field missing from `values` opens as "".
 * Throws on a duplicate key, because two controls would write one value.
 */
export function createRecordDraft<K extends string>(
    definitions: readonly RecordField<K>[],
    values: Partial<RecordValues<K>>,
    options: CreateRecordDraftOptions<K> = {},
): RecordDraft<K> {
    let fields = checkFields(definitions);
    let recordValidators = options.validate ? [options.validate].flat() : [];
    let byKey = new Map(fields.map((field) => [field.key, field] as const));
    const capture = (from: Partial<RecordValues<K>>) =>
        Object.fromEntries(
            fields.map((field) => [field.key, from[field.key] ?? ""]),
        ) as RecordValues<K>;

    let opened = Object.freeze(capture(values));
    let baseline = Object.freeze(capture(options.baseline ?? values));
    let draft = capture(values);
    let errors: Partial<Record<K, string>> = {};
    let formErrors: readonly string[] = Object.freeze([]);
    const listeners = new Set<() => void>();

    const normalised = (field: RecordField<K>, value: string) => {
        if (field.kind === "checkbox") return ticked(value);
        return trims(field) ? value.trim() : value;
    };
    const isChanged = (field: RecordField<K>, value: string, from = baseline) =>
        !equalsFor(field)(normalised(field, value), normalised(field, from[field.key]));
    // What the rules see: the draft with trimming fields trimmed and every hidden field blank. Hidden is decided in field
    // order, so a field that depends on a hidden one sees "" and is hidden with it.
    const look = () => {
        const seen = Object.fromEntries(
            fields.map((field) => [field.key, normalised(field, draft[field.key])]),
        ) as RecordValues<K>;
        const hidden = new Set<K>();
        for (const field of fields) {
            const shown = !field.visibleWhen || field.visibleWhen({ ...seen });
            if (shown && !(field.partOf !== undefined && hidden.has(field.partOf))) continue;
            hidden.add(field.key);
            seen[field.key] = "";
        }
        return { seen, hidden };
    };

    /** What the last confirm looked at, to put its errors in other words when the fields are relabelled. */
    interface Asked {
        bad: ReadonlySet<K>;
        trimmed: RecordValues<K>;
        hidden: ReadonlySet<K>;
        changed: readonly K[];
        opened: Readonly<RecordValues<K>>;
        baseline: Readonly<RecordValues<K>>;
    }
    let asked: Asked | undefined;

    const check = ({ bad, trimmed, hidden, changed, opened, baseline }: Asked) => {
        const edited = fields.filter((field) => !field.readOnly && !hidden.has(field.key));
        const found: Partial<Record<K, string>> = {};
        for (const field of edited) {
            if (field.kind === "fixed") continue;
            const value = trimmed[field.key];
            let message: string | undefined;
            if (bad.has(field.key)) {
                message = field.badInputMessage;
                if (message === undefined)
                    throw new Error(
                        `createRecordDraft: field "${field.key}" reported bad input and has no badInputMessage`,
                    );
            } else {
                const context: ValidationContext<K> = {
                    key: field.key,
                    changed: isChanged(field, value, baseline),
                    opened: opened[field.key],
                    baseline: baseline[field.key],
                    draft: trimmed,
                };
                for (const validator of validatorsOf(field)) {
                    message = validator(value, context);
                    if (message !== undefined) break;
                }
            }
            if (message !== undefined) found[field.key] = message;
        }
        const ofForm: string[] = [];
        for (const validator of recordValidators) {
            const issues = validator(trimmed, {
                changed,
                opened,
                baseline,
            });
            if (typeof issues === "string") {
                ofForm.push(issues);
                continue;
            }
            for (const key of Object.keys(issues ?? {}) as K[]) {
                const message = issues?.[key];
                if (message === undefined) continue;
                const field = byKey.get(key);
                const wrong = !field
                    ? "not a field"
                    : hidden.has(key)
                      ? "hidden (visibleWhen)"
                      : field.kind === "fixed"
                        ? "fixed"
                        : field.readOnly && "read-only";
                if (wrong)
                    throw new Error(
                        `createRecordDraft: validate names "${key}", which is ${wrong}`,
                    );
                found[key] ??= message;
            }
        }
        return { found, ofForm, edited };
    };

    let start = ++starts;
    let current: RecordDraftSnapshot<K> = {
        draft: { ...draft },
        errors: {} as Partial<Record<K, string>>,
        formErrors,
        changed: [],
        hidden: [],
        start,
    };
    const publish = () => {
        const { hidden } = look();
        errors = Object.fromEntries(
            Object.entries(errors).filter(([key]) => !hidden.has(key as K)),
        ) as Partial<Record<K, string>>;
        current = Object.freeze({
            draft: Object.freeze({ ...draft }),
            errors: Object.freeze({ ...errors }),
            formErrors,
            changed: Object.freeze(
                fields
                    .filter(
                        (field) =>
                            !field.readOnly &&
                            !hidden.has(field.key) &&
                            isChanged(field, draft[field.key]),
                    )
                    .map((field) => field.key),
            ),
            hidden: Object.freeze([...hidden]),
            start,
        });
        for (const listener of [...listeners]) listener();
    };
    publish();

    return {
        get fields() {
            return fields;
        },
        get opened() {
            return opened;
        },
        get baseline() {
            return baseline;
        },
        get draft() {
            return current.draft;
        },
        get errors() {
            return current.errors;
        },
        get formErrors() {
            return current.formErrors;
        },
        get changed() {
            return current.changed;
        },
        get hidden() {
            return current.hidden;
        },
        change(key, value) {
            const field = byKey.get(key);
            if (!field || field.kind === "fixed" || field.kind === "group") return;
            if (field.readOnly || draft[key] === value) return;
            draft = { ...draft, [key]: value };
            publish();
        },
        confirm(options = {}) {
            const { seen, hidden } = look();
            asked = {
                bad: new Set<K>(options.badInput ?? []),
                trimmed: seen,
                hidden,
                changed: current.changed,
                opened,
                baseline,
            };
            const { found, ofForm, edited } = check(asked);
            const trimmed = seen;
            const first = edited.find((field) => found[field.key] !== undefined)?.key;
            errors = found;
            formErrors = Object.freeze(ofForm);
            publish();
            if (first !== undefined || ofForm.length > 0)
                return {
                    kind: "invalid",
                    ...(first === undefined ? {} : { first }),
                    errors: { ...found },
                    ...(ofForm.length === 0 ? {} : { formErrors }),
                };
            const patch: Partial<Record<K, string>> = {};
            const base: Partial<Record<K, string>> = {};
            for (const field of edited) {
                if (!isChanged(field, trimmed[field.key])) continue;
                patch[field.key] = trimmed[field.key];
                base[field.key] = baseline[field.key];
            }
            return { kind: "done", patch, base };
        },
        cancel() {
            draft = { ...opened };
            errors = {};
            formErrors = Object.freeze([]);
            asked = undefined;
            start = ++starts;
            publish();
            return { kind: "cancel" };
        },
        reset(values, resetOptions = {}) {
            opened = Object.freeze(capture(values));
            baseline = Object.freeze(capture(resetOptions.baseline ?? values));
            draft = capture(values);
            errors = {};
            formErrors = Object.freeze([]);
            asked = undefined;
            start = ++starts;
            publish();
        },
        reject(refused, ofForm = []) {
            for (const key of Object.keys(refused)) {
                if (!byKey.has(key as K))
                    throw new Error(
                        `createRecordDraft: reject names "${key}", which is not a field`,
                    );
                if (current.hidden.includes(key as K))
                    throw new Error(
                        `createRecordDraft: reject names "${key}", which is hidden (visibleWhen)`,
                    );
                if (byKey.get(key as K)!.readOnly)
                    throw new Error(`createRecordDraft: reject names "${key}", which is read-only`);
            }
            errors = Object.fromEntries(
                fields
                    .filter((field) => refused[field.key] !== undefined)
                    .map((field) => [field.key, refused[field.key]]),
            ) as Partial<Record<K, string>>;
            formErrors = Object.freeze([ofForm].flat());
            asked = undefined;
            publish();
            return fields.find((field) => errors[field.key] !== undefined)?.key;
        },
        accept(saved) {
            for (const key of Object.keys(saved))
                if (!byKey.has(key as K))
                    throw new Error(
                        `createRecordDraft: accept names "${key}", which is not a field`,
                    );
            const keys = Object.keys(saved) as K[];
            opened = Object.freeze({ ...opened, ...saved });
            baseline = Object.freeze({ ...baseline, ...saved });
            errors = Object.fromEntries(
                Object.entries(errors).filter(([key]) => !keys.includes(key as K)),
            ) as Partial<Record<K, string>>;
            formErrors = Object.freeze([]);
            publish();
        },
        relabel(next, relabelOptions = {}) {
            const checked = checkFields(next);
            const shape = (list: readonly RecordField<K>[]) =>
                list.map((field) => `${field.key} (${field.kind})`).join(", ");
            if (shape(next) !== shape(fields))
                throw new Error(
                    `createRecordDraft: relabel needs the same fields, ${shape(fields)}; it was given ${shape(next)}`,
                );
            fields = checked;
            byKey = new Map(fields.map((field) => [field.key, field] as const));
            recordValidators = relabelOptions.validate ? [relabelOptions.validate].flat() : [];
            if (asked) {
                const { found, ofForm } = check(asked);
                // Only in other words: no error appears or goes because of the language.
                errors = Object.fromEntries(
                    Object.entries(errors).map(([key, message]) => [
                        key,
                        found[key as K] ?? message,
                    ]),
                ) as Partial<Record<K, string>>;
                if (ofForm.length === formErrors.length) formErrors = Object.freeze(ofForm);
            }
            publish();
        },
        snapshot() {
            return current;
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}

// The arguments RecordEditor passes to the parts the consumer draws (a custom field, the actions).

/** Whether the editor says a field must be answered: `required`, and this person can change it. */
export const isRequired = <K extends string>(field: RecordField<K>, readOnly = false): boolean =>
    Boolean(field.required) && !readOnly && !field.readOnly && field.kind !== "fixed";

/** The words after a field's label that say whether it must be answered, and the class of their span; undefined for none. */
export function fieldMark<K extends string>(
    field: RecordField<K>,
    words: { requiredText?: string | null; optionalText?: string | null; readOnly?: boolean },
): { className: string; text: string } | undefined {
    if (words.readOnly || field.readOnly || field.kind === "fixed") return undefined;
    if (field.required)
        return words.requiredText
            ? { className: "field-required record-editor-required", text: words.requiredText }
            : undefined;
    // A group's part says nothing: the group's own label has said it.
    return words.optionalText && field.partOf === undefined
        ? { className: "field-optional record-editor-optional", text: words.optionalText }
        : undefined;
}

export interface RecordEditorCustomField<K extends string> {
    field: RecordField<K>;
    value: string;
    change: (value: string) => void;
    /** Put this id on the control that takes focus; the label points at it. */
    id: string;
    /** The ids of the hint and error, for aria-describedby. */
    describedBy: string | undefined;
    invalid: boolean;
    error: string | undefined;
    /** For an `ownLabel` field: the label and hint to draw, and the ids to give them and the error. */
    label: string;
    hint: string | undefined;
    hintId: string;
    errorId: string;
    /** The words the editor puts after this field's label ("(required)"), for an `ownLabel` field to put after its own. */
    mark?: string;
    /** The editor's `errorPrefix`, for an `ownLabel` field's error ("Error:", "Gwall:"). */
    errorPrefix: string | undefined;
    /** The editor or this field is read-only: draw the label and value as text, with no control (tasks.md P86-T6). */
    readOnly?: boolean;
}

/** What became of a confirmation, when the confirm callback can say: what was saved, what was refused, or some of each. */
export interface RecordEditorOutcome<K extends string> {
    /** The values that were saved, for `draft.accept`: they are no longer changes. Leave it out and nothing is assumed. */
    saved?: Partial<RecordValues<K>>;
    /** Refused fields, for `draft.reject`. */
    errors?: Partial<Record<K, string>>;
    /** What was refused and has no field ("Somebody else has changed this record"). */
    formErrors?: string | readonly string[];
}

/**
 * Called after a valid confirmation. Return a promise and the editor is busy until it settles. Two types, so a handler
 * written as an expression, whose value means nothing, still fits.
 */
export type RecordEditorConfirmHandler<K extends string> =
    | ((result: RecordEditorDone<K>) => void)
    | ((
          result: RecordEditorDone<K>,
      ) => RecordEditorOutcome<K> | Promise<void | RecordEditorOutcome<K>>);

/** Whether a confirm callback's return is still to come: by its `then`, so another realm's or library's promise counts. */
export function isPromise<T>(value: T | Promise<T>): value is Promise<T> {
    return typeof (value as Promise<T> | undefined)?.then === "function";
}

/**
 * Gives the draft that was confirmed what became of it: what was saved is accepted, what was refused is rejected. Returns
 * the first refused field, for focus, when there is anything refused to show. Anything but an outcome is ignored: a
 * handler written as an expression returns whatever that gives.
 */
export function settleOutcome<K extends string>(
    draft: Pick<RecordDraft<K>, "accept" | "reject">,
    outcome: RecordEditorOutcome<K> | void,
): { first: K | undefined } | undefined {
    if (typeof outcome !== "object" || outcome === null) return undefined;
    const { saved, errors, formErrors } = outcome;
    if (saved) draft.accept(saved);
    if (!errors && formErrors === undefined) return undefined;
    return { first: draft.reject(errors ?? {}, formErrors) };
}

export interface RecordEditorActions {
    busy: boolean;
    /**
     * Validates and, when valid, calls the confirm callback. `intent` names a secondary action ("another" for "Add and
     * start another") and comes back in the result; Enter always confirms with no intent, the primary action.
     */
    confirm: (intent?: string) => void;
    /** Discards the draft and calls the cancel callback. */
    cancel: () => void;
}

/** What the editor's confirm and invalid callbacks receive: the draft's result and the intent it was confirmed with. */
export type RecordEditorDone<K extends string> = Extract<RecordDraftResult<K>, { kind: "done" }> & {
    intent?: string;
};
export type RecordEditorInvalid<K extends string> = Extract<
    RecordDraftResult<K>,
    { kind: "invalid" }
> & {
    intent?: string;
    /**
     * The DOM id of each invalid field's control, for an error summary's links (`href="#" + id`). The Svelte editor
     * always sets it; the other ports follow (tasks.md P86-T6).
     */
    fieldIds?: Partial<Record<K, string>>;
};

/** What the `counter` snippet receives for a field with `characterCount`: pass it to a `CharacterCounter`. */
export interface RecordEditorCounter<K extends string> extends TextLength {
    key: K;
    /** The field's control id. */
    id: string;
    max: number;
    remaining: number;
}

/** One error in the `errorSummary` snippet, in field order. */
export interface RecordEditorErrorSummaryItem<K extends string> {
    key: K;
    /** The field's visible label. */
    label: string;
    /** The error message (the consumer's own words). */
    message: string;
    /** The id of the field's control: link to it with `href="#" + id`. */
    id: string;
}

/** What the `errorSummary` snippet receives. */
export interface RecordEditorErrorSummary<K extends string> {
    errors: readonly RecordEditorErrorSummaryItem<K>[];
    /** The errors of the form as a whole, which have no field to link to: show them as text, first. */
    formErrors: readonly string[];
}

/** A field's attributes with any function read now, for the control. */
export function resolveAttributes(
    attributes: RecordField<string>["attributes"],
): Record<string, RecordAttributeValue> {
    return Object.fromEntries(
        Object.entries(attributes ?? {}).map(([name, value]) => [
            name,
            typeof value === "function" ? value() : value,
        ]),
    );
}

// Validators. Each takes the consumer's message: the package ships no English.

/** The value must not be empty (after trimming, for a trimming field). */
export function required<K extends string>(message: string): Validator<K> {
    return (value) => (value === "" ? message : undefined);
}

/** At most `limit` code points (not UTF-16 units), checked only when the value changed. */
export function maxCodePoints<K extends string>(limit: number, message: string): Validator<K> {
    return (value, { changed }) =>
        changed && textLength(value, { unit: "codepoint" }) > limit ? message : undefined;
}

/**
 * At most `limit`, counted as `measureText` counts (grapheme clusters by default, so "👍🏽" and "é" are one each), and
 * checked only when the value changed. The same count a `CharacterCounter` fed by `measureText` shows, so the
 * counter and the error never disagree (the Roadmaps audit, 2026-12-16).
 */
export function maxLength<K extends string>(
    limit: number,
    message: string,
    options: TextLengthOptions = {},
): Validator<K> {
    measureText("", limit); // A bad limit throws now, not at the first confirmation.
    return (value, { changed }) =>
        changed && measureText(value, limit, options).over ? message : undefined;
}

/**
 * Each item of a `set` or `list` that is new since the baseline has at most `limit` code points. `parse` splits a
 * value into items (default `itemsOf`, one per line), for items kept another way, such as comma-separated; the same
 * parser finds the items the baseline already had, which are exempt.
 */
export function maxItemCodePoints<K extends string>(
    limit: number,
    message: string,
    options: { parse?: (value: string) => readonly string[] } = {},
): Validator<K> {
    const parse = options.parse ?? itemsOf;
    return (value, { baseline }) => {
        const before = new Set(parse(baseline));
        return parse(value).some((item) => !before.has(item) && [...item].length > limit)
            ? message
            : undefined;
    };
}

/**
 * A changed date (YYYY-MM-DD) is not after `today()`. `today` is called at each confirmation, so a form left open
 * across midnight checks against the new day.
 */
export function notAfterToday<K extends string>(
    today: () => string,
    message: string,
): Validator<K> {
    return (value, { changed }) =>
        changed && value !== "" && value > today() ? message : undefined;
}

/**
 * A date that is in the calendar: YYYY-MM-DD, or YYYY-MM or YYYY for a partial date. For a date typed in parts, where
 * 31 February can be entered. A year before 1000 fails, since "26" typed for the year gives 0026. A blank passes.
 */
export function realDate<K extends string>(message: string): Validator<K> {
    return (value) => {
        if (value === "") return undefined;
        const [, year, month = "01", day = "01"] =
            /^([1-9]\d{3})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value) ?? [];
        if (year === undefined) return message;
        // Out-of-range parts roll over (31 February is 3 March), so the date read back is not the one given.
        const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
        return date.toISOString().startsWith(`${year}-${month}-${day}`) ? undefined : message;
    };
}

const usable = ":not(:disabled, [type=hidden])";

/**
 * The control to focus for a field: the one with the field's id, else the first usable one the field holds, as in a
 * `custom` field of several boxes (a date in three parts).
 */
export function controlOf(
    root: ParentNode | null | undefined,
    key: string,
    id: string,
): HTMLElement | null {
    return (
        root?.querySelector<HTMLElement>(`#${CSS.escape(id)}`) ??
        root?.querySelector<HTMLElement>(
            `[data-key="${CSS.escape(key)}"] :is(input, select, textarea, button)${usable}`,
        ) ??
        null
    );
}

/**
 * The fields holding something typed that their value does not have, for `draft.confirm({ badInput })`: a `date`, `time` or
 * `number` the browser cannot read, or a `custom` field with a `badInputMessage` whose value is blank while one of its text boxes is not (a
 * date with the month missing). Without this it would be saved as a blank.
 */
export function unreadInput<K extends string>(
    root: ParentNode | null | undefined,
    draft: Pick<RecordDraft<K>, "fields" | "draft">,
    idOf: (key: K) => string,
    keys?: readonly K[],
): K[] {
    return draft.fields
        .filter((field) => {
            if (field.readOnly || (keys && !keys.includes(field.key))) return false;
            if (["date", "time", "number"].includes(field.kind))
                return root?.querySelector<HTMLInputElement>(`#${CSS.escape(idOf(field.key))}`)
                    ?.validity?.badInput;
            if (field.kind !== "custom" || field.badInputMessage === undefined) return false;
            if (draft.draft[field.key] !== "") return false;
            const boxes = root?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
                `[data-key="${CSS.escape(field.key)}"] :is(input:not([type=checkbox], [type=radio], [type=button], [type=submit]), textarea)${usable}`,
            );
            return [...(boxes ?? [])].some((box) => box.value !== "");
        })
        .map((field) => field.key);
}

/**
 * Puts every number, date or time the browser cannot read back to the draft's value, after a cancel or a reset. From blank to
 * blank the value has not changed, so nothing else would clear the half-typed text.
 */
export function clearUnread<K extends string>(
    root: ParentNode | null | undefined,
    draft: Pick<RecordDraft<K>, "fields" | "draft">,
    idOf: (key: K) => string,
): void {
    const typed = draft.fields.filter((field) => isInputKind(field.kind));
    for (const key of unreadInput(root, { fields: typed, draft: draft.draft }, idOf))
        (controlOf(root, key, idOf(key)) as HTMLInputElement).value = draft.draft[key];
}

/** The local date as YYYY-MM-DD, for `notAfterToday(localToday, …)`. */
export function localToday(now: Date = new Date()): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export interface RecordEditorSection<K extends string> {
    /** Unique among the sections; `data-section` on the element. */
    key: string;
    /** The visible legend, which names the group. The consumer's words. */
    legend: string;
    /** The keys of its fields. Together the sections hold every field of the draft once, in the draft's order. */
    fields: readonly K[];
    /** A `<details>` the person can open and close, closed unless `open`. Default: a `<fieldset>`, always shown. */
    collapsible?: boolean;
    /** Whether a collapsible section starts open. */
    open?: boolean;
}

/**
 * Throws unless the sections hold every field once, in the draft's order: a field left out would never be drawn, and one
 * out of order would make "the first invalid field" differ from the first one on screen.
 */
export function checkSections<K extends string>(
    fields: readonly RecordField<K>[],
    sections: readonly RecordEditorSection<K>[],
): void {
    const keys = new Set<string>();
    for (const { key } of sections) {
        if (keys.has(key)) throw new Error(`RecordEditor: duplicate section key "${key}"`);
        keys.add(key);
    }
    const placed = sections.flatMap((section) => section.fields);
    for (let index = 0; index < Math.max(fields.length, placed.length); index += 1) {
        const want = fields[index]?.key;
        if (placed[index] === want) continue;
        throw new Error(
            want === undefined
                ? `RecordEditor: the sections name "${placed[index]}" twice, or it is not a field`
                : `RecordEditor: the sections must hold every field once, in order; expected "${want}", found ${placed[index] === undefined ? "none" : `"${placed[index]}"`}`,
        );
    }
}
