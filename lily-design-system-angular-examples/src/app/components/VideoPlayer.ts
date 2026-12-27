import {
    afterEveryRender,
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    inject,
    input,
    OnInit,
    viewChild,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * VideoPlayer — a video player with play-in-view behavior, custom controls, and IntersectionObserver support
 *
 * Headless Angular component: the contract's `<figure>` holding a native `<video>`. Project custom controls with the `controls`
 * attribute and a caption with the `caption` attribute (`<figcaption caption>`); they are given the classes
 * `video-player-controls` and `video-player-caption`. Autoplay means play while in view, and browsers block sound, so pair
 * it with `muted`. Ships zero CSS.
 */
@Component({
    selector: "lily-video-player",
    standalone: true,
    template: `<figure #figure class="video-player {{ className() }}" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
        <video
            #video
            class="video-player-element"
            [src]="src()"
            [attr.poster]="poster() || null"
            [muted]="muted()"
            [loop]="loop()"
            [controls]="controls()"
            playsinline
        ></video>
        <ng-content select="[controls]" />
        <ng-content select="[caption]" />
    </figure>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoPlayer implements OnInit {
    readonly src = input.required<string>();
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly poster = input<string>("");
    /** Play while at least half of the video is in view. */
    readonly autoplay = input<boolean>(false);
    readonly muted = input<boolean>(false);
    readonly loop = input<boolean>(false);
    readonly controls = input<boolean>(true);
    readonly className = input<string>("");

    private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>("video");
    private readonly figure = viewChild.required<ElementRef<HTMLElement>>("figure");

    constructor() {
        const destroyRef = inject(DestroyRef);
        // Projected content keeps the consumer's own element, so its class is added to it; it may arrive later.
        afterEveryRender(() => {
            for (const part of ["controls", "caption"]) {
                for (const el of this.figure().nativeElement.querySelectorAll(`:scope > [${part}]`))
                    el.classList.add(`video-player-${part}`);
            }
        });
        afterNextRender(() => {
            if (!this.autoplay() || typeof IntersectionObserver === "undefined") return;
            const video = this.video().nativeElement;
            const observer = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        if (entry.isIntersecting) void video.play().catch(() => {});
                        else video.pause();
                    }
                },
                { threshold: 0.5 },
            );
            observer.observe(video);
            destroyRef.onDestroy(() => observer.disconnect());
        });
    }

    ngOnInit(): void {
        warnMissingName("VideoPlayer", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
