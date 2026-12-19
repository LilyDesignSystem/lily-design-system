import { ChangeDetectionStrategy, Component, input, OnInit, output, signal } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * MedicalBanner — a prominent message bar across the top of a page, with medical information
 *
 * Headless Angular component: a polite live region. Dismissing removes it for good and emits `closed`. Ships zero CSS.
 */
@Component({
    selector: "lily-medical-banner",
    standalone: true,
    template: `@if (visible()) {
            <div
                class="medical-banner {{ className() }}"
                role="region"
                [attr.aria-live]="live()" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'"
                [attr.aria-label]="label() || ariaLabel() || null"
                [attr.aria-labelledby]="ariaLabelledby() || null"
                [attr.data-type]="type()"
                data-context="medical"
            >
                <ng-content />
                @if (dismissible()) {
                    <button type="button" [attr.aria-label]="closeLabel() || null" (click)="dismiss()"></button>
                }
            </div>
        }`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedicalBanner implements OnInit {
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    readonly live = input<"assertive" | "polite" | "off">("polite");
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    readonly atomic = input<boolean | undefined>(undefined);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly type = input<"info" | "success" | "warning" | "error">("info");
    readonly dismissible = input<boolean>(false);
    readonly closeLabel = input<string>("");
    readonly className = input<string>("");
    readonly closed = output<void>();

    protected readonly visible = signal(true);

    protected dismiss(): void {
        this.visible.set(false);
        this.closed.emit();
    }

    ngOnInit(): void {
        warnMissingName("MedicalBanner", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
