import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    effect,
    input,
    model,
    viewChild,
} from "@angular/core";

import { startScrollspy } from "./contents-nav-spy";
export {
    activeSectionIndex,
    contentsLinkId,
    contentsLinks,
    contentsTarget,
    startScrollspy,
    type ScrollspyOptions,
} from "./contents-nav-spy";

/**
 * ContentsNav — a navigation landmark for a table of contents.
 *
 * With `spy` it also marks the link of the section currently in view
 * (`aria-current` and `data-active`): the links are the consumer's own
 * `<a href="#id">` elements projected into the nav. See the component's
 * `index.md` for the rules (activation line, bottom of page, click lock).
 */
@Component({
    selector: "lily-contents-nav",
    standalone: true,
    template: `<nav #navEl class="contents-nav {{ className() }}" [attr.aria-label]="label() || null"><ng-content /></nav>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentsNav {
    readonly label = input<string>("");
    readonly className = input<string>("");
    /** Scrollspy: mark the link of the section currently in view. */
    readonly spy = input<boolean>(false);
    /** Activation line, px below the top of `root`; set to a fixed header's height. */
    readonly offset = input<number>(0);
    /** A scrolling element other than the viewport. */
    readonly root = input<HTMLElement | null>(null);
    /** The aria-current token set on the active link. */
    readonly current = input<string>("true");
    /** The id of the section currently in view (spy only). Two-way bindable: `[(active)]`. */
    readonly active = model<string>("");

    private readonly navEl = viewChild<ElementRef<HTMLElement>>("navEl");

    constructor() {
        effect((onCleanup) => {
            const nav = this.navEl()?.nativeElement;
            if (!this.spy() || !nav) {
                this.active.set("");
                return;
            }
            const stop = startScrollspy(nav, {
                offset: this.offset(),
                root: this.root(),
                current: this.current(),
                onChange: (id) => this.active.set(id),
                onClear: () => this.active.set(""),
            });
            onCleanup(stop);
        });
    }
}
