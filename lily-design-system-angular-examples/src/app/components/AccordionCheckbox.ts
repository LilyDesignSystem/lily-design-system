import {
    ChangeDetectionStrategy,
    Component,
    computed,
    afterNextRender,
    afterRenderEffect,
    ElementRef,
    input,
    model,
    OnInit,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

let nextId = 0;

/**
 * AccordionCheckbox — a checkbox option that reveals an accordion panel when checked
 *
 * Headless Angular component: a real checkbox with `aria-controls` and `aria-expanded`, its label, and a labelled region
 * hidden while unchecked. `[(checked)]` is two-way, and a form reset restores it. `id` is the base of the checkbox and
 * panel ids, generated when not given. Unlike `lily-details`, this is a form control, not a `<summary>` toggle.
 * Ships zero CSS; the consumer styles via the class hooks.
 *
 * Keyboard: Tab reaches the checkbox; Space toggles it (native).
 */
@Component({
    selector: "lily-accordion-checkbox",
    providers: [provideFormValue(() => AccordionCheckbox, "checked")],
    standalone: true,
    template: `<div class="accordion-checkbox {{ className() }}">
        <input
            #field
            type="checkbox"
            class="accordion-checkbox-input"
            [attr.id]="checkboxId()"
            [attr.aria-label]="ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"
            [attr.aria-controls]="panelId()"
            [attr.aria-expanded]="checked()"
            [checked]="checked()"
            (change)="checked.set($any($event.target).checked)"
        />
        <label class="accordion-checkbox-label" [attr.for]="checkboxId()">{{ label() }}</label>
        <div
            #panel
            class="accordion-checkbox-panel"
            [attr.id]="panelId()"
            role="region"
            [attr.aria-labelledby]="checkboxId()"
            [attr.hidden]="checked() ? null : ''"
        >
            <ng-content />
        </div>
    </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionCheckbox implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly checked = model<boolean>(false);
    /** Base id for the checkbox and the panel. */
    readonly id = input<string | undefined>(undefined);
    readonly className = input<string>("");

    private readonly generatedId = `accordion-checkbox-${++nextId}`;
    private readonly baseId = computed(() => this.id() ?? this.generatedId);
    protected readonly checkboxId = computed(() => `${this.baseId()}-checkbox`);
    protected readonly panelId = computed(() => `${this.baseId()}-panel`);

    private readonly field = viewChild<ElementRef<HTMLInputElement>>("field");
    private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");

    constructor() {
        restoreOnFormReset(this.checked);
        // Native reset runs before the deferred model update. A click in that
        // interval must toggle from the original value, even when initially open.
        afterNextRender(() => {
            this.field()!.nativeElement.defaultChecked = this.checked();
        });
        afterRenderEffect(() => {
            const body = this.panel()?.nativeElement;
            if (
                !this.checked() &&
                body?.contains((body.getRootNode() as Document | ShadowRoot).activeElement)
            )
                this.field()?.nativeElement.focus();
        });
    }

    ngOnInit(): void {
        warnMissingName("AccordionCheckbox", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
