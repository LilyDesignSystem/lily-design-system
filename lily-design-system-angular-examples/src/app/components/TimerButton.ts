import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    inject,
    input,
    OnInit,
    output,
    PLATFORM_ID,
    signal,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { warnMissingName } from "./dev-warning";

/**
 * TimerButton — a button with a timer that will automatically click after a given amount of time
 *
 * Headless Angular component: the action runs once, when the countdown ends or when the button is pressed first. The countdown
 * starts in the browser after the first render, and data-remaining-seconds carries it. Ships zero CSS.
 */
@Component({
    selector: "lily-timer-button",
    standalone: true,
    template: `<button
        class="timer-button {{ className() }}"
        type="button"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.aria-live]="live()" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'"
        [attr.data-remaining-seconds]="remaining()"
        [disabled]="disabled()"
        (click)="press()"
    ><ng-content /></button>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerButton implements OnInit {
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    readonly live = input<"assertive" | "polite" | "off">("polite");
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    readonly atomic = input<boolean | undefined>(undefined);

    /** Accessible name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Countdown in seconds. */
    readonly duration = input.required<number>();
    readonly disabled = input<boolean>(false);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** Once: when the countdown ends, or when the button is pressed first. */
    readonly fired = output<void>();

    protected readonly remaining = signal(0);
    private done = false;
    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
    private timer: ReturnType<typeof setInterval> | undefined;

    constructor() {
        afterNextRender(() => this.start());
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    private start(): void {
        const duration = this.duration();
        this.remaining.set(duration);
        // afterNextRender also runs while prerendering: a server must not count down.
        if (this.disabled() || !this.browser) return;
        const started = Date.now();
        this.timer = setInterval(() => {
            this.remaining.set(Math.max(0, duration - Math.floor((Date.now() - started) / 1000)));
            if (this.remaining() === 0) this.fire();
        }, 250);
    }

    private fire(): void {
        if (this.done) return;
        this.done = true;
        clearInterval(this.timer);
        this.fired.emit();
    }

    protected press(): void {
        if (!this.disabled()) this.fire();
    }

    ngOnInit(): void {
        warnMissingName("TimerButton", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
