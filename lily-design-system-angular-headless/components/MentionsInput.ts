import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    inject,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { attachMentions } from "./widget-keys";
import { syncPopover } from "./Popover";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

let nextId = 0;

/**
 * MentionsInput — a text input that suggests people or items after a trigger character
 *
 * Headless Angular component. A `<div>` (publishing `data-trigger-char`) holding a
 * text `<input role="combobox" aria-autocomplete="list" aria-haspopup="listbox">` and
 * the suggestions panel it controls, hidden unless `expanded`. The consumer watches
 * the value for the trigger character, fills the panel (projected content), sets
 * `expanded`, and handles Arrow Down / Up, Enter and Escape. `value` is two-way and
 * goes back to its first value on form reset. Ships zero CSS.
 */
@Component({
    selector: "lily-mentions-input",
    providers: [provideFormValue(() => MentionsInput, "value")],
    standalone: true,
    template: `<div class="mentions-input {{ className() }}" [attr.data-trigger-char]="triggerChar()">
        <input [attr.name]="name() || null" [attr.form]="form() || null"
            class="mentions-input-control"
            type="text"
            role="combobox"
            [attr.aria-label]="label() || ariaLabel() || null" [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
            aria-haspopup="listbox"
            [attr.aria-controls]="suggestionsId"
            [attr.aria-expanded]="expanded() ? 'true' : 'false'"
            aria-autocomplete="list"
            [value]="value()"
            [attr.placeholder]="placeholder() || null"
            [disabled]="disabled()"
            (input)="value.set($any($event.target).value)"
        />
        <div #panel popover="manual" class="mentions-input-suggestions" [id]="suggestionsId">
            <ng-content />
        </div>
    </div>`,
    host: {
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-errormessage]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MentionsInput {
    private readonly keysHost = inject(ElementRef);
    private readonly keysDestroy = inject(DestroyRef);

    ngAfterViewInit(): void {
        const root = this.keysHost.nativeElement.querySelector(".mentions-input");
        this.keysDestroy.onDestroy(
            attachMentions(root, {
                onOpen: (open) => this.expanded.set(open),
                onQuery: (query) => this.query.emit(query),
                onSelect: (value) => this.mention.emit(value),
            }),
        );
    }

    private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");

    private readonly syncPanel = afterRenderEffect(() => {
        const el = this.panel()?.nativeElement;
        if (el) syncPopover(el, this.expanded());
    });
    /** Accessible name of the input (required). */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The ids of the description and error text, written as `aria-describedby`; they go on the element inside. */
    readonly ariaDescribedby = input<string | undefined>(undefined, { alias: "aria-describedby" });
    /** `aria-invalid`, for an error found by a script or the server; it goes on the element inside. */
    readonly ariaInvalid = input<boolean | string | undefined>(undefined, {
        alias: "aria-invalid",
    });
    /** The id of the error message, written as `aria-errormessage`; it goes on the element inside. */
    readonly ariaErrormessage = input<string | undefined>(undefined, {
        alias: "aria-errormessage",
    });
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** Form field name, on the inner control, so a form submits what was typed. */
    readonly name = input<string>("");
    /** The id of the form the control belongs to, when the component is outside it. */
    readonly form = input<string>();
    /** The text (two-way). */
    readonly value = model<string>("");
    /** The character that opens the suggestions, published as data-trigger-char. */
    readonly triggerChar = input<string>("@");
    /** Whether the suggestions panel is open. */
    /** Whether the list is open. Two-way bindable. */
    readonly expanded = model<boolean>(false);
    /** The text after the trigger character. */
    readonly query = output<string>();
    /** The mention written. */
    readonly mention = output<string>();
    readonly placeholder = input<string>("");
    readonly disabled = input<boolean>(false);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");

    protected readonly suggestionsId = `mentions-input-suggestions-${nextId++}`;

    constructor() {
        restoreOnFormReset(this.value);
    }
}
