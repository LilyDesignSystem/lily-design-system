import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    ElementRef,
    AfterViewInit,
    inject,
    viewChild,
} from "@angular/core";
import { attachAutoResize, type AutoResize } from "./auto-resize";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * TextAreaInput — a multi-line text input area
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `text-area-input` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-text-area-input",
    providers: [provideFormValue(() => TextAreaInput, "value")],
    standalone: true,
    template: `<textarea
      #field
      [attr.id]="id() ?? null"
      class="text-area-input {{ className() }}"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
      [attr.rows]="rows()"
      [value]="value()"
      (input)="value.set($any($event.target).value)"
      [disabled]="disabled()"
      [required]="required()"
      [attr.data-auto-resize]="autoResize() ? '' : null"
    ></textarea>`,
    // The id belongs on the field: left on the host too it would be a duplicate.
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextAreaInput implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    /** Accessible label, applied to aria-label; optional when a <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). */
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
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Bindable input value. */
    readonly value = model<string>("");
    /** Visible rows; the browser default when unset. */
    readonly rows = input<number | null>(null);
    /** Whether the input is required for form submission. */
    readonly required = input<boolean>(false);
    /** Whether the input is disabled. */
    readonly disabled = input<boolean>(false);
    /** Grow and shrink with the text (tasks.md P87-T16). `rows` stays the smallest height. Sets `data-auto-resize`. Off by default. */
    readonly autoResize = input<boolean>(false);

    private readonly field = viewChild.required<ElementRef<HTMLTextAreaElement>>("field");
    private resizer: AutoResize | undefined;

    constructor() {
        restoreOnFormReset(this.value);
        afterRenderEffect((onCleanup) => {
            if (!this.autoResize()) return;
            const attached = attachAutoResize(this.field().nativeElement);
            this.resizer = attached;
            onCleanup(() => {
                attached.stop();
                this.resizer = undefined;
            });
        });
        afterRenderEffect(() => {
            this.value();
            this.resizer?.refit();
        });
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "TextAreaInput",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("textarea")?.labels?.length,
        );
    }
}
