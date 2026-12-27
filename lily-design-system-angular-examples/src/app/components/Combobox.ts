import {
    afterRenderEffect,
    computed,
    effect,
    signal,
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    inject,
    input,
    model,
    OnInit,
    output,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { syncPopover } from "./Popover";
import { restoreOnFormReset } from "./form-reset";
import { attachCombobox, setActiveOption } from "./combobox-keys";
import { provideFormValue } from "./form-value";

let nextId = 0;

/**
 * Combobox — a text input combined with a dropdown list for filtering options
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `combobox` and the consumer-provided `className`: a
 * text input with `role="combobox"` and, while `open`, a listbox holding the
 * projected options. combobox-keys.ts owns the keys, typing, blur and pointer,
 * the module the catalogs share: arrows open and move (wrapping), Home and End
 * jump, Enter chooses, Escape closes, Alt+ArrowDown opens, Alt+ArrowUp closes.
 * Filtering is the consumer's. Ported from the Svelte reference (tasks.md
 * P12-T5a; this was a stub with no input or listbox).
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-combobox",
    providers: [provideFormValue(() => Combobox, "value")],
    standalone: true,
    template: `<div class="combobox {{ className() }}">
    <input
      #field
      [attr.form]="form() || null"
      type="text"
      role="combobox"
      [attr.id]="inputId() || null"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null"
      [attr.aria-describedby]="described()"
      [attr.aria-errormessage]="ariaErrormessage() || null"
      [attr.aria-invalid]="invalid() ? 'true' : (ariaInvalid() ?? null)"
      [attr.aria-expanded]="open() ? 'true' : 'false'"
      [attr.aria-controls]="listboxId"
      aria-autocomplete="list"
      [value]="value()"
      (input)="value.set($any($event.target).value); selectedValue.set('')"
    />
    @if (name()) {
      <input type="hidden" [attr.name]="name()" [value]="selectedValue()" [attr.form]="form() || null" />
    }
    <div #panel popover="manual" role="listbox" [id]="listboxId" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null"><ng-content /></div>
    @if (resultsLabel() || noResultsLabel()) {
      <p class="combobox-status" role="status" [attr.data-results]="resultCount() ?? null">{{ status() }}</p>
    }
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
export class Combobox implements OnInit, AfterViewInit {
    private readonly destroyRef = inject(DestroyRef);

    private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
    private readonly field = viewChild<ElementRef<HTMLInputElement>>("field");

    private readonly syncPanel = afterRenderEffect(() => {
        const el = this.panel()?.nativeElement;
        const input = this.field()?.nativeElement;
        const open = this.open();
        if (el) syncPopover(el, open);
        // Closed from outside: no highlight survives into the next opening.
        if (el && input && !open) setActiveOption(input, el, null);
    });
    /** Accessible label, on both the input and the listbox. */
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
    /** The field's ids first, then the caller's. */
    protected readonly described = computed(
        () => [this.describedBy(), this.ariaDescribedby()].filter(Boolean).join(" ") || null,
    );
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /**
     * Ids for aria-describedby on the inner input, such as Field's description and error; attributes on the host
     * cannot reach the input (tasks.md P96-T17).
     */
    readonly describedBy = input<string>("");
    /** aria-invalid="true" on the inner input while an error is shown, such as Field's invalid. */
    readonly invalid = input<boolean>(false);
    /** Current input value. Two-way bindable. */
    readonly value = model<string>("");
    /** Whether the listbox is shown. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    /** The chosen option's `data-value`, else its text. */
    readonly selected = output<string>();
    /**
     * The chosen option's value, "" while nothing is chosen; typing clears it. Two-way bindable as
     * [(selectedValue)] (`selected` is the event of the moment of choosing, so the state has its own name; tasks.md P96-T45).
     */
    readonly selectedValue = model<string>("");
    /** Form field name: a hidden input sends `selectedValue`, the option's value, never the words in the field. */
    readonly name = input<string>("");
    /** The id of the form the text and hidden inputs belong to, when the combobox sits outside it. */
    readonly form = input<string>("");
    /** The id of the inner input, for a <label for> such as Field's (its inputId). */
    readonly inputId = input<string>("");
    private initialSelected = "";
    readonly className = input<string>("");
    /** How many options match the text, as the consumer counts them. */
    readonly resultCount = input<number | undefined>(undefined);
    /** The count in the consumer's words, announced politely when typing pauses. */
    readonly resultsLabel = input<((count: number) => string) | undefined>(undefined);
    /** The consumer's words when nothing matches, shown and announced. */
    readonly noResultsLabel = input<string>("");
    /** How long typing must pause, in milliseconds, before the count is announced. Default 500. */
    readonly statusDelay = input<number>(500);

    // The count, or "no matches", in the consumer's words, after typing pauses (P34-T2).
    protected readonly status = signal("");
    private readonly statusEffect = effect((onCleanup) => {
        const count = this.resultCount();
        const words =
            count === undefined
                ? ""
                : count === 0
                  ? this.noResultsLabel()
                  : (this.resultsLabel()?.(count) ?? "");
        const open = this.open();
        this.value();
        // Closed is free: the status is cleared at once and no timer waits (spec/headless, unused means free).
        if (!open || !words) {
            this.status.set("");
            return;
        }
        const timer = setTimeout(() => this.status.set(words), this.statusDelay());
        onCleanup(() => clearTimeout(timer));
    });

    protected readonly listboxId = `combobox-listbox-${nextId++}`;

    private readonly takeReset = restoreOnFormReset(this.value, 0, this.form, () => {
        this.selectedValue.set(this.initialSelected);
        this.open.set(false);
    });

    ngAfterViewInit(): void {
        const detach = attachCombobox(this.field()!.nativeElement, this.panel()!.nativeElement, {
            flushReset: this.takeReset.flush,
            open: () => this.open(),
            setOpen: (next) => this.open.set(next),
            choose: (chosen) => {
                this.takeReset();
                this.value.set(chosen);
                this.selectedValue.set(chosen);
                this.selected.emit(chosen);
            },
        });
        this.destroyRef.onDestroy(detach);
    }

    ngOnInit(): void {
        this.initialSelected = this.selectedValue();
        warnMissingName(
            "Combobox",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
