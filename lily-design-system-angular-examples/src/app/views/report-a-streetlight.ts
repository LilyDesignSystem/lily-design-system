import {
    ChangeDetectionStrategy,
    Component,
    Injector,
    OnInit,
    afterNextRender,
    inject,
    signal,
} from "@angular/core";
import { BackLink } from "../components/BackLink";
import { AddressInput } from "../components/AddressInput";
import { ErrorSummary } from "../components/ErrorSummary";
import { SummaryList } from "../components/SummaryList";
import { SummaryListItem } from "../components/SummaryListItem";
import { TimelineList } from "../components/TimelineList";
import { TimelineListItem } from "../components/TimelineListItem";

// A resident report, its receipt and a right of reply (tasks.md P54-T4), ported from the SvelteKit reference as in the React app.
// An invented council's streetlight report: a postal address or a written landmark (no map needed), an error summary, check your
// answers with a preview of what the public sees and what the council receives, and a receipt naming the office, the reference,
// the next contact and an assisted route, shown only once the (simulated) service accepts the report. The case's timeline shows
// a transfer and the resident saying the repair did not work, which reopens it. A failed confirmation email leaves the case open,
// and the public view never shows the resident's name or contact details. e2e/report-a-streetlight.spec.ts checks it.

type Step = "report" | "check" | "case";
type Errors = { street?: string; problem?: string; email?: string };
type CaseEvent = { at: string; label: string; words: string };

const PROBLEMS: Record<string, string> = {
    out: "The light is out",
    "day-on": "The light is on during the day",
    damaged: "The column is damaged",
};
const stamp = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
    }).format(new Date(iso + "Z"));
const event = (at: string, words: string): CaseEvent => ({ at, label: stamp(at), words });

@Component({
    selector: "lily-report-a-streetlight-page",
    standalone: true,
    imports: [
        BackLink,
        AddressInput,
        ErrorSummary,
        SummaryList,
        SummaryListItem,
        TimelineList,
        TimelineListItem,
    ],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Report a streetlight</h1>
            <p>An invented council service. Use made-up details.</p>

            <fieldset class="fieldset">
                <legend>Simulate the service</legend>
                <label>
                    <input type="checkbox" [checked]="serviceAccepts()" (change)="serviceAccepts.set($any($event.target).checked)" />
                    The service accepts reports
                </label>
                <label>
                    <input type="checkbox" [checked]="emailWorks()" (change)="emailWorks.set($any($event.target).checked)" />
                    Confirmation emails are delivered
                </label>
            </fieldset>

            @switch (step()) {
                @case ("report") {
                    <h2 id="step-heading" tabindex="-1">Where is the light, and what is wrong?</h2>
                    @if (errorList().length > 0) {
                        <lily-error-summary title="There is a problem" id="report-error-summary">
                            <ul>
                                @for (e of errorList(); track e[0]) {
                                    <li><a [href]="'#' + e[0]">{{ e[1] }}</a></li>
                                }
                            </ul>
                        </lily-error-summary>
                    }
                    <form novalidate (submit)="check($event)">
                        <lily-address-input label="Address near the light">
                            <p>
                                <label for="street">Street address</label>
                                @if (errors().street) {
                                    <span class="error-message" id="street-error">{{ errors().street }}</span>
                                }
                                <input
                                    id="street"
                                    class="text-input"
                                    autocomplete="off"
                                    [value]="street()"
                                    (input)="street.set($any($event.target).value)"
                                    [attr.aria-invalid]="errors().street ? 'true' : null"
                                    [attr.aria-describedby]="errors().street ? 'street-error' : null"
                                />
                            </p>
                            <p>
                                <label for="town">Town</label>
                                <input id="town" class="text-input" autocomplete="off" [value]="town()" (input)="town.set($any($event.target).value)" />
                            </p>
                        </lily-address-input>
                        <p>
                            <label for="landmark">Or describe a landmark near it</label>
                            <span class="hint" id="landmark-hint">For example: the path behind the library, by the third bench</span>
                            <input
                                id="landmark"
                                class="text-input"
                                aria-describedby="landmark-hint"
                                [value]="landmark()"
                                (input)="landmark.set($any($event.target).value)"
                            />
                        </p>
                        <p>
                            <label for="problem">What is wrong</label>
                            @if (errors().problem) {
                                <span class="error-message" id="problem-error">{{ errors().problem }}</span>
                            }
                            <select
                                id="problem"
                                class="select"
                                (change)="problem.set($any($event.target).value)"
                                [attr.aria-invalid]="errors().problem ? 'true' : null"
                                [attr.aria-describedby]="errors().problem ? 'problem-error' : null"
                            >
                                <option value="" [selected]="problem() === ''">Choose</option>
                                @for (p of problemList; track p[0]) {
                                    <option [value]="p[0]" [selected]="problem() === p[0]">{{ p[1] }}</option>
                                }
                            </select>
                        </p>
                        <p>
                            <label for="name">Your name (only the council sees it)</label>
                            <input id="name" class="text-input" autocomplete="name" [value]="name()" (input)="name.set($any($event.target).value)" />
                        </p>
                        <p>
                            <label for="email">Email for your receipt (only the council sees it)</label>
                            @if (errors().email) {
                                <span class="error-message" id="email-error">{{ errors().email }}</span>
                            }
                            <input
                                id="email"
                                type="email"
                                class="text-input"
                                autocomplete="email"
                                [value]="email()"
                                (input)="email.set($any($event.target).value)"
                                [attr.aria-invalid]="errors().email ? 'true' : null"
                                [attr.aria-describedby]="errors().email ? 'email-error' : null"
                            />
                        </p>
                        <button type="submit" class="button" [disabled]="!ready()">Continue</button>
                    </form>
                }
                @case ("check") {
                    <h2 id="step-heading" tabindex="-1">Check your report</h2>
                    <h3>What the public sees</h3>
                    <lily-summary-list label="What the public sees" className="report-public-preview">
                        <div lily-summary-list-item term="Location">{{ location() }}</div>
                        <div lily-summary-list-item term="Problem">{{ problemWords() }}</div>
                    </lily-summary-list>
                    <h3>What the council receives</h3>
                    <lily-summary-list label="What the council receives" className="report-council-preview">
                        <div lily-summary-list-item term="Location">{{ location() }}</div>
                        <div lily-summary-list-item term="Problem">{{ problemWords() }}</div>
                        <div lily-summary-list-item term="Name">{{ name().trim() || "Not given" }}</div>
                        <div lily-summary-list-item term="Email">{{ email().trim() || "Not given: no receipt by email" }}</div>
                    </lily-summary-list>
                    @if (submitError()) {
                        <p id="submit-error" class="error-message" tabindex="-1" role="alert">{{ submitError() }}</p>
                    }
                    <p>
                        <button type="button" class="button" (click)="change()">Change your report</button>
                        <button type="button" class="button" [disabled]="!ready()" (click)="submit()">Send the report</button>
                    </p>
                }
                @case ("case") {
                    <h2 id="step-heading" tabindex="-1">Report received</h2>
                    <dl class="report-receipt">
                        <div><dt>Reference</dt><dd>{{ reference() }}</dd></div>
                        <div><dt>Handled by</dt><dd>Highways office, Example Council (invented)</dd></div>
                        <div><dt>Next contact</dt><dd>We will tell you within 5 working days what will happen next.</dd></div>
                        <div>
                            <dt>Help</dt>
                            <dd>Call 0300 000 0000, or ask at any library desk (invented), quoting your reference.</dd>
                        </div>
                        <div><dt>Email</dt><dd class="report-email">{{ emailWords() }}</dd></div>
                        <div><dt>Status</dt><dd class="report-status">{{ caseOpen() ? "Open" : "Marked repaired" }}</dd></div>
                    </dl>

                    <p>
                        <label for="audience">Show the case as seen by</label>
                        <select id="audience" class="select" (change)="audience.set($any($event.target).value)">
                            <option value="public" [selected]="audience() === 'public'">the public</option>
                            <option value="council" [selected]="audience() === 'council'">the council</option>
                        </select>
                    </p>
                    <section class="report-case" aria-labelledby="case-heading" [attr.data-audience]="audience()">
                        <h3 id="case-heading">Case {{ reference() }}</h3>
                        <p>Location: {{ location() }}. Problem: {{ problemWords() }}.</p>
                        @if (audience() === "council") {
                            <p class="report-private">
                                Reported by {{ name().trim() || "a resident who gave no name" }}{{ email().trim() ? ", " + email().trim() : "" }}
                            </p>
                        }
                        <lily-timeline-list [label]="'History of case ' + reference()">
                            @for (e of timeline(); track e.at) {
                                <li lily-timeline-list-item [datetime]="e.at" [heading]="e.label">{{ e.words }}</li>
                            }
                        </lily-timeline-list>
                    </section>

                    <fieldset class="fieldset">
                        <legend>What happens next (simulated)</legend>
                        <button type="button" class="button" (click)="transfer()">The council transfers it</button>
                        <button type="button" class="button" (click)="repaired()">The contractor marks it repaired</button>
                        @if (!caseOpen()) {
                            <button type="button" class="button" (click)="notFixed()">The light is still not working</button>
                        }
                    </fieldset>
                }
            }
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ReportAStreetlightPage implements OnInit {
    private readonly injector = inject(Injector);
    readonly problemList = Object.entries(PROBLEMS);
    readonly ready = signal(false);
    readonly step = signal<Step>("report");
    readonly street = signal("");
    readonly town = signal("");
    readonly landmark = signal("");
    readonly problem = signal("");
    readonly name = signal("");
    readonly email = signal("");
    readonly errors = signal<Errors>({});
    readonly errorList = () => Object.entries(this.errors());
    // Simulation of the service.
    readonly serviceAccepts = signal(true);
    readonly emailWorks = signal(true);
    readonly submitError = signal("");
    readonly reference = signal("");
    readonly emailSent = signal<boolean | null>(null);
    readonly caseOpen = signal(true);
    readonly audience = signal<"public" | "council">("public");
    readonly timeline = signal<CaseEvent[]>([]);

    readonly location = () =>
        [this.street().trim(), this.town().trim()].filter(Boolean).join(", ") ||
        `Near: ${this.landmark().trim()}`;
    readonly problemWords = () => PROBLEMS[this.problem()];
    readonly emailWords = () => {
        const sent = this.emailSent();
        return sent === null
            ? "No email given, so no email was sent. Keep your reference."
            : sent
              ? `A copy was sent to ${this.email().trim()}.`
              : "We could not send the email. Your report is still open; keep your reference.";
    };

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    // Focus the element once the next render has put it on the page.
    private focus(selector: string) {
        afterNextRender(() => document.querySelector<HTMLElement>(selector)?.focus(), {
            injector: this.injector,
        });
    }

    check(event: Event) {
        event.preventDefault();
        const e: Errors = {};
        if (!this.street().trim() && !this.landmark().trim())
            e.street = "Enter a street address, or describe a landmark near the light";
        if (!this.problem()) e.problem = "Choose what is wrong with the light";
        if (this.email().trim() && !this.email().includes("@"))
            e.email = "Enter an email address in the correct format, like name@example.com";
        this.errors.set(e);
        // The summary's role="alert" and tabindex are on its inner div, not on the Angular host.
        if (Object.keys(e).length) return this.focus("#report-error-summary .error-summary");
        this.step.set("check");
        this.focus("#step-heading");
    }

    change() {
        this.step.set("report");
        this.focus("#step-heading");
    }

    submit() {
        this.submitError.set("");
        if (!this.serviceAccepts()) {
            // Nothing was received, so there is no reference and no receipt.
            this.submitError.set(
                "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).",
            );
            return this.focus("#submit-error");
        }
        this.reference.set("SL-20481");
        this.emailSent.set(this.email().trim() ? this.emailWorks() : null);
        this.timeline.set([event("2026-12-01T09:12", "Reported by a resident")]);
        this.caseOpen.set(true);
        this.step.set("case");
        this.focus("#step-heading");
    }

    transfer() {
        this.timeline.update((t) => [
            ...t,
            event(
                "2026-12-02T08:30",
                "Transferred from the Highways office to the street lighting contractor (invented)",
            ),
        ]);
    }

    repaired() {
        this.timeline.update((t) => [
            ...t,
            event("2026-12-04T15:00", "Contractor marked it repaired"),
        ]);
        this.caseOpen.set(false);
    }

    notFixed() {
        this.timeline.update((t) => [
            ...t,
            event(
                "2026-12-05T19:40",
                "Resident replied: the light is still not working. Reopened.",
            ),
        ]);
        this.caseOpen.set(true);
    }
}
