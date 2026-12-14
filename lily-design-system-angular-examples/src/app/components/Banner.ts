import { ChangeDetectionStrategy, Component, input, output, signal } from "@angular/core";

/**
 * Banner — a prominent message bar across the top of a page
 *
 * Headless Angular component: a polite live region. Dismissing removes it for good and emits `closed`. Ships zero CSS.
 */
@Component({
    selector: "lily-banner",
    standalone: true,
    template: `@if (visible()) {
            <div
                class="banner {{ className() }}"
                role="region"
                [attr.aria-live]="live()" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'"
                [attr.aria-label]="label() || null"
                [attr.data-type]="type()"
            >
                <ng-content />
                @if (dismissible()) {
                    <button type="button" [attr.aria-label]="closeLabel() || null" (click)="dismiss()"></button>
                }
            </div>
        }`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Banner {
    readonly label = input<string>("");
    /** aria-live politeness: "polite" (default) waits for a pause, "assertive" interrupts, "off" is silent. */
    readonly live = input<"assertive" | "polite" | "off">("polite");
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    readonly atomic = input<boolean | undefined>(undefined);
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
}
