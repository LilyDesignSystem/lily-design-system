import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    afterNextRender,
    computed,
    inject,
    input,
    model,
    output,
    viewChild,
    signal,
} from "@angular/core";
import { LILY_FORM_MANAGED, provideFormDisabled, provideFormValue } from "./form-value";
import { composerEnter, syncComposerSend } from "./composer-enter";
import { afterFormReset } from "./after-form-reset";

/**
 * ChatComposer — a chat input form: a textarea that grows with its content, sends on Enter, and turns its
 * send button into a stop button while a reply is in progress.
 *
 * A headless chat input form: a <textarea> that grows with its content (rows from the number of lines, clamped between minRows and maxRows) and ONE button that is "send" normally and turns into "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter while an IME composition is in progress does nothing. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does, in its send handler), never animates, and carries no strings: the textarea name, the send word and the stop word are required props. Models, attachments and menus are consumer composition (put them in the default slot, rendered before the textarea).
 * Angular: `value` is a model(); `send` (the text) and `stop` are outputs. Content projected into
 * the component is rendered before the textarea. No rest-props spread (Angular cannot spread onto
 * an inner element).
 */
@Component({
    selector: "lily-chat-composer",
    providers: [
        provideFormValue(() => ChatComposer, "value"),
        provideFormDisabled(() => ChatComposer, "formDisabled"),
    ],
    standalone: true,
    template: `<form class="chat-composer {{ className() }}" (submit)="onSubmit($event, field)"><ng-content /><textarea #field
      class="chat-composer-input"
      [attr.aria-label]="label()"
      [value]="value()"
      [attr.rows]="rows()"
      [attr.placeholder]="placeholder() || null"
      [attr.name]="name() || null"
      [disabled]="unavailable()"
      (input)="onInput(field, button)"
      (keydown)="onKeydown($event, field, button)"
    ></textarea><button #button
      class="chat-composer-button"
      [attr.type]="busy() ? 'button' : 'submit'"
      [attr.data-state]="busy() ? 'stop' : 'send'"
      [disabled]="unavailable() || (!busy() && empty())"
      (click)="onButtonClick($event, button)"
    ><span class="chat-composer-button-label">{{ busy() ? stopLabel() : sendLabel() }}</span></button></form>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatComposer {
    /** Accessible name of the textarea. */
    readonly label = input.required<string>();
    /** Word for the send button. */
    readonly sendLabel = input.required<string>();
    /** Word for the stop button. */
    readonly stopLabel = input.required<string>();
    readonly placeholder = input<string>("");
    readonly name = input<string>("");
    readonly minRows = input<number>(1);
    readonly maxRows = input<number>(8);
    /** A reply is in progress. */
    readonly busy = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");
    /** The text. Bindable. */
    readonly value = model<string>("");
    readonly send = output<string>();
    readonly stop = output<void>();

    /** Set by LilyFormControl when the form control is disabled. */
    readonly formDisabled = signal(false);
    protected readonly unavailable = computed(() => this.disabled() || this.formDisabled());
    private readonly managed = inject(LILY_FORM_MANAGED, { self: true, optional: true });

    protected readonly empty = computed(() => this.value().trim() === "");
    protected readonly rows = computed(() =>
        Math.min(this.maxRows(), Math.max(this.minRows(), this.value().split("\n").length)),
    );

    private reset?: ReturnType<typeof afterFormReset>;

    protected onInput(field: HTMLTextAreaElement, button: HTMLButtonElement): void {
        this.value.set(field.value);
        syncComposerSend(field, button);
    }

    protected onKeydown(
        event: KeyboardEvent,
        field: HTMLTextAreaElement,
        button: HTMLButtonElement,
    ): void {
        if (event.key === "Enter" && this.reset?.flush()) syncComposerSend(field, button);
        composerEnter(event, field, button);
    }

    protected onSubmit(event: Event, field: HTMLTextAreaElement): void {
        if (event.defaultPrevented) return;
        event.preventDefault();
        // Native reset has already restored the field even if the model is still pending.
        const draft = field.value;
        if (this.unavailable() || this.busy() || !draft.trim() || field.matches(":disabled"))
            return;
        this.send.emit(draft);
    }

    protected onButtonClick(event: Event, button: HTMLButtonElement): void {
        if (this.busy() && !event.defaultPrevented && !button.matches(":disabled"))
            this.stop.emit();
    }

    private readonly field = viewChild.required<ElementRef<HTMLTextAreaElement>>("field");

    constructor() {
        const destroy = inject(DestroyRef);
        afterNextRender(() => {
            // The form is inside the host and may also contain projected inputs.
            const field = this.field().nativeElement;
            field.defaultValue = this.value();
            this.reset = afterFormReset(
                field.form!,
                () => {
                    // Angular Forms has already reset its model; the browser's default is not its value.
                    if (this.managed) field.value = this.value();
                    else this.value.set(field.value);
                },
                field,
            );
            destroy.onDestroy(this.reset);
        });
    }
}
