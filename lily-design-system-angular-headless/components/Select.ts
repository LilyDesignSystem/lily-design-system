import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    ElementRef,
    AfterViewInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

/**
 * Select — a dropdown select element for choosing one option
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `select` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-select",
    providers: [provideFormValue(() => Select, "value")],
    standalone: true,
    template: `<select [attr.id]="id() ?? null" class="select {{ className() }}" [attr.aria-label]="label() || null" [attr.aria-labelledby]="ariaLabelledby() || null" [required]="required()" [disabled]="disabled()" [value]="value()" (change)="value.set($any($event.target).value)"><ng-content /></select>`,
    // The id belongs on the field: left on the host too it would be a duplicate.
    host: { "[attr.id]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Select implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    readonly className = input<string>("");
    /** Whether a choice is required. */
    readonly required = input<boolean>(false);
    /** Disables the select. */
    readonly disabled = input<boolean>(false);
    readonly value = model<string>("");
    constructor() {
        restoreOnFormReset(this.value);
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "Select",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
            host.querySelector("select")?.labels?.length,
        );
    }
}
