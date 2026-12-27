import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    OnInit,
    output,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { ScrollerBase } from "./ScrollerBase";

/**
 * ScrollerVideo — a video-driven scrollytelling component with frame-by-frame scrubbing
 *
 * Headless Angular component: a muted background video whose time follows a `ScrollerBase`. The steps are projected. Ships zero
 * CSS.
 */
@Component({
    selector: "lily-scroller-video",
    standalone: true,
    imports: [ScrollerBase],
    template: `<div class="scroller-video {{ className() }}" [attr.role]="label() ? 'group' : null" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
        <div
            class="scroller-video-background"
            role="img"
            [attr.aria-roledescription]="roleDescription()"
            [attr.aria-label]="alt()"
        >
            <video #video class="scroller-video-element" [src]="src()" [muted]="true" playsinline [attr.preload]="preload()"></video>
        </div>
        <lily-scroller-base
            className="scroller-video-foreground"
            [offset]="offset()"
            (indexChange)="indexChange.emit($event)"
            (progressChange)="onProgress($event)"
        >
            <ng-content />
        </lily-scroller-base>
    </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollerVideo implements OnInit {
    readonly src = input.required<string>();
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly alt = input.required<string>();
    readonly preload = input<"none" | "metadata" | "auto">("auto");
    readonly roleDescription = input<string>();
    readonly offset = input<number>(0.5);
    readonly className = input<string>("");
    readonly indexChange = output<number>();
    readonly progressChange = output<number>();

    private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>("video");

    protected onProgress(progress: number): void {
        const video = this.video().nativeElement;
        if (Number.isFinite(video.duration) && video.duration > 0)
            video.currentTime = video.duration * progress;
        this.progressChange.emit(progress);
    }

    ngOnInit(): void {
        warnMissingName("ScrollerVideo", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
