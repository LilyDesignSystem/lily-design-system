import {
    ChangeDetectionStrategy,
    Component,
    HostAttributeToken,
    inject,
    input,
} from "@angular/core";

/**
 * Button — a generic clickable button element
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `button` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-button",
    standalone: true,
    template: `<button
        class="button {{ className() }}"
        [attr.type]="type()"
        [disabled]="disabled()"
        [attr.aria-pressed]="pressed() ?? null"
        [attr.aria-label]="label() || null"
        [attr.aria-busy]="ariaBusy() ?? null"
        [attr.aria-disabled]="ariaDisabled() ?? null"
        [attr.data-density]="density() || hostDensity || null"
    >
        <ng-content />
    </button>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Button {
    /** Optional aria-label override. */
    readonly label = input<string>("");
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** The button type: "submit" submits its form. */
    readonly type = input<"button" | "submit" | "reset">("button");
    /** Disables the button. */
    readonly disabled = input<boolean>(false);
    /** Toggle state, for a button that stays pressed. Unset is not a toggle. */
    readonly pressed = input<boolean | undefined>(undefined);
    /** Whether an asynchronous button action is currently pending. */
    readonly ariaBusy = input<boolean | undefined>(undefined);
    /** Whether activation is guarded without removing the button from focus order. */
    readonly ariaDisabled = input<boolean | undefined>(undefined);
    /**
     * The theme density this button asks for (`data-density="more"`, tasks.md P96-T6), rendered on the inner `<button>`,
     * where the themes read it. Written `density="more"` (or `[density]` bound), or a static `data-density="more"`, on
     * `<lily-button>`.
     */
    readonly density = input<string>("");
    /** A static `data-density` written on `<lily-button>`, which would otherwise stay on the host element. */
    protected readonly hostDensity = inject(new HostAttributeToken("data-density"), {
        optional: true,
    });
}
