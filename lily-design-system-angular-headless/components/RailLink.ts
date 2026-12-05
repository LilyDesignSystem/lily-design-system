import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    OnInit,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

/**
 * RailLink — one native link in a rail-nav, the same element expanded and compact.
 *
 * Project an element with the `icon` attribute for the icon; without it the initials are shown.
 */
@Component({
    selector: "lily-rail-link",
    standalone: true,
    template: `<a
            #link
            class="rail-link {{ className() }}"
            [attr.href]="href()"
            [attr.target]="target() || null"
            [attr.rel]="rel() || null"
            [attr.aria-current]="current() ? 'page' : null"
        >
            <span class="rail-link-icon" aria-hidden="true"
                ><ng-content select="[icon]">{{ initials() }}</ng-content></span
            >
            <span class="rail-link-label">{{ label() }}</span>
        </a>
        <div #tip class="tooltip rail-link-tooltip" popover="manual" aria-hidden="true">{{ label() }}</div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RailLink implements OnInit {
    readonly href = input<string>("");
    readonly label = input<string>("");
    readonly initials = input<string>("");
    readonly current = input<boolean>(false);
    readonly target = input<string>("");
    readonly rel = input<string>("");
    readonly className = input<string>("");

    private readonly link = viewChild<ElementRef<HTMLElement>>("link");
    private readonly tip = viewChild<ElementRef<HTMLElement>>("tip");
    private readonly wire = afterRenderEffect((onCleanup) => {
        const link = this.link()?.nativeElement;
        const tip = this.tip()?.nativeElement;
        if (!link || !tip) return;
        const wired = revealWhenCompact(link, tip);
        onCleanup(() => wired.destroy());
    });

    ngOnInit(): void {
        warnMissingName("RailLink", this.label());
    }
}
