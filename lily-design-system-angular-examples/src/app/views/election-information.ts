import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";

// Public participation and election information (tasks.md P54-T6), ported from the SvelteKit reference as in the React app. An
// invented authority and election. Find where to vote by typing a locality, or by location when the browser allows it: a denied
// or failed location says so and the typed search still works. Polling places are a text list with hours, languages and
// access, not a map. The practice ballot says it is practice on every step, its confirmation included. Results carry the
// authority's publication state; a partial count names no winner. Two proposals are followed from submission to decision and
// delivery, a decline with its reason. e2e/election-information.spec.ts checks it.

type Site = {
    locality: string;
    name: string;
    hours: string;
    languages: string;
    access: string;
    lat: number;
    lon: number;
};
const SITES: Site[] = [
    {
        locality: "Riverside",
        name: "Riverside Library (invented)",
        hours: "07:00 to 22:00",
        languages: "English, Welsh, Polish",
        access: "Step-free; a large-print ballot and a tactile voting device",
        lat: 51.48,
        lon: -3.18,
    },
    {
        locality: "Hillfoot",
        name: "Hillfoot Community Hall (invented)",
        hours: "07:00 to 22:00",
        languages: "English, Welsh",
        access: "Ramp at the side door; seating while you wait",
        lat: 51.52,
        lon: -3.22,
    },
];
type Count = {
    declared: boolean;
    areasReported: number;
    areasTotal: number;
    tallies: { candidate: string; votes: number }[];
};

// The dates are calendar days, so they are formatted in UTC: the same at build time and in every browser.
const longDate = (when: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(when));
const PROPOSALS = [
    {
        title: "Benches along the river path (invented)",
        steps: [
            ["2026-05-02", "Submitted by a resident"],
            ["2026-06-14", "Decision: approved by the parks committee"],
            ["2026-10-30", "Delivered: six benches installed"],
        ],
    },
    {
        title: "Close Mill Lane to cars on Sundays (invented)",
        steps: [
            ["2026-05-09", "Submitted by a resident"],
            [
                "2026-07-01",
                "Decision: declined. The lane is the only route to the care home; the committee will look at a crossing instead.",
            ],
        ],
    },
].map((p) => ({
    title: p.title,
    id: p.title.replace(/\W+/g, "-"),
    steps: p.steps.map(([when, what]) => ({ when, label: longDate(when), what })),
}));

@Component({
    selector: "lily-election-information-page",
    standalone: true,
    imports: [BackLink],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Election information</h1>
            <p>An invented authority and election. Nothing here is real.</p>

            <h2>Where to vote</h2>
            <form role="search" aria-label="Find where to vote" (submit)="search($event)">
                <label for="locality">Town or area</label>
                <input
                    id="locality"
                    class="text-input"
                    autocomplete="address-level2"
                    [value]="query()"
                    (input)="query.set($any($event.target).value)"
                />
                <button type="submit" class="button" [disabled]="!ready()">Find</button>
            </form>
            <p><button type="button" class="button" [disabled]="!ready()" (click)="useLocation()">Use my location</button></p>
            <p class="election-location-message" role="status">{{ locationMessage() }}</p>
            @if (found(); as list) {
                @if (list.length === 0) {
                    <p class="election-no-sites">
                        No polling place found for "{{ query() }}". Check the spelling, or call 0300 000 0001 (invented).
                    </p>
                } @else {
                    <ul class="election-sites">
                        @for (s of list; track s.name) {
                            <li>
                                <strong>{{ s.name }}</strong>, {{ s.locality }}. Open {{ s.hours }}. Help in {{ s.languages }}.
                                {{ s.access }}.
                            </li>
                        }
                    </ul>
                }
            }

            <h2>Practice ballot</h2>
            <section class="election-practice" aria-labelledby="practice-heading" data-practice="">
                <h3 id="practice-heading">Practice ballot: not a real vote</h3>
                @if (!practiceDone()) {
                    <form novalidate (submit)="castPractice($event)">
                        <fieldset class="fieldset">
                            <legend>Practice only: choose one</legend>
                            @for (value of practiceOptions; track value) {
                                <label>
                                    <input
                                        type="radio"
                                        name="practice"
                                        [value]="value"
                                        [checked]="practiceChoice() === value"
                                        (change)="practiceChoice.set(value)"
                                    />
                                    {{ value }} (practice)
                                </label>
                            }
                        </fieldset>
                        <button type="submit" class="button" [disabled]="!ready()">Cast practice vote</button>
                    </form>
                } @else {
                    <p class="election-practice-done">
                        Practice finished: you chose {{ practiceChoice() }}. This was practice. Nothing was recorded or sent, and
                        you have not voted.
                    </p>
                }
            </section>

            <h2>Results</h2>
            <section class="election-results" aria-labelledby="results-heading" [attr.data-declared]="count().declared ? '' : null">
                <h3 id="results-heading">Riverside ward (invented)</h3>
                <p class="election-publication">{{ publication() }}</p>
                <table>
                    <caption>Votes counted so far</caption>
                    <thead>
                        <tr><th scope="col">Candidate</th><th scope="col">Votes</th></tr>
                    </thead>
                    <tbody>
                        @for (t of count().tallies; track t.candidate) {
                            <tr>
                                <th scope="row">
                                    {{ t.candidate }}@if (count().declared && t === leader()) {<span class="election-winner">, elected</span>}
                                </th>
                                <td>{{ votes(t.votes) }}</td>
                            </tr>
                        }
                    </tbody>
                </table>
                @if (!count().declared) {
                    <button type="button" class="button" [disabled]="!ready()" (click)="declare()">Simulate the declaration</button>
                }
            </section>

            <h2>Proposals from residents</h2>
            @for (p of proposals; track p.id) {
                <section class="election-proposal" [attr.aria-labelledby]="p.id">
                    <h3 [id]="p.id">{{ p.title }}</h3>
                    <ol>
                        @for (step of p.steps; track step.when) {
                            <li><time [attr.datetime]="step.when">{{ step.label }}</time>: {{ step.what }}</li>
                        }
                    </ol>
                </section>
            }
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ElectionInformationPage implements OnInit {
    readonly proposals = PROPOSALS;
    readonly practiceOptions = ["Apple", "Pear"];
    readonly ready = signal(false);
    readonly query = signal("");
    readonly found = signal<Site[] | null>(null);
    readonly locationMessage = signal("");
    // Practice ballot: nothing is recorded or sent.
    readonly practiceChoice = signal("");
    readonly practiceDone = signal(false);
    readonly count = signal<Count>({
        declared: false,
        areasReported: 12,
        areasTotal: 30,
        tallies: [
            { candidate: "A Candidate (invented)", votes: 4210 },
            { candidate: "B Candidate (invented)", votes: 3980 },
        ],
    });
    readonly leader = computed(
        () => [...this.count().tallies].sort((a, b) => b.votes - a.votes)[0],
    );
    readonly publication = computed(() => {
        const c = this.count();
        return c.declared
            ? "Declared by the returning officer (invented). This is the official result."
            : `Provisional: ${c.areasReported} of ${c.areasTotal} counting areas reported. Not a result; no winner yet.`;
    });
    readonly votes = (v: number) => v.toLocaleString("en-GB");

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    search(event: Event) {
        event.preventDefault();
        const q = this.query().trim().toLowerCase();
        this.found.set(SITES.filter((s) => s.locality.toLowerCase().startsWith(q) && q.length > 0));
    }

    useLocation() {
        this.locationMessage.set("Finding your location… You can also type your town or area.");
        if (!("geolocation" in navigator)) {
            this.locationMessage.set(
                "This browser cannot share your location. Type your town or area instead.",
            );
            return;
        }
        // A browser may never answer if the person ignores its prompt, so the page stops waiting after six seconds.
        let answered = false;
        const notShared = "Your location was not shared. Type your town or area instead.";
        const giveUp = setTimeout(() => {
            if (!answered) this.locationMessage.set(notShared);
        }, 6000);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                answered = true;
                clearTimeout(giveUp);
                const near = [...SITES].sort(
                    (a, b) =>
                        Math.hypot(a.lat - pos.coords.latitude, a.lon - pos.coords.longitude) -
                        Math.hypot(b.lat - pos.coords.latitude, b.lon - pos.coords.longitude),
                );
                this.found.set(near.slice(0, 1));
                this.locationMessage.set("Showing the polling place nearest your location.");
            },
            () => {
                answered = true;
                clearTimeout(giveUp);
                this.locationMessage.set(notShared);
            },
            { timeout: 5000 },
        );
    }

    castPractice(event: Event) {
        event.preventDefault();
        if (this.practiceChoice()) this.practiceDone.set(true);
    }

    declare() {
        this.count.update((c) => ({
            ...c,
            declared: true,
            areasReported: c.areasTotal,
            tallies: [
                { candidate: "A Candidate (invented)", votes: 10120 },
                { candidate: "B Candidate (invented)", votes: 10890 },
            ],
        }));
    }
}
