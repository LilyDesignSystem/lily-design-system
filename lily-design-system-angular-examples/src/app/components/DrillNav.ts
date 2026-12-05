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
import { drillController, type DrillController } from "./drill-nav";

/**
 * DrillNav — a navigation that shows one level of a hierarchy at a time, with a way back.
 *
 * The levels are `<ol lily-drill-list>` elements, each nested inside the `<li lily-drill-list-item>` whose
 * `<button lily-drill-button>` opens it. The behaviour is the shared controller in ./drill-nav.ts. Ships zero CSS.
 */
@Component({
    selector: "lily-drill-nav",
    standalone: true,
    template: `<nav #nav class="drill-nav {{ className() }}" [attr.aria-label]="label() || null"><ng-content /></nav>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrillNav {
    readonly className = input<string>("");
    /** Accessible name of the navigation. */
    readonly label = input<string>("");
    /** The values of the open rows, top level first. Two-way bindable. */
    readonly path = model<string[]>([]);

    private readonly nav = viewChild.required<ElementRef<HTMLElement>>("nav");
    private readonly host: HTMLElement = inject(ElementRef).nativeElement;
    private controller?: DrillController;

    ngOnInit(): void {
        warnMissingName(
            "DrillNav",
            this.label(),
            this.host.getAttribute("aria-label"),
            this.host.getAttribute("aria-labelledby"),
        );
    }

    constructor() {
        inject(DestroyRef).onDestroy(() => this.controller?.destroy());
        afterRenderEffect(() => {
            const path = this.path();
            this.controller ??= drillController(this.nav().nativeElement, {
                onChange: (next) => this.path.set(next),
            });
            this.controller.update(path);
        });
    }
}
