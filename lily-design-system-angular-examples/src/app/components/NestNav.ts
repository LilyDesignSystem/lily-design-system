import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    afterRenderEffect,
    inject,
    input,
    model,
    viewChild,
} from "@angular/core";

import { warnMissingName } from "./dev-warning";
import { nestController, type NestController } from "./nest-nav";

/**
 * NestNav — a navigation that shows one level of a hierarchy at a time, with a way back.
 *
 * The levels are `<ol lily-nest-list>` elements, each nested inside the `<li lily-nest-list-item>` whose
 * `<button lily-nest-button>` opens it. The behaviour is the shared controller in ./nest-nav.ts. Ships zero CSS.
 */
@Component({
    selector: "lily-nest-nav",
    standalone: true,
    template: `<nav #nav class="nest-nav {{ className() }}" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></nav>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestNav {
    readonly className = input<string>("");
    /** Accessible name of the navigation. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The values of the open rows, top level first. Two-way bindable. */
    readonly path = model<string[]>([]);

    private readonly nav = viewChild.required<ElementRef<HTMLElement>>("nav");
    private readonly host: HTMLElement = inject(ElementRef).nativeElement;
    private controller?: NestController;

    ngOnInit(): void {
        warnMissingName("NestNav", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }

    constructor() {
        inject(DestroyRef).onDestroy(() => this.controller?.destroy());
        afterRenderEffect(() => {
            const path = this.path();
            this.controller ??= nestController(this.nav().nativeElement, {
                onChange: (next) => this.path.set(next),
            });
            this.controller.update(path);
        });
    }
}
