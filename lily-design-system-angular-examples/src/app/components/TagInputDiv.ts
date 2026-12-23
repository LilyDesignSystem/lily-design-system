import {
    ChangeDetectionStrategy,
    Component,
    effect,
    ElementRef,
    input,
    model,
    OnInit,
    output,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";
import { applyPartAttributes, type PartAttributes } from "./part-attributes";
import { isTagEnter, offerTags, pasteTags, tagsIn } from "./tag-entry";

// The attributes the component owns on its field; a consumer's cannot replace them.
const FIELD_OWN = [
    "type",
    "value",
    "aria-label",
    "aria-labelledby",
    "disabled",
    "required",
    "placeholder",
    "name",
];

/**
 * TagInputDiv — an input for adding and removing tags
 *
 * Headless Angular component: a `role="group"` root with the kebab-case class hook `tag-input-div` and the
 * consumer-provided `className`, holding the consumer's tags and a text field. Enter with text emits `added` with the
 * trimmed text and clears the field (unless `canAdd` returns false, which keeps the text); with no text it stays a normal Enter, which submits a surrounding form; during
 * an IME composition it confirms the composition. The consumer keeps the tags and projects them, with their remove
 * buttons. Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-tag-input-div",
    providers: [provideFormValue(() => TagInputDiv, "value")],
    standalone: true,
    template: `<div
      class="tag-input-div {{ className() }}"
      role="group"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
    >
      <ng-content />
      <input
        #field
        class="tag-input-div-field"
        type="text"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        autocomplete="off"
        [value]="value()"
        (input)="value.set($any($event.target).value)"
        (keydown)="onKeydown($event)"
        (paste)="onPaste($event)"
        [disabled]="disabled()"
        [required]="required()"
        [attr.placeholder]="placeholder() || null"
        [attr.name]="name() || null"
      />
    </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagInputDiv implements OnInit {
    private readonly field = viewChild<ElementRef<HTMLInputElement>>("field");

    /** Accessible label, applied to aria-label on the group and the field. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);
    /** The field's placeholder. */
    readonly placeholder = input<string>("");
    /** The field's name. */
    readonly name = input<string>("");
    /**
     * More attributes for the inner `<input>` (id, autocomplete, maxlength, aria-describedby, inputmode; tasks.md P85-T9).
     */
    readonly inputAttributes = input<PartAttributes | undefined>(undefined);
    /**
     * Splits text into tags, such as on commas and line breaks. With it, Enter adds every tag it returns, and a paste that
     * splits into more than one adds them all instead of inserting the text. Rejected tags stay in the field, each with the
     * separator that followed it, so a retry adds none twice (tasks.md P85-T9, P96-T64).
     */
    readonly parse = input<((text: string) => string[]) | undefined>(undefined);
    /**
     * Asked with the trimmed text before a tag is added. Return `false` to reject it (a duplicate, too long, not
     * allowed): `added` is not emitted and the field keeps the text, so the draft survives the rejection (tasks.md
     * P96-T16; Svelte's `onadd` returning false). An output cannot answer back, so a rejection needs this input.
     */
    readonly canAdd = input<((value: string) => boolean | void) | undefined>(undefined);
    /** Emitted with the trimmed text when Enter adds a tag. */
    readonly added = output<string>();

    constructor() {
        restoreOnFormReset(this.value);
        effect((onCleanup) => {
            const field = this.field()?.nativeElement;
            if (field) onCleanup(applyPartAttributes(field, this.inputAttributes(), FIELD_OWN));
        });
    }

    private readonly add = (tag: string): boolean => {
        if (this.canAdd()?.(tag) === false) return false;
        this.added.emit(tag);
        return true;
    };

    protected onKeydown(event: KeyboardEvent): void {
        const input = event.currentTarget as HTMLInputElement;
        if (!isTagEnter(event, input)) return;
        const draft = input.value;
        const text = this.value();
        const tags = tagsIn(text, this.parse());
        if (tags.length === 0) return;
        event.preventDefault();
        const rest = offerTags(text, tags, this.add);
        if (input.value !== draft || this.value() !== text) return;
        this.value.set(rest);
    }

    protected onPaste(event: ClipboardEvent): void {
        const field = event.currentTarget as HTMLInputElement;
        if (pasteTags(event, field, this.parse(), this.add)) this.value.set(field.value);
    }

    ngOnInit(): void {
        warnMissingName("TagInputDiv", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
