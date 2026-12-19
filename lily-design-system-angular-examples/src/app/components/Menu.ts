import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    input,
    ElementRef,
    OnInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { attachMenu } from "./menu-keys";

/**
 * Menu — a list of actions or options triggered by a button
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `menu` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-menu",
    standalone: true,
    template: `<div
    class="menu {{ className() }}"
    role="menu"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
  ><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Menu implements OnInit, AfterViewInit {
    private readonly lilyHost = inject(ElementRef);
    private readonly destroyRef = inject(DestroyRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    /** The keys, one tab stop and submenus: menu-keys.ts, the module the catalogs share. */
    ngAfterViewInit(): void {
        const root = this.lilyHost.nativeElement.querySelector("[role='menu']");
        this.destroyRef.onDestroy(attachMenu(root, "vertical"));
    }

    ngOnInit(): void {
        warnMissingName("Menu", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
