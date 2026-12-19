import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    model,
    output,
    signal,
    OnInit,
} from "@angular/core";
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
      [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null"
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
    <ul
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
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Autosuggest implements OnInit {
    /** Accessible label, on both the input and the listbox. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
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
    protected readonly active = signal(-1);
    protected readonly open = computed(() => this.wanted() && this.suggestions().length > 0);

    constructor() {
        restoreOnFormReset(this.value);
    }

    protected optionId(index: number): string {
        return `${this.listId}-option-${index}`;
    }

    protected choose(index: number): void {
        const suggestion = this.suggestions()[index];
        if (!suggestion) return;
        this.value.set(suggestion.value);
        this.close();
        this.selected.emit(suggestion.value);
    }

    protected close(): void {
        this.wanted.set(false);
        this.active.set(-1);
    }

    protected onInput(event: Event): void {
        this.value.set((event.target as HTMLInputElement).value);
        this.wanted.set(true);
        this.active.set(-1);
        this.query.emit(this.value());
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (event.isComposing || event.ctrlKey || event.metaKey) return; // The key is the IME's or the browser's.
        // Alt means something only with ArrowDown and ArrowUp (APG; tasks.md P69-T2).
        if (event.altKey && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        const count = this.suggestions().length;
        const open = this.open();
        const active = this.active();
        switch (event.key) {
            case "ArrowDown":
                if (count === 0) return;
                if (event.altKey) {
                    if (open) return;
                    this.wanted.set(true);
                    break;
                }
                this.active.set(open ? (active + 1) % count : 0);
                this.wanted.set(true);
                break;
            case "ArrowUp":
                if (event.altKey) {
                    if (!open) return;
                    this.wanted.set(false);
                    this.active.set(-1);
                    break;
                }
                if (count === 0) return;
                this.active.set(open && active > 0 ? active - 1 : count - 1);
                this.wanted.set(true);
                break;
            case "Home":
                if (!open) return;
                this.active.set(0);
                break;
            case "End":
                if (!open) return;
                this.active.set(count - 1);
                break;
            case "Enter":
                if (!open || active < 0) return;
                this.choose(active);
                break;
            case "Escape":
                if (!open) return;
                this.close();
                break;
            default:
                return;
        }
        event.preventDefault();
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
