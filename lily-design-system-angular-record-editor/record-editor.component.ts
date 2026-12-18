// RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
// that returns only what changed. It never reads or writes a data source.
//
// Inputs:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
//     opens. Pass a new draft to start again; a refresh of the caller's data must not make a new one.
//   label — string, REQUIRED. Accessible name of the <form>.
//   confirmLabel, cancelLabel — string. The two buttons' text; REQUIRED unless `actions` is given or the
//     editor is `readOnly`.
//   busy — boolean, default false. While true the form ignores confirm and cancel, keeps focus where it is (the
//     buttons are aria-disabled, not disabled), and sets aria-busy.
//   custom — TemplateRef<RecordEditorCustomField<K>>. Draws `custom` and `list` fields; its context's $implicit is
//     the field's { field, value, change, id, describedBy, invalid, error, … }.
//   adjacent — TemplateRef<RecordEditorCustomField<K>>. Drawn after each field's control (a Today button).
//   counter — TemplateRef<RecordEditorCounter<K>>. Draws the count of a field with `characterCount`, which requires it.
//   requiredText, optionalText — string. Put after the label of each field with `required: true`, or of every other field
//     when given, in your words ("(required)", "(optional)").
//   errorPrefix — string. Put before each error, in its own span.
//   errorSummary — TemplateRef<RecordEditorErrorSummary<K>>. Your error summary, focused instead of the first field.
//   readOnly — boolean, default false. Every value as text, with no actions.
//   sections — RecordEditorSection<K>[]. Groups the fields under legends; every field once, in the draft's order.
//   actions — TemplateRef<RecordEditorActions>. Replaces the two default buttons; $implicit is { busy, confirm, cancel };
//     confirm(intent) names a secondary action.
//   className — string. Added to the <form>'s class.
//
// Outputs:
//   confirmed — { kind: "done"; patch; base; intent? }. After a valid confirmation. An unchanged edit has an empty patch:
//     stage nothing.
//   invalidated — { kind: "invalid"; first; errors; fieldIds; intent? }. After an invalid one; focus is already on the
//     first invalid control, or on your error summary.
//   confirmWith — (result) => outcome | Promise<outcome>. Called after the confirm event; gives what became of the
//     confirmation, { saved?, errors?, formErrors? }. Until a promise settles the editor is busy, and `pending` says so
//     ([(pending)]). Nothing returned, nothing assumed.
//   cancelled — void. After Cancel; the draft is back to its opening values.
//
// Content: projected after the fields, before the actions.
// Methods: focusField(key), focusFirst(), fieldId(key), reject(errors, formErrors?).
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
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import {
    isPromise,
    settleOutcome,
    type RecordDraft,
    type RecordDraftSnapshot,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorCounter,
    type RecordEditorCustomField,
    type RecordEditorDone,
    type RecordEditorErrorSummary,
    type RecordEditorInvalid,
    type RecordEditorOutcome,
    type RecordEditorSection,
} from "./record-draft";
import { RecordEditorFields } from "./record-editor-fields.component";

let instances = 0;

@Component({
    selector: "lily-record-editor",
    standalone: true,
    imports: [NgTemplateOutlet, RecordEditorFields],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <form
      #form
      class="record-editor {{ className() }}"
      [attr.aria-label]="label()"
      [attr.aria-busy]="working() ? 'true' : null"
      [attr.data-read-only]="readOnly() ? '' : null"
      novalidate
      (submit)="onSubmit($event)"
    >
      @if (!readOnly() && (snap().formErrors.length > 0 || (errorSummary() && errors().length > 0))) {
        <div class="record-editor-error-summary" tabindex="-1">
          @if (errorSummary(); as tpl) {
            <ng-container
              [ngTemplateOutlet]="tpl"
              [ngTemplateOutletContext]="{ $implicit: { errors: errors(), formErrors: snap().formErrors } }"
            />
          } @else {
            @for (message of snap().formErrors; track $index) {
              <p class="field-error record-editor-error">@if (errorPrefix()) {<span class="field-error-prefix record-editor-error-prefix">{{ errorPrefix() }}</span>}{{ errorPrefix() ? " " + message : message }}</p>
            }
          }
        </div>
      }
      <div
        lilyRecordEditorFields
        [idPrefix]="uid"
        [draft]="draft()"
        [custom]="custom()"
        [adjacent]="adjacent()"
        [counter]="counter()"
        [errorPrefix]="errorPrefix()"
        [requiredText]="requiredText()"
        [optionalText]="optionalText()"
        [readOnly]="readOnly()"
        [sections]="sections()"
      >
        <ng-content />
      </div>
      <!-- A read-only editor has no actions: the surrounding dialog's close button closes it. -->
      @if (readOnly()) {} @else if (actions(); as tpl) {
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
    readonly adjacent = input<TemplateRef<{ $implicit: RecordEditorCustomField<K> }> | undefined>(
        undefined,
    );
    readonly counter = input<TemplateRef<{ $implicit: RecordEditorCounter<K> }> | undefined>(
        undefined,
    );
    readonly errorPrefix = input<string | undefined>(undefined);
    readonly requiredText = input<string | undefined>(undefined);
    readonly optionalText = input<string | undefined>(undefined);
    readonly errorSummary = input<
        TemplateRef<{ $implicit: RecordEditorErrorSummary<K> }> | undefined
    >(undefined);
    readonly readOnly = input<boolean>(false);
    readonly sections = input<readonly RecordEditorSection<K>[] | undefined>(undefined);
    readonly className = input<string>("");

    readonly confirmed = output<RecordEditorDone<K>>();
    readonly invalidated = output<RecordEditorInvalid<K>>();
    readonly cancelled = output<void>();

    private readonly form = viewChild.required<ElementRef<HTMLFormElement>>("form");
    private readonly inner = viewChild<RecordEditorFields<K>>(RecordEditorFields);
    private readonly injector = inject(Injector);
    protected readonly uid = `record-editor-${++instances}`;

    // The draft is an external store: count its changes, and read its snapshot through that count, so the form
    // follows draft.change() from anywhere and a new draft starts over.
    private readonly version = signal(0);
    protected readonly snap = computed<RecordDraftSnapshot<K>>(() => {
        this.version();
        return this.draft().snapshot();
    });
    // The errors for the summary, in field order.
    protected readonly errors = computed(() => {
        const found = this.snap().errors;
        return this.draft().fields.flatMap(({ key, label }) => {
            const message = found[key];
            return message ? [{ key, label, message, id: this.fieldId(key) }] : [];
        });
    });

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up.
    private readonly waiting = signal<RecordDraft<K> | undefined>(undefined);
    protected readonly working = computed(() => this.busy() || this.waiting() === this.draft());

    constructor() {
        effect(() => this.pending.set(this.waiting() === this.draft()));
        effect((onCleanup) => {
            const draft = this.draft();
            onCleanup(draft.subscribe(() => this.version.update((n) => n + 1)));
        });
    }

    // Checked on init, so the error reaches whoever renders the editor.
    ngOnInit(): void {
        if (
            !this.readOnly() &&
            !this.actions() &&
            (this.confirmLabel() === undefined || this.cancelLabel() === undefined)
        )
            throw new Error(
                "RecordEditor: confirmLabel and cancelLabel are required without an actions template",
            );
    }

    protected actionContext(): RecordEditorActions {
        return {
            busy: this.working(),
            confirm: (intent) => this.confirm(intent),
            cancel: () => this.cancel(),
        };
    }

    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    fieldId(key: K): string {
        return this.inner()?.fieldId(key) ?? `${this.uid}-${key}`;
    }

    /** Moves focus to a field's control (the first of several), after the next render. */
    focusField(key: K): void {
        this.inner()?.focusField(key);
    }

    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    focusFirst(): void {
        this.inner()?.focusFirst();
    }

    // After errors appear and are drawn: the summary when there is one (the consumer's, or an error of the form as a
    // whole), else the first invalid field.
    private focusErrors(first: K | undefined): void {
        const summary = this.draft().formErrors.length > 0 || this.errorSummary();
        if (first === undefined && !summary) return;
        this.inner()?.openErrors();
        if (!summary) return this.focusField(first!);
        afterNextRender(
            () =>
                this.form()
                    .nativeElement.querySelector<HTMLElement>(".record-editor-error-summary")
                    ?.focus(),
            { injector: this.injector },
        );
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

    confirm(given?: unknown): void {
        if (this.readOnly() || this.working()) return;
        // Passed an event by a template, confirm has no intent.
        const intent = typeof given === "string" ? { intent: given } : {};
        const result = this.draft().confirm({ badInput: this.inner()?.badInput() });
        if (result.kind === "invalid") {
            this.focusErrors(result.first);
            const fieldIds = Object.fromEntries(
                Object.keys(result.errors).map((key) => [key, this.fieldId(key as K)]),
            ) as Partial<Record<K, string>>;
            this.invalidated.emit({ ...result, fieldIds, ...intent });
        } else {
            const done = { ...result, ...intent };
            this.confirmed.emit(done);
            const outcome = this.confirmWith()?.(done);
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
}
