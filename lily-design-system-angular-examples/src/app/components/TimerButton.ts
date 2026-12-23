import {
    afterRenderEffect,
    ElementRef,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    OnChanges,
    SimpleChanges,
    inject,
    input,
    OnInit,
    output,
    PLATFORM_ID,
    signal,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { startButtonTimer } from "./timer-fieldset";
import { buttonCountdown, countdownSeconds } from "./button-countdown";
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
    template: `<button #timer
        class="timer-button {{ className() }}"
        type="button"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.aria-live]="live()" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'"
        [attr.data-remaining-seconds]="remaining()"
        [disabled]="disabled()"
        (click)="press($event)"
    ><ng-content /></button>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerButton implements OnInit, OnChanges {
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

    private readonly timer = viewChild.required<ElementRef<HTMLButtonElement>>("timer");
    protected readonly remaining = signal(0);
    private readonly countdown = buttonCountdown(
        (seconds) => this.remaining.set(seconds),
        () => this.fired.emit(),
    );

    constructor() {
        if (isPlatformBrowser(inject(PLATFORM_ID))) {
            afterRenderEffect((onCleanup) => {
                onCleanup(
                    startButtonTimer(
                        this.timer().nativeElement,
                        this.duration(),
                        this.disabled(),
                        this.countdown.start,
                    ),
                );
            });
        }
    }

    protected press(event: MouseEvent): void {
        if (
            !event.defaultPrevented &&
            !this.disabled() &&
            !this.timer().nativeElement.matches(":disabled")
        )
            this.countdown.fire();
    }

    ngOnChanges(changes: SimpleChanges): void {
        // Seed the server and first browser render when the required input
        // arrives. Dynamic hosts may create the component before binding it.
        if (changes["duration"]?.firstChange) this.remaining.set(countdownSeconds(this.duration()));
    }

    ngOnInit(): void {
        warnMissingName("TimerButton", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
