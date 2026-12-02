import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    Injector,
    OnInit,
    afterNextRender,
    inject,
    signal,
    viewChild,
} from "@angular/core";
import { BackLink } from "../components/BackLink";

// A booking that changes (tasks.md P53-T12, from the WelshPAS and NHS Wales App audit), ported from the SvelteKit reference as in
// the React app. One invented appointment seen by the patient and by a clinic clerk. The patient asks to move it and needs a Welsh
// interpreter. The first alternative is taken by someone else before they accept it, so that rebooking fails and the appointment
// does not change; the second succeeds. The original stays visible as "moved from", the clinic's time zone is said beside every
// time, and the interpreter's status is shown apart from the time, never folded into it. A patient view that cannot load offers
// a way to recover and never says the visit was cancelled. e2e/booking-change.spec.ts checks it.

const ZONE = "Europe/London";
const ZONE_WORDS = "UK time";
const format = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        timeZone: ZONE,
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(iso));

type Slot = { id: string; at: string; label: string; available: boolean };
const ORIGINAL = "2026-12-08T10:30:00Z";
// Alternative A is taken by another patient between being offered and being accepted (simulated).
const ALTERNATIVES: Slot[] = [
    {
        id: "a",
        at: "2026-12-10T09:00:00Z",
        label: format("2026-12-10T09:00:00Z"),
        available: false,
    },
    { id: "b", at: "2026-12-11T14:00:00Z", label: format("2026-12-11T14:00:00Z"), available: true },
];

@Component({
    selector: "lily-booking-change-page",
    standalone: true,
    imports: [BackLink],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>A booking that changes</h1>
            <p>One invented appointment, seen by the patient and by a clinic clerk.</p>

            <fieldset class="fieldset">
                <legend>Simulate</legend>
                <p>
                    <label for="booking-view">View as</label>
                    <select id="booking-view" class="select" (change)="switchView($any($event.target).value)">
                        <option value="patient" [selected]="view() === 'patient'">The patient</option>
                        <option value="clerk" [selected]="view() === 'clerk'">A clinic clerk</option>
                    </select>
                </p>
                <p>
                    <label>
                        <input type="checkbox" [checked]="patientViewFails()" (change)="patientViewFails.set($any($event.target).checked)" />
                        The patient's view fails to load
                    </label>
                </p>
            </fieldset>

            @if (view() === "patient" && !loaded()) {
                <section class="booking-change-unavailable" aria-labelledby="booking-unavailable-heading">
                    <h2 id="booking-unavailable-heading">We could not load your appointment</h2>
                    <p>This does not mean anything has changed. Try again, or call the clinic on 029 2000 0000 (invented).</p>
                    <button type="button" class="button" [disabled]="!ready()" (click)="loaded.set(!patientViewFails())">Try again</button>
                </section>
            } @else {
                <section class="booking-change-appointment" aria-labelledby="booking-heading">
                    <h2 id="booking-heading" tabindex="-1" #heading>
                        {{ view() === "patient" ? "Your appointment" : "Appointment for JONES, Mary (invented)" }}
                    </h2>
                    <dl>
                        <div>
                            <dt>When</dt>
                            <dd class="booking-change-when">
                                <time [attr.datetime]="current()">{{ fmt(current()) }}</time>, {{ zoneWords }} (the clinic's time zone)
                            </dd>
                        </div>
                        @if (movedFrom(); as from) {
                            <div>
                                <dt>Moved from</dt>
                                <dd class="booking-change-moved-from">
                                    <del><time [attr.datetime]="from">{{ fmt(from) }}</time></del>, {{ zoneWords }}
                                </dd>
                            </div>
                        }
                        <div><dt>Where</dt><dd>Riverside Clinic, Cardiff (invented)</dd></div>
                        <div>
                            <dt>Welsh interpreter</dt>
                            <dd class="booking-change-interpreter" [attr.data-status]="interpreter()">
                                {{ interpreter() === "confirmed" ? "Confirmed" : "Requested, not yet confirmed" }}
                            </dd>
                        </div>
                    </dl>

                    @if (view() === "clerk") {
                        <p>
                            <label for="interpreter-status">Interpreter service</label>
                            <select id="interpreter-status" class="select" (change)="interpreter.set($any($event.target).value)">
                                <option value="requested" [selected]="interpreter() === 'requested'">has not confirmed</option>
                                <option value="confirmed" [selected]="interpreter() === 'confirmed'">has confirmed</option>
                            </select>
                        </p>
                        <h3>History</h3>
                        <ol class="booking-change-history">
                            @for (entry of history(); track $index) {
                                <li>{{ entry }}</li>
                            }
                        </ol>
                    } @else if (!requested()) {
                        <button type="button" class="button" [disabled]="!ready()" (click)="requestMove()">Ask to move this appointment</button>
                    } @else {
                        <form novalidate (submit)="accept($event)">
                            <fieldset class="fieldset">
                                <legend>Choose a new time ({{ zoneWords }})</legend>
                                @for (slot of alternatives; track slot.id) {
                                    <label>
                                        <input
                                            type="radio"
                                            name="new-time"
                                            [value]="slot.id"
                                            [checked]="choice() === slot.id"
                                            (change)="choice.set(slot.id)"
                                        />
                                        <time [attr.datetime]="slot.at">{{ slot.label }}</time>
                                    </label>
                                }
                            </fieldset>
                            <button type="submit" class="button" [disabled]="!ready()">Accept this time</button>
                        </form>
                    }
                </section>
            }

            <p class="booking-change-outcome" role="status" [attr.data-error]="outcomeIsError() ? '' : null">{{ outcome() }}</p>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BookingChangePage implements OnInit {
    private readonly injector = inject(Injector);
    private readonly heading = viewChild<ElementRef<HTMLHeadingElement>>("heading");
    readonly zoneWords = ZONE_WORDS;
    readonly alternatives = ALTERNATIVES;
    readonly fmt = format;
    readonly ready = signal(false);
    readonly view = signal<"patient" | "clerk">("patient");
    readonly patientViewFails = signal(false);
    readonly loaded = signal(true);
    readonly current = signal(ORIGINAL);
    readonly movedFrom = signal<string | null>(null);
    readonly requested = signal(false);
    readonly choice = signal("");
    readonly interpreter = signal<"requested" | "confirmed">("requested");
    readonly outcome = signal("");
    readonly outcomeIsError = signal(false);
    readonly history = signal([`Booked for ${format(ORIGINAL)}`]);

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    requestMove() {
        this.requested.set(true);
        this.history.update((h) => [...h, "Patient asked to move it, with a Welsh interpreter"]);
    }

    accept(event: Event) {
        event.preventDefault();
        const slot = ALTERNATIVES.find((s) => s.id === this.choice());
        if (!slot) {
            this.outcomeIsError.set(true);
            this.outcome.set("Choose a new time");
            return;
        }
        if (!slot.available) {
            // The appointment does not change when the move fails.
            this.outcomeIsError.set(true);
            this.outcome.set(
                `${slot.label} was taken before you accepted it. Your appointment has not changed: it is still ${format(this.current())}, ${ZONE_WORDS}.`,
            );
            this.history.update((h) => [...h, `Move to ${slot.label} failed: taken first`]);
            this.choice.set("");
            return;
        }
        this.movedFrom.set(this.current());
        this.current.set(slot.at);
        this.requested.set(false);
        this.outcomeIsError.set(false);
        this.outcome.set(`Moved to ${slot.label}, ${ZONE_WORDS}`);
        this.history.update((h) => [...h, `Moved to ${slot.label}`]);
        // Focus goes to the appointment's heading, which now says the new time.
        afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
    }

    switchView(next: "patient" | "clerk") {
        this.view.set(next);
        this.loaded.set(!(next === "patient" && this.patientViewFails()));
    }
}
