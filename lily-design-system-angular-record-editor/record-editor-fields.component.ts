// RecordEditorFields — a record draft's fields with no <form>, buttons or error summary, for a form the consumer already
// has (tasks.md P86-T6). RecordEditor draws its own fields with it, so the two never differ.
//
// Use it on a <div>, which becomes the root: <div lilyRecordEditorFields [draft]="draft"></div>. Its class, data-* and
// other attributes are yours as on any element; the component adds class="record-editor-fields".
//
// Inputs:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft. Several RecordEditorFields may share one draft: each shows
//     the same values and errors.
//   fields — readonly K[]. Only these fields of the draft, in the draft's order (one step or column of a form). Default:
//     all. A field that no RecordEditorFields draws is still validated: its error would be seen by nobody.
//   custom, adjacent, errorPrefix, requiredText, optionalText, counter, readOnly, sections — as on RecordEditor.
//   idPrefix — string. The start of every control's id, `{idPrefix}-{key}`. Default: unique to this instance.
// Content: projected after the fields.
//
// Methods:
//   confirm() — validates the draft, shows the errors, focuses the first, and returns the draft's result. Call it from
//     the form's submit handler. With several on one draft, pass every one's badInput() to draft.confirm instead.
//   badInput() — the fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }).
//   reject(errors, formErrors?) — shows a refused write's errors and focuses the first.
// An error of the form as a whole (draft.formErrors, or the result's) is the consumer's to show: it has no field here.
//   openErrors() — opens each closed section with an error, after the next render. focusField(key), focusFirst(),
//     fieldId(key).
//
// The controls have no `name`, so a native submission does not carry them: the patch comes from the draft.

import { NgTemplateOutlet } from "@angular/common";
import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    Injector,
    input,
    type OnInit,
    signal,
    TemplateRef,
    untracked,
} from "@angular/core";
import { FieldAttributesDirective } from "./field-attributes.directive";
import { FieldValueDirective } from "./field-value.directive";
import {
    checkSections,
    chosenOptions,
    clearUnread,
    fieldMark,
    isRequired,
    controlOf,
    itemsOf,
    unreadInput,
    valueOf,
    valueText,
    type RecordDraft,
    type RecordDraftResult,
    type RecordDraftSnapshot,
    type RecordEditorCounter,
    type RecordEditorCustomField,
    type RecordEditorSection,
    type RecordField,
} from "./record-draft";
import { measureText } from "./text-length";

let instances = 0;

@Component({
    selector: "div[lilyRecordEditorFields]",
    standalone: true,
    imports: [NgTemplateOutlet, FieldAttributesDirective, FieldValueDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "record-editor-fields" },
    template: `
    @if (sections()) {
      @for (section of blocks(); track section.key) {
        @if (section.collapsible) {
          <details
            class="record-editor-section"
            [attr.data-section]="section.key"
            [attr.data-invalid]="section.invalid ? '' : null"
            [open]="section.open ?? false"
          >
            <summary class="record-editor-section-legend" [id]="idOf('section-' + section.key)">{{ section.legend }}</summary>
            <div
              class="record-editor-section-fields"
              role="group"
              [attr.aria-labelledby]="idOf('section-' + section.key)"
            >
              <ng-container [ngTemplateOutlet]="rows" [ngTemplateOutletContext]="{ $implicit: section.inside }" />
            </div>
          </details>
        } @else {
          <fieldset
            class="record-editor-section"
            [attr.data-section]="section.key"
            [attr.data-invalid]="section.invalid ? '' : null"
          >
            <legend class="record-editor-section-legend">{{ section.legend }}</legend>
            <div class="record-editor-section-fields">
              <ng-container [ngTemplateOutlet]="rows" [ngTemplateOutletContext]="{ $implicit: section.inside }" />
            </div>
          </fieldset>
        }
      }
    } @else {
      <ng-container [ngTemplateOutlet]="rows" [ngTemplateOutletContext]="{ $implicit: shown() }" />
    }
    <ng-content />

    <ng-template #hint let-field>
      @if (field.hint) {
        <p class="field-description record-editor-hint" [id]="idOf(field.key) + '-hint'">{{ field.hint }}</p>
      }
    </ng-template>

    <ng-template #error let-field>
      @if (snap().errors[keyOf(field)]; as message) {
        <p class="field-error record-editor-error" [id]="idOf(field.key) + '-error'">@if (errorPrefix()) {<span class="field-error-prefix record-editor-error-prefix">{{ errorPrefix() }}</span>}{{ errorPrefix() ? " " + message : message }}</p>
      }
    </ng-template>

    <ng-template #drawn let-field>
      <ng-container [ngTemplateOutlet]="custom() ?? null" [ngTemplateOutletContext]="{ $implicit: customField(field) }" />
    </ng-template>

    <ng-template #beside let-field>
      <ng-container [ngTemplateOutlet]="adjacent() ?? null" [ngTemplateOutletContext]="{ $implicit: customField(field) }" />
    </ng-template>

    <!-- A value as text named by its label: a fixed field, or one this person may see but not change. -->
    <ng-template #text let-field let-name="name">
      <span class="field-label record-editor-label" [id]="idOf(field.key) + '-label'">{{ field.label }}</span>
      @if (field.kind === "set") {
        <ul [class]="name" [id]="idOf(field.key)" [attr.aria-labelledby]="idOf(field.key) + '-label'">
          @for (option of chosenOptions(field, valueFor(field)); track option.value) {
            <li [attr.lang]="option.lang">{{ option.label }}</li>
          }
        </ul>
      } @else {
        <span
          [class]="name"
          [id]="idOf(field.key)"
          [attr.aria-labelledby]="idOf(field.key) + '-label ' + idOf(field.key)"
          >{{ valueText(field, valueFor(field)) }}</span
        >
      }
      <ng-container [ngTemplateOutlet]="hint" [ngTemplateOutletContext]="{ $implicit: field }" />
    </ng-template>

    <ng-template #control let-field>
      @switch (field.kind) {
        @case ("checkbox") {
          <input
            type="checkbox"
            [id]="idOf(field.key)"
            [checked]="valueFor(field) === 'true'"
            [attr.aria-describedby]="describedBy(field)"
          [attr.aria-invalid]="inError(field) ? 'true' : null"
          [lilyFieldAttributes]="field.attributes"
            (change)="draft().change(field.key, $any($event.target).checked ? 'true' : '')"
          />
        }
        @case ("paragraph") {
          <textarea
            class="record-editor-textarea"
            [id]="idOf(field.key)"
            [value]="valueFor(field)"
            [attr.aria-describedby]="describedBy(field)"
          [attr.aria-invalid]="inError(field) ? 'true' : null"
          [lilyFieldAttributes]="field.attributes"
            (input)="draft().change(field.key, $any($event.target).value)"
          ></textarea>
        }
        @case ("choice") {
          <select
            class="record-editor-select"
            [id]="idOf(field.key)"
            [attr.aria-describedby]="describedBy(field)"
          [attr.aria-invalid]="inError(field) ? 'true' : null"
          [lilyFieldAttributes]="field.attributes"
            (change)="draft().change(field.key, $any($event.target).value)"
          >
            @if (!listed(field, valueFor(field))) {
              <option [value]="valueFor(field)" data-unlisted="" selected>{{
                field.unlistedLabel ? field.unlistedLabel(valueFor(field)) : valueFor(field)
              }}</option>
            }
            @for (option of field.options ?? []; track option.value) {
              <option
                [value]="option.value"
                [disabled]="option.disabled ?? false"
                [selected]="option.value === valueFor(field)"
                [attr.lang]="option.lang"
                >{{ option.label }}</option
              >
            }
          </select>
        }
        @case ("custom") {
          <!-- Tracked by start, so starting over clears what the field holds but its value does not. -->
          @for (start of [snap().start]; track start) {
            <ng-container [ngTemplateOutlet]="drawn" [ngTemplateOutletContext]="{ $implicit: field }" />
          }
        }
        @case ("list") {
          @for (start of [snap().start]; track start) {
            <ng-container [ngTemplateOutlet]="drawn" [ngTemplateOutletContext]="{ $implicit: field }" />
          }
        }
        @default {
          <input
            class="record-editor-input"
            [type]="field.kind"
            [attr.step]="field.kind === 'number' ? 'any' : null"
            [id]="idOf(field.key)"
            [lilyFieldValue]="valueFor(field)"
            [attr.aria-describedby]="describedBy(field)"
          [attr.aria-invalid]="inError(field) ? 'true' : null"
          [lilyFieldAttributes]="field.attributes"
            (input)="draft().change(field.key, $any($event.target).value)"
          />
        }
      }
    </ng-template>

    <ng-template #rows let-fields>
      @for (field of fields; track field.key) {
        @if (field.kind === "group") {
          <fieldset
            class="field record-editor-field"
          [attr.data-key]="field.key"
          [attr.data-kind]="field.kind"
            [attr.data-invalid]="snap().errors[keyOf(field)] ? '' : null"
            [attr.data-required]="isRequired(field, readOnly()) ? 'true' : null"
            [attr.data-read-only]="field.readOnly ? '' : null"
            [attr.aria-describedby]="field.hint ? idOf(field.key) + '-hint' : null"
          >
            <legend class="field-label record-editor-label">{{ markOf(field) ? field.label + " " : field.label }}@if (markOf(field); as mark) {<span [class]="mark.className">{{ mark.text }}</span>}</legend>
            <ng-container [ngTemplateOutlet]="hint" [ngTemplateOutletContext]="{ $implicit: field }" />
          <ng-container [ngTemplateOutlet]="error" [ngTemplateOutletContext]="{ $implicit: field }" />
            <ng-container [ngTemplateOutlet]="rows" [ngTemplateOutletContext]="{ $implicit: partsOf(field) }" />
          </fieldset>
        } @else if (readOnly() || field.readOnly) {
          <div
            class="field record-editor-field"
          [attr.data-key]="field.key"
          [attr.data-kind]="field.kind"
            [attr.data-read-only]="field.readOnly ? '' : null"
          >
            @if (field.kind === "custom" || field.kind === "list") {
              <ng-container [ngTemplateOutlet]="drawn" [ngTemplateOutletContext]="{ $implicit: field }" />
            } @else {
              <ng-container [ngTemplateOutlet]="text" [ngTemplateOutletContext]="{ $implicit: field, name: 'record-editor-value' }" />
            }
          </div>
        } @else if (field.kind === "set") {
          <fieldset
            class="field record-editor-field"
          [attr.data-key]="field.key"
          [attr.data-kind]="field.kind"
            [attr.data-invalid]="snap().errors[keyOf(field)] ? '' : null"
            [attr.data-required]="isRequired(field, readOnly()) ? 'true' : null"
            [attr.aria-describedby]="describedBy(field)"
          >
            <legend class="field-label record-editor-label">{{ markOf(field) ? field.label + " " : field.label }}@if (markOf(field); as mark) {<span [class]="mark.className">{{ mark.text }}</span>}</legend>
            <ng-container [ngTemplateOutlet]="hint" [ngTemplateOutletContext]="{ $implicit: field }" />
          <ng-container [ngTemplateOutlet]="error" [ngTemplateOutletContext]="{ $implicit: field }" />
            @for (option of field.options ?? []; track option.value; let index = $index) {
              <label class="record-editor-option" [attr.lang]="option.lang">
                <input
                  type="checkbox"
                  [attr.id]="index === 0 ? idOf(field.key) : null"
                  [value]="option.value"
                  [checked]="isChecked(field, option.value)"
                  [disabled]="option.disabled ?? false"
                  (change)="toggle(field, option.value, $any($event.target).checked)"
                />
                {{ option.label }}
              </label>
            }
            <ng-container [ngTemplateOutlet]="beside" [ngTemplateOutletContext]="{ $implicit: field }" />
          </fieldset>
        } @else if (field.kind === "fixed") {
          <div
            class="field record-editor-field"
          [attr.data-key]="field.key"
          [attr.data-kind]="field.kind"
          >
            <ng-container [ngTemplateOutlet]="text" [ngTemplateOutletContext]="{ $implicit: field, name: 'record-editor-fixed' }" />
          </div>
        } @else {
          <div
            class="field record-editor-field"
          [attr.data-key]="field.key"
          [attr.data-kind]="field.kind"
            [attr.data-invalid]="snap().errors[keyOf(field)] ? '' : null"
            [attr.data-required]="isRequired(field, readOnly()) ? 'true' : null"
          >
            @if (field.ownLabel) {
              <ng-container [ngTemplateOutlet]="control" [ngTemplateOutletContext]="{ $implicit: field }" />
              <ng-container [ngTemplateOutlet]="beside" [ngTemplateOutletContext]="{ $implicit: field }" />
            } @else {
              @if (field.kind === "checkbox") {
                <label class="record-editor-option">
                  <ng-container [ngTemplateOutlet]="control" [ngTemplateOutletContext]="{ $implicit: field }" />
                  {{ markOf(field) ? field.label + " " : field.label }}@if (markOf(field); as mark) {<span [class]="mark.className">{{ mark.text }}</span>}
                </label>
              } @else {
                <label class="field-label record-editor-label" [attr.for]="idOf(field.key)">{{ markOf(field) ? field.label + " " : field.label }}@if (markOf(field); as mark) {<span [class]="mark.className">{{ mark.text }}</span>}</label>
              }
              <ng-container [ngTemplateOutlet]="hint" [ngTemplateOutletContext]="{ $implicit: field }" />
          <ng-container [ngTemplateOutlet]="error" [ngTemplateOutletContext]="{ $implicit: field }" />
              @if (adjacent()) {
                <div class="record-editor-control-row">
                  @if (field.kind !== "checkbox") {
                    <ng-container [ngTemplateOutlet]="control" [ngTemplateOutletContext]="{ $implicit: field }" />
                  }
                  <ng-container [ngTemplateOutlet]="beside" [ngTemplateOutletContext]="{ $implicit: field }" />
                </div>
              } @else if (field.kind !== "checkbox") {
                <ng-container [ngTemplateOutlet]="control" [ngTemplateOutletContext]="{ $implicit: field }" />
              }
              @if (field.characterCount) {
                <div class="record-editor-counter" [id]="idOf(field.key) + '-counter'">
                  <ng-container [ngTemplateOutlet]="counter() ?? null" [ngTemplateOutletContext]="{ $implicit: countOf(field) }" />
                </div>
              }
            }
          </div>
        }
      }
    </ng-template>
  `,
})
export class RecordEditorFields<K extends string = string> implements OnInit {
    readonly draft = input.required<RecordDraft<K>>();
    readonly fields = input<readonly K[] | undefined>(undefined);
    readonly custom = input<TemplateRef<{ $implicit: RecordEditorCustomField<K> }> | undefined>(
        undefined,
    );
    readonly adjacent = input<TemplateRef<{ $implicit: RecordEditorCustomField<K> }> | undefined>(
        undefined,
    );
    readonly counter = input<TemplateRef<{ $implicit: RecordEditorCounter<K> }> | undefined>(
        undefined,
    );
    readonly errorPrefix = input<string | undefined>(undefined);
    readonly requiredText = input<string | undefined>(undefined);
    readonly optionalText = input<string | undefined>(undefined);
    readonly readOnly = input<boolean>(false);
    readonly sections = input<readonly RecordEditorSection<K>[] | undefined>(undefined);
    readonly idPrefix = input<string>(`record-editor-fields-${++instances}`);

    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly injector = inject(Injector);

    // The draft is an external store: count its changes, and read its snapshot through that count, so the form
    // follows draft.change() from anywhere and a new draft starts over.
    private readonly version = signal(0);
    protected readonly snap = computed<RecordDraftSnapshot<K>>(() => {
        this.version();
        return this.draft().snapshot();
    });
    // This instance's fields, whether or not visibleWhen shows them now. Followed through the snapshot: draft.relabel
    // gives the same draft new fields.
    private readonly own = computed(() => {
        this.snap();
        const only = this.fields();
        const all = this.draft().fields;
        return only ? all.filter((field) => only.includes(field.partOf ?? field.key)) : all;
    });
    // The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
    private readonly visible = computed(() =>
        this.own().filter((field) => !this.snap().hidden.includes(field.key)),
    );
    // A group draws its own parts.
    protected readonly shown = computed(() =>
        this.visible().filter((field) => field.partOf === undefined),
    );
    protected readonly blocks = computed(() =>
        (this.sections() ?? [])
            .map((section) => ({
                ...section,
                inside: this.shown().filter((field) => section.fields.includes(field.key)),
                invalid: this.visible().some(
                    (field) =>
                        section.fields.includes(field.partOf ?? field.key) &&
                        this.snap().errors[field.key],
                ),
            }))
            .filter((section) => section.inside.length > 0),
    );

    constructor() {
        // After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
        const start = computed(() => this.snap().start);
        effect(() => {
            start();
            untracked(() => clearUnread(this.root, this.draft(), (key) => this.idOf(key)));
        });
        effect((onCleanup) => {
            const draft = this.draft();
            onCleanup(draft.subscribe(() => this.version.update((n) => n + 1)));
        });
    }

    // A field drawn by the consumer needs the template that draws it; rendering nothing would hide the field. Checked
    // on init, so the error reaches whoever renders the fields.
    ngOnInit(): void {
        const all = this.draft().fields;
        const only = this.fields();
        const unknown = only?.find((key) => !all.some((field) => field.key === key));
        if (unknown !== undefined)
            throw new Error(`RecordEditor: fields names "${unknown}", which is not a field`);
        const part = all.find((field) => field.partOf && only?.includes(field.key));
        if (part)
            throw new Error(
                `RecordEditor: fields names "${part.key}", a part of "${part.partOf}"; name the group`,
            );
        const sections = this.sections();
        if (sections)
            checkSections(
                this.own().filter((field) => field.partOf === undefined),
                sections,
            );
        const undrawn = this.own().find(
            (field) => (field.kind === "custom" || field.kind === "list") && !this.custom(),
        );
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom template draws it`,
            );
        const uncounted = this.readOnly()
            ? undefined
            : this.own().find(
                  (field) => field.characterCount && !field.readOnly && !this.counter(),
              );
        if (uncounted)
            throw new Error(
                `RecordEditor: field "${uncounted.key}" has characterCount and no counter template draws it`,
            );
    }

    protected readonly chosenOptions = chosenOptions;
    protected readonly valueText = valueText;
    protected readonly keyOf = (field: RecordField<K>): K => field.key;
    protected readonly valueFor = (field: RecordField<K>): string => this.snap().draft[field.key];

    protected idOf(key: string): string {
        return `${this.idPrefix()}-${key}`;
    }

    // An error between a group's parts is each part's error too: focus goes to a part, which must say what is wrong.
    protected inError(field: RecordField<K>): boolean {
        const errors = this.snap().errors;
        return Boolean(errors[field.key] ?? (field.partOf && errors[field.partOf]));
    }

    protected readonly isRequired = isRequired;
    protected markOf(field: RecordField<K>): { className: string; text: string } | undefined {
        return fieldMark(field, {
            requiredText: this.requiredText(),
            optionalText: this.optionalText(),
            readOnly: this.readOnly(),
        });
    }

    protected describedBy(field: RecordField<K>): string | null {
        const id = this.idOf(field.key);
        const errors = this.snap().errors;
        return (
            [
                field.hint ? `${id}-hint` : "",
                field.characterCount ? `${id}-counter` : "",
                errors[field.key] ? `${id}-error` : "",
                field.partOf && errors[field.partOf] ? `${this.idOf(field.partOf)}-error` : "",
            ]
                .filter(Boolean)
                .join(" ") || null
        );
    }

    protected partsOf(group: RecordField<K>): RecordField<K>[] {
        return this.visible().filter((field) => field.partOf === group.key);
    }

    protected listed(field: RecordField<K>, value: string): boolean {
        return value === "" || (field.options ?? []).some((option) => option.value === value);
    }

    protected isChecked(field: RecordField<K>, item: string): boolean {
        return itemsOf(this.valueFor(field)).includes(item);
    }

    protected customField(field: RecordField<K>): RecordEditorCustomField<K> {
        const id = this.idOf(field.key);
        return {
            field,
            value: this.valueFor(field),
            change: (next: string) => this.draft().change(field.key, next),
            id,
            describedBy: this.describedBy(field) ?? undefined,
            invalid: this.inError(field),
            error: this.snap().errors[field.key],
            label: field.label,
            hint: field.hint,
            hintId: `${id}-hint`,
            errorId: `${id}-error`,
            mark: this.markOf(field)?.text,
            errorPrefix: this.errorPrefix(),
            readOnly: this.readOnly() || Boolean(field.readOnly),
        };
    }

    // With a max, measureText always gives max and remaining.
    protected countOf(field: RecordField<K>): RecordEditorCounter<K> {
        const { max, ...options } = field.characterCount!;
        return {
            key: field.key,
            id: this.idOf(field.key),
            ...measureText(this.valueFor(field), max, options),
        } as RecordEditorCounter<K>;
    }

    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    fieldId(key: K): string {
        return controlOf(this.root, key, this.idOf(key))?.id || this.idOf(key);
    }

    /** Moves focus to a field's control (the first of several) after the next render, opening its section if closed. */
    focusField(key: K): void {
        // After the render, so a control's new error is in its description when focus reads it.
        this.afterRender(() => {
            const control = controlOf(this.root, key, this.idOf(key));
            // Nothing inside a closed <details> can take focus.
            const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
            if (section) section.open = true;
            control?.focus();
        });
    }

    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    focusFirst(): void {
        const first = this.shown().find((field) => field.kind !== "fixed" && !field.readOnly);
        if (first) this.focusField(first.key);
    }

    /** Opens each closed section with an error, which would otherwise go unseen, after the next render. */
    openErrors(): void {
        this.afterRender(() => {
            for (const section of this.root.querySelectorAll<HTMLDetailsElement>(
                "details.record-editor-section[data-invalid]",
            ))
                section.open = true;
        });
    }

    /** The fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }). */
    badInput(): K[] {
        return unreadInput(
            this.root,
            this.draft(),
            (key) => this.idOf(key),
            this.own().map((field) => field.key),
        );
    }

    /** Validates the draft, shows the errors and focuses the first; returns the draft's result. */
    confirm(): RecordDraftResult<K> {
        const result = this.draft().confirm({ badInput: this.badInput() });
        if (result.kind === "invalid") this.focusErrors(result.first);
        return result;
    }

    /** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined {
        const first = this.draft().reject(errors, formErrors);
        this.focusErrors(first);
        return first;
    }

    private focusErrors(first: K | undefined): void {
        if (first === undefined) return;
        this.openErrors();
        this.focusField(first);
    }

    private afterRender(run: () => void): void {
        afterNextRender(run, { injector: this.injector });
    }

    protected toggle(field: RecordField<K>, item: string, checked: boolean): void {
        const items = new Set(itemsOf(this.valueFor(field)));
        if (checked) items.add(item);
        else items.delete(item);
        // Keep the options' order, so the value is stable whatever order the boxes were ticked in.
        const order = (field.options ?? []).map((option) => option.value);
        this.draft().change(
            field.key,
            valueOf([...items].sort((a, b) => order.indexOf(a) - order.indexOf(b))),
        );
    }
}
