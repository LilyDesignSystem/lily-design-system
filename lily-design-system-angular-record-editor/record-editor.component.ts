// RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
// that returns only what changed. It never reads or writes a data source.
//
// Inputs:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
//     opens. Pass a new draft to start again; a refresh of the caller's data must not make a new one.
//   label — string, REQUIRED. Accessible name of the <form>.
//   confirmLabel, cancelLabel — string. The two buttons' text; REQUIRED unless `actions` is given.
//   busy — boolean, default false. While true the form ignores confirm and cancel, keeps focus where it is (the
//     buttons are aria-disabled, not disabled), and sets aria-busy.
//   custom — TemplateRef<RecordEditorCustomField<K>>. Draws `custom` and `list` fields; its context's $implicit is
//     the field's { field, value, change, id, describedBy, invalid, error }.
//   actions — TemplateRef<RecordEditorActions>. Replaces the two default buttons; $implicit is { busy, confirm, cancel }.
//   className — string. Added to the <form>'s class.
//
// Outputs:
//   confirmed — { kind: "done"; patch; base }. After a valid confirmation. An unchanged edit has an empty patch:
//     stage nothing.
//   invalidated — { kind: "invalid"; first; errors }. After an invalid one; focus is already on the first invalid
//     control.
//   confirmWith — (result) => outcome | Promise<outcome>. Called after the confirm event; gives what became of the
//     confirmation, { saved?, errors?, formErrors? }. Until a promise settles the editor is busy, and `pending` says so
//     ([(pending)]). Nothing returned, nothing assumed.
//   cancelled — void. After Cancel; the draft is back to its opening values.
//
// Content: projected after the fields, before the actions.
// Methods: focusField(key), focusFirst(), reject(errors, formErrors?).
//
// Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form handles
// no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
//
// Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and aria-invalid
// when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid control,
// which reads its error once.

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
    model,
    type OnInit,
    output,
    signal,
    TemplateRef,
    viewChild,
    untracked,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { FieldAttributesDirective } from "./field-attributes.directive";
import { FieldValueDirective } from "./field-value.directive";
import {
    controlOf,
    unreadInput,
    clearUnread,
    isPromise,
    settleOutcome,
    itemsOf,
    chosenOptions,
    valueOf,
    valueText,
    type RecordDraft,
    type RecordDraftResult,
    type RecordDraftSnapshot,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorOutcome,
    type RecordEditorCustomField,
    type RecordField,
} from "./record-draft";

let counter = 0;

@Component({
    selector: "lily-record-editor",
    standalone: true,
    imports: [NgTemplateOutlet, FieldAttributesDirective, FieldValueDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <form
      #form
      class="record-editor {{ className() }}"
      [attr.aria-label]="label()"
      [attr.aria-busy]="working() ? 'true' : null"
      novalidate
      (submit)="onSubmit($event)"
    >
      @if (snap().formErrors.length > 0) {
        <div class="record-editor-error-summary" tabindex="-1">
          @for (message of snap().formErrors; track $index) {
            <p class="field-error record-editor-error">{{ message }}</p>
          }
        </div>
      }
      <div class="record-editor-fields">
      @for (field of shown(); track field.key) {
        @if (field.readOnly) {
          <!-- This person may see the value but not change it: text, with no control. -->
          <div
            class="field record-editor-field"
            [attr.data-key]="field.key"
            [attr.data-kind]="field.kind"
            data-read-only=""
          >
            @if (field.kind === "custom" || field.kind === "list") {
              <ng-container
                [ngTemplateOutlet]="custom() ?? null"
                [ngTemplateOutletContext]="{ $implicit: customField(field) }"
              />
            } @else {
              <span class="field-label record-editor-label" [id]="idOf(field.key) + '-label'">{{ field.label }}</span>
              @if (field.kind === "set") {
                <ul
                  class="record-editor-value"
                  [id]="idOf(field.key)"
                  [attr.aria-labelledby]="idOf(field.key) + '-label'"
                >
                  @for (option of chosenOptions(field, snap().draft[field.key]); track option.value) {
                    <li [attr.lang]="option.lang">{{ option.label }}</li>
                  }
                </ul>
              } @else {
                <span
                  class="record-editor-value"
                  [id]="idOf(field.key)"
                  [attr.aria-labelledby]="idOf(field.key) + '-label ' + idOf(field.key)"
                  >{{ valueText(field, snap().draft[field.key]) }}</span
                >
              }
              @if (field.hint) {
                <p class="field-description record-editor-hint" [id]="idOf(field.key) + '-hint'">{{ field.hint }}</p>
              }
            }
          </div>
        } @else if (field.kind === "set") {
          <fieldset
            class="field record-editor-field"
            [attr.data-key]="field.key"
            [attr.data-kind]="field.kind"
            [attr.data-invalid]="snap().errors[field.key] ? '' : null"
            [attr.aria-describedby]="describedBy(field)"
          >
            <legend class="field-label record-editor-label">{{ field.label }}</legend>
            @if (field.hint) {
              <p class="field-description record-editor-hint" [id]="idOf(field.key) + '-hint'">{{ field.hint }}</p>
            }
            @if (snap().errors[field.key]; as error) {
              <p class="field-error record-editor-error" [id]="idOf(field.key) + '-error'">{{ error }}</p>
            }
            @for (option of field.options ?? []; track option.value; let index = $index) {
              <label class="record-editor-option">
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
          </fieldset>
        } @else {
          <div
            class="field record-editor-field"
            [attr.data-key]="field.key"
            [attr.data-kind]="field.kind"
            [attr.data-invalid]="snap().errors[field.key] ? '' : null"
          >
            @if (field.kind === "fixed") {
              <span class="field-label record-editor-label" [id]="idOf(field.key) + '-label'">{{ field.label }}</span>
              <span
                class="record-editor-fixed"
                [id]="idOf(field.key)"
                [attr.aria-labelledby]="idOf(field.key) + '-label ' + idOf(field.key)"
                >{{ snap().draft[field.key] }}</span
              >
              @if (field.hint) {
                <p class="field-description record-editor-hint" [id]="idOf(field.key) + '-hint'">{{ field.hint }}</p>
              }
            } @else {
              @if (field.kind === "checkbox") {
                <label class="record-editor-option">
                  <input
                    type="checkbox"
                    [id]="idOf(field.key)"
                    [checked]="snap().draft[field.key] === 'true'"
                    [attr.aria-describedby]="describedBy(field)"
                    [attr.aria-invalid]="snap().errors[field.key] ? 'true' : null"
                    [lilyFieldAttributes]="field.attributes"
                    (change)="draft().change(field.key, $any($event.target).checked ? 'true' : '')"
                  />
                  {{ field.label }}
                </label>
              } @else {
                <label class="field-label record-editor-label" [attr.for]="idOf(field.key)">{{ field.label }}</label>
              }
              @if (field.hint) {
                <p class="field-description record-editor-hint" [id]="idOf(field.key) + '-hint'">{{ field.hint }}</p>
              }
              @if (snap().errors[field.key]; as error) {
                <p class="field-error record-editor-error" [id]="idOf(field.key) + '-error'">{{ error }}</p>
              }
              @switch (field.kind) {
                @case ("paragraph") {
                  <textarea
                    class="record-editor-textarea"
                    [id]="idOf(field.key)"
                    [value]="snap().draft[field.key]"
                    [attr.aria-describedby]="describedBy(field)"
                    [attr.aria-invalid]="snap().errors[field.key] ? 'true' : null"
                    [lilyFieldAttributes]="field.attributes"
                    (input)="draft().change(field.key, $any($event.target).value)"
                  ></textarea>
                }
                @case ("choice") {
                  <select
                    class="record-editor-select"
                    [id]="idOf(field.key)"
                    [attr.aria-describedby]="describedBy(field)"
                    [attr.aria-invalid]="snap().errors[field.key] ? 'true' : null"
                    [lilyFieldAttributes]="field.attributes"
                    (change)="draft().change(field.key, $any($event.target).value)"
                  >
                    @if (!listed(field, snap().draft[field.key])) {
                      <option [value]="snap().draft[field.key]" data-unlisted="" selected>{{
                        field.unlistedLabel ? field.unlistedLabel(snap().draft[field.key]) : snap().draft[field.key]
                      }}</option>
                    }
                    @for (option of field.options ?? []; track option.value) {
                      <option
                        [value]="option.value"
                        [disabled]="option.disabled ?? false"
                        [selected]="option.value === snap().draft[field.key]"
                        >{{ option.label }}</option
                      >
                    }
                  </select>
                }
                @case ("checkbox") {}
                @case ("custom") {
                  @for (start of [snap().start]; track start) {
                    <ng-container
                      [ngTemplateOutlet]="custom() ?? null"
                      [ngTemplateOutletContext]="{ $implicit: customField(field) }"
                    />
                  }
                }
                @case ("list") {
                  @for (start of [snap().start]; track start) {
                    <ng-container
                      [ngTemplateOutlet]="custom() ?? null"
                      [ngTemplateOutletContext]="{ $implicit: customField(field) }"
                    />
                  }
                }
                @default {
                  <input
                    class="record-editor-input"
                    [type]="field.kind"
                    [attr.step]="field.kind === 'number' ? 'any' : null"
                    [id]="idOf(field.key)"
                    [lilyFieldValue]="snap().draft[field.key]"
                    [attr.aria-describedby]="describedBy(field)"
                    [attr.aria-invalid]="snap().errors[field.key] ? 'true' : null"
                    [lilyFieldAttributes]="field.attributes"
                    (input)="draft().change(field.key, $any($event.target).value)"
                  />
                }
              }
            }
          </div>
        }
      }
      <ng-content />
      </div>
      @if (actions(); as tpl) {
        <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: actionContext() }" />
      } @else {
        <div class="record-editor-actions">
          <button class="record-editor-confirm" type="submit" [attr.aria-disabled]="working() ? 'true' : null">
            {{ confirmLabel() }}
          </button>
          <button
            class="record-editor-cancel"
            type="button"
            [attr.aria-disabled]="working() ? 'true' : null"
            (click)="cancel()"
          >
            {{ cancelLabel() }}
          </button>
        </div>
      }
    </form>
  `,
})
export class RecordEditor<K extends string = string> implements OnInit {
    readonly draft = input.required<RecordDraft<K>>();
    readonly label = input.required<string>();
    readonly confirmLabel = input<string | undefined>(undefined);
    readonly cancelLabel = input<string | undefined>(undefined);
    readonly busy = input<boolean>(false);
    readonly confirmWith = input<RecordEditorConfirmHandler<K> | undefined>(undefined);
    /** True while a promise confirmWith returned has not settled; read it only. */
    readonly pending = model<boolean>(false);
    readonly custom = input<TemplateRef<{ $implicit: RecordEditorCustomField<K> }> | undefined>(
        undefined,
    );
    readonly actions = input<TemplateRef<{ $implicit: RecordEditorActions }> | undefined>(
        undefined,
    );
    readonly className = input<string>("");

    readonly confirmed = output<Extract<RecordDraftResult<K>, { kind: "done" }>>();
    readonly invalidated = output<Extract<RecordDraftResult<K>, { kind: "invalid" }>>();
    readonly cancelled = output<void>();

    private readonly form = viewChild.required<ElementRef<HTMLFormElement>>("form");
    private readonly injector = inject(Injector);
    private readonly uid = `record-editor-${++counter}`;

    // The draft is an external store: count its changes, and read its snapshot through that count, so the form
    // follows draft.change() from anywhere and a new draft starts over.
    private readonly version = signal(0);
    protected readonly snap = computed<RecordDraftSnapshot<K>>(() => {
        this.version();
        return this.draft().snapshot();
    });
    // The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
    protected readonly shown = computed(() =>
        this.draft().fields.filter((field) => !this.snap().hidden.includes(field.key)),
    );

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up.
    private readonly waiting = signal<RecordDraft<K> | undefined>(undefined);
    protected readonly working = computed(() => this.busy() || this.waiting() === this.draft());

    constructor() {
        // After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
        const start = computed(() => this.snap().start);
        effect(() => {
            start();
            untracked(() =>
                clearUnread(this.form().nativeElement, this.draft(), (key) => this.idOf(key)),
            );
        });
        effect(() => this.pending.set(this.waiting() === this.draft()));
        effect((onCleanup) => {
            const draft = this.draft();
            onCleanup(draft.subscribe(() => this.version.update((n) => n + 1)));
        });
    }

    // A field drawn by the consumer needs the template that draws it; rendering nothing would hide the field. Checked
    // on init, so the error reaches whoever renders the editor.
    ngOnInit(): void {
        const undrawn = this.draft().fields.find(
            (field) => (field.kind === "custom" || field.kind === "list") && !this.custom(),
        );
        const group = this.draft().fields.find((field) => field.kind === "group");
        if (group)
            throw new Error(
                `RecordEditor: field "${group.key}" is a group, which only the Svelte, React, Solid and Vue editors draw so far`,
            );
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom template draws it`,
            );
        if (
            !this.actions() &&
            (this.confirmLabel() === undefined || this.cancelLabel() === undefined)
        )
            throw new Error(
                "RecordEditor: confirmLabel and cancelLabel are required without an actions template",
            );
    }

    protected readonly chosenOptions = chosenOptions;
    protected readonly valueText = valueText;

    protected idOf(key: string): string {
        return `${this.uid}-${key}`;
    }

    protected describedBy(field: RecordField<K>): string | null {
        return (
            [
                field.hint ? `${this.idOf(field.key)}-hint` : "",
                this.snap().errors[field.key] ? `${this.idOf(field.key)}-error` : "",
            ]
                .filter(Boolean)
                .join(" ") || null
        );
    }

    protected listed(field: RecordField<K>, value: string): boolean {
        return value === "" || (field.options ?? []).some((option) => option.value === value);
    }

    protected isChecked(field: RecordField<K>, item: string): boolean {
        return itemsOf(this.snap().draft[field.key]).includes(item);
    }

    protected customField(field: RecordField<K>): RecordEditorCustomField<K> {
        const error = this.snap().errors[field.key];
        return {
            field,
            value: this.snap().draft[field.key],
            change: (next: string) => this.draft().change(field.key, next),
            id: this.idOf(field.key),
            describedBy: this.describedBy(field) ?? undefined,
            invalid: Boolean(error),
            error,
            label: field.label,
            hint: field.hint,
            hintId: `${this.idOf(field.key)}-hint`,
            errorId: `${this.idOf(field.key)}-error`,
            errorPrefix: undefined,
            readOnly: Boolean(field.readOnly),
        };
    }

    protected actionContext(): RecordEditorActions {
        return { busy: this.working(), confirm: () => this.confirm(), cancel: () => this.cancel() };
    }

    /** Moves focus to a field's control (the first of several), after the next render. */
    focusField(key: K): void {
        this.focusOn((form) => controlOf(form, key, this.idOf(key)));
    }

    // After the render, so a control's new error is in its description when focus reads it.
    private focusOn(find: (form: HTMLFormElement) => HTMLElement | null): void {
        afterNextRender(() => find(this.form().nativeElement)?.focus(), {
            injector: this.injector,
        });
    }

    // After errors appear: an error of the form as a whole, else the first invalid field.
    private focusErrors(first: K | undefined): void {
        if (this.draft().formErrors.length > 0)
            this.focusOn((form) => form.querySelector<HTMLElement>(".record-editor-error-summary"));
        else if (first !== undefined) this.focusField(first);
    }

    /** Shows a refused write's errors (draft.reject), the form's own above the fields, and focuses them. */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined {
        const first = this.draft().reject(errors, formErrors);
        this.focusErrors(first);
        return first;
    }

    /** Moves focus to the first field that is not fixed, as after "Add and start another". */
    focusFirst(): void {
        const first = this.draft().fields.find(
            (field) =>
                field.kind !== "fixed" &&
                !field.readOnly &&
                !this.draft().hidden.includes(field.key),
        );
        if (first) this.focusField(first.key);
    }

    // The outcome goes to the draft that was confirmed, even if another has replaced it since.
    private settle(confirmed: RecordDraft<K>, outcome: RecordEditorOutcome<K> | void): void {
        const refused = settleOutcome(confirmed, outcome);
        if (refused && confirmed === this.draft()) this.focusErrors(refused.first);
    }

    private async wait(
        confirmed: RecordDraft<K>,
        promise: Promise<RecordEditorOutcome<K> | void>,
    ): Promise<void> {
        this.waiting.set(confirmed);
        try {
            this.settle(confirmed, await promise);
        } finally {
            if (this.waiting() === confirmed) this.waiting.set(undefined);
        }
    }

    confirm(): void {
        if (this.working()) return;
        const badInput = unreadInput(this.form().nativeElement, this.draft(), (key) =>
            this.idOf(key),
        );
        const result = this.draft().confirm({ badInput });
        if (result.kind === "invalid") {
            this.focusErrors(result.first);
            this.invalidated.emit(result);
        } else {
            this.confirmed.emit(result);
            const outcome = this.confirmWith()?.(result);
            // Not awaited: a rejection stays unhandled here, so it reaches the page's own error reporting.
            if (isPromise(outcome)) void this.wait(this.draft(), outcome);
            else this.settle(this.draft(), outcome);
        }
    }

    cancel(): void {
        if (this.working()) return;
        this.draft().cancel();
        this.cancelled.emit();
    }

    protected onSubmit(event: Event): void {
        event.preventDefault();
        this.confirm();
    }

    protected toggle(field: RecordField<K>, item: string, checked: boolean): void {
        const items = new Set(itemsOf(this.snap().draft[field.key]));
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
