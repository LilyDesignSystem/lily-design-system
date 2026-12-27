import {
    ChangeDetectionStrategy,
    Component,
    computed,
    afterRenderEffect,
    ElementRef,
    viewChild,
    input,
    model,
    output,
    signal,
    OnInit,
} from "@angular/core";
import { autosuggestKey, suggestionIndex } from "./autosuggest-keys";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

let nextId = 0;

export interface AutosuggestSuggestion {
    value: string;
    label: string;
}

/**
 * Autosuggest — a text input that proposes matching options as users type
 *
 * Headless Angular component: the WAI-ARIA combobox pattern with list
 * autocomplete, rooted on `<div class="autosuggest {className}">`. The input
 * is the combobox; the suggestions are a listbox of options. The consumer
 * computes `suggestions` from the `query` output (filtering, fetching); the
 * component owns the open state, the highlight, the keys and the selection.
 * Ships zero CSS.
 *
 * Keyboard: ArrowDown / ArrowUp open the list and move the highlight
 * (wrapping), Home / End jump while open, Enter chooses, Escape closes.
 * Choosing writes the suggestion's `value` into the two-way `value`, emits
 * `selected` and closes. Blur closes; pressing an option keeps focus in the
 * input so a click can choose it.
 */
@Component({
    selector: "lily-autosuggest",
    providers: [provideFormValue(() => Autosuggest, "value")],
    standalone: true,
    template: `<div class="autosuggest {{ className() }}">
    <input
      class="autosuggest-input"
      type="text"
      role="combobox"
      autocomplete="off"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
      aria-autocomplete="list"
      [attr.aria-expanded]="open() ? 'true' : 'false'"
      [attr.aria-controls]="listId"
      [attr.aria-activedescendant]="open() && active() >= 0 ? optionId(active()) : null"
      [attr.placeholder]="placeholder() || null"
      [attr.name]="name() || null"
      [value]="value()"
      (input)="onInput($event)"
      (keydown)="onKeydown($event)"
      (blur)="close()"
    />
    <ul #list
      class="autosuggest-list"
      role="listbox"
      [id]="listId"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null"
      [hidden]="!open()"
      (mousedown)="$event.preventDefault()"
    >
      @for (suggestion of suggestions(); track suggestion.value; let index = $index) {
        <li
          class="autosuggest-option"
          role="option"
          [id]="optionId(index)"
          [attr.aria-selected]="index === active() ? 'true' : 'false'"
          [attr.data-value]="suggestion.value"
          (click)="choose(index)"
        >{{ suggestion.label }}</li>
      }
    </ul>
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
export class Autosuggest implements OnInit {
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
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** The input's text. Two-way bindable. */
    readonly value = model<string>("");
    /** The options to show. */
    readonly suggestions = input<AutosuggestSuggestion[]>([]);
    readonly placeholder = input<string>("");
    /** Form field name of the input. */
    readonly name = input<string>("");
    readonly className = input<string>("");
    /** The typed text, as the user types. */
    readonly query = output<string>();
    /** The chosen suggestion's value. */
    readonly selected = output<string>();

    protected readonly listId = `autosuggest-list-${nextId++}`;
    private readonly wanted = signal(false);
    private readonly list = viewChild<ElementRef<HTMLUListElement>>("list");
    private readonly activeValue = signal<string | undefined>(undefined);
    protected readonly active = computed(() =>
        suggestionIndex(this.suggestions(), this.activeValue()),
    );
    protected readonly open = computed(() => this.wanted() && this.suggestions().length > 0);

    private readonly takeReset = restoreOnFormReset(this.value, 0, undefined, () => this.close());

    constructor() {
        afterRenderEffect(() => {
            const index = this.active();
            if (index < 0) this.activeValue.set(undefined);
            else this.list()?.nativeElement.children[index]?.scrollIntoView?.({ block: "nearest" });
        });
    }

    protected optionId(index: number): string {
        return `${this.listId}-option-${index}`;
    }

    protected choose(index: number): void {
        const suggestion = this.suggestions()[index];
        if (!suggestion) return;
        this.takeReset();
        this.value.set(suggestion.value);
        this.close();
        this.selected.emit(suggestion.value);
    }

    protected close(): void {
        this.wanted.set(false);
        this.activeValue.set(undefined);
    }

    protected onInput(event: Event): void {
        this.value.set((event.target as HTMLInputElement).value);
        this.wanted.set(true);
        this.activeValue.set(undefined);
        this.query.emit(this.value());
    }

    protected onKeydown(event: KeyboardEvent): void {
        this.takeReset.flush();
        const action = autosuggestKey(
            event,
            this.suggestions().length,
            this.wanted(),
            this.active(),
        );
        if (!action) return;
        if (action.kind !== "close" || this.open()) event.preventDefault();
        if (action.kind === "close") return this.close();
        if (action.kind === "choose") return this.choose(this.active());
        this.wanted.set(true);
        this.activeValue.set(this.suggestions()[action.index]?.value);
    }

    ngOnInit(): void {
        warnMissingName(
            "Autosuggest",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
