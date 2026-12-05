import {
    ChangeDetectionStrategy,
    Component,
    HostListener,
    OnDestroy,
    OnInit,
    computed,
    signal,
} from "@angular/core";
import { TimeoutDialog } from "../components/TimeoutDialog";

// Session timeout (tasks.md P58-T2, spec/lessons/dhcw-design-system), ported from the SvelteKit reference's /dialog-flow as in the
// React app. TimeoutDialog only shows a modal while `open`; the clock, the words and the renewal are this component's. The clock
// is Date.now() read once a second, so a test can control it. The session is shown as extended only when the (simulated) service
// says so: a refusal keeps the warning with a reason, and once the session has ended a late answer changes nothing. The visible
// countdown changes every second; the polite live region speaks only at 60, 30 and 10 seconds left, and once for each outcome.
// All of it is synthetic. e2e/timeout-dialog.spec.ts checks it.

const locale = "en-GB";
const SESSION_MS = 120_000;
const WARN_SECONDS = 60;
const ANNOUNCE_AT = [60, 30, 10];
const RESPONSES = {
    accept: { ok: true, delayMs: 2_000 },
    refuse: { ok: false, delayMs: 2_000 },
    late: { ok: true, delayMs: 90_000 },
} as const;
type Response = keyof typeof RESPONSES;
// The words, per locale: an app adds its own languages here, or loads them; the component holds none.
const MESSAGES = {
    "en-GB": {
        title: "You will be signed out soon",
        warning: "You will be signed out in",
        stay: "Stay signed in",
        signOut: "Sign out",
        renewing: "Asking to extend your session…",
        refused:
            "Your session could not be extended. Copy your notes somewhere safe before the time runs out.",
        endedTitle: "You have been signed out",
        ended: (at: string) => `Your session ended at ${at}. Nothing was sent.`,
        startAgain: "Start a new session",
        extended: (until: string) => `Your session was extended until ${until}`,
        timeLeft: (seconds: number) => {
            const plural = new Intl.PluralRules(locale);
            if (seconds >= 60) {
                const m = Math.round(seconds / 60);
                return `You will be signed out in ${m} ${plural.select(m) === "one" ? "minute" : "minutes"}`;
            }
            return `You will be signed out in ${seconds} ${plural.select(seconds) === "one" ? "second" : "seconds"}`;
        },
    },
} as const;
const t = MESSAGES[locale];
const clockTime = (ms: number) =>
    new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(ms);

@Component({
    selector: "lily-session-timeout-example",
    standalone: true,
    imports: [TimeoutDialog],
    template: `
        <h2 id="session-timeout-heading">Session timeout</h2>
        <section class="session-timeout-example" aria-labelledby="session-timeout-heading" [attr.data-session-ready]="ready() ? '' : null">
            <p>
                An invented session of two minutes. The warning opens with one minute left. Choose what the simulated service
                answers when you ask to stay signed in.
            </p>
            <p>
                <label for="session-response">The service will</label>
                <select id="session-response" class="select" (change)="response = $any($event.target).value">
                    <option value="accept">accept after 2 seconds</option>
                    <option value="refuse">refuse after 2 seconds</option>
                    <option value="late">accept after 90 seconds, too late</option>
                </select>
            </p>
            <p>
                <label for="session-notes">Notes</label>
                <textarea id="session-notes" class="textarea" rows="3" [value]="notes()" (input)="notes.set($any($event.target).value)"></textarea>
            </p>
            <p class="session-timeout-status" role="status">{{ pageStatus() }}</p>
        </section>

        <lily-timeout-dialog [open]="warningOpen()" [label]="ended() === null ? t.title : t.endedTitle">
            @if (ended() === null) {
                <h2 id="session-timeout-title">{{ t.title }}</h2>
                <p id="session-timeout-message">
                    {{ t.warning }} <span class="session-timeout-countdown">{{ countdown() }}</span>.
                    @if (refused()) {
                        <strong class="session-timeout-refused">{{ t.refused }}</strong>
                    }
                </p>
                <button type="button" class="button" [disabled]="renewing()" (click)="staySignedIn()">
                    {{ renewing() ? t.renewing : t.stay }}
                </button>
                <button type="button" class="button" (click)="signOut()">{{ t.signOut }}</button>
            } @else {
                <h2 id="session-timeout-title">{{ t.endedTitle }}</h2>
                <p id="session-timeout-message">{{ endedWords() }}</p>
                <button type="button" class="button" (click)="startSession()">{{ t.startAgain }}</button>
            }
            <p class="session-timeout-announcement" role="status">{{ announcement() }}</p>
        </lily-timeout-dialog>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionTimeoutExample implements OnInit, OnDestroy {
    readonly t = t;
    response: Response = "accept";
    readonly notes = signal("");
    readonly now = signal(0);
    readonly sessionEnds = signal(0);
    readonly ready = signal(false);
    readonly renewing = signal(false);
    readonly refused = signal(false);
    readonly ended = signal<number | null>(null);
    readonly announcement = signal("");
    readonly pageStatus = signal("");
    private announced = new Set<number>();
    private request = 0;
    private timer: ReturnType<typeof setInterval> | undefined;

    readonly remaining = computed(() =>
        Math.max(0, Math.ceil((this.sessionEnds() - this.now()) / 1000)),
    );
    readonly countdown = computed(
        () =>
            `${Math.floor(this.remaining() / 60)}:${String(this.remaining() % 60).padStart(2, "0")}`,
    );
    readonly warningOpen = computed(
        () => this.ready() && (this.ended() !== null || this.remaining() <= WARN_SECONDS),
    );
    readonly endedWords = computed(() => {
        const at = this.ended();
        return at === null ? "" : t.ended(clockTime(at));
    });

    ngOnInit() {
        if (typeof window === "undefined") return;
        this.startSession();
        this.ready.set(true);
        this.timer = setInterval(() => this.tick(), 1000);
    }

    ngOnDestroy() {
        clearInterval(this.timer);
    }

    // The warning ends only by the person's choice or the clock, as in the other apps, whose pages cancel the dialog's native
    // Escape. TimeoutDialog here has no cancel event to bind, so the page stops Escape while the warning is open.
    @HostListener("document:keydown.escape", ["$event"])
    onEscape(event: Event) {
        if (this.warningOpen()) event.preventDefault();
    }

    startSession() {
        const now = Date.now();
        this.now.set(now);
        this.sessionEnds.set(now + SESSION_MS);
        this.renewing.set(false);
        this.refused.set(false);
        this.ended.set(null);
        this.announcement.set("");
        this.announced = new Set();
        this.request++;
    }

    private tick() {
        this.now.set(Date.now());
        if (this.ended() !== null) return;
        const remaining = this.remaining();
        if (remaining === 0) {
            // An answer still on its way belongs to a session that has ended.
            this.ended.set(this.sessionEnds());
            this.renewing.set(false);
            this.request++;
            this.announcement.set(t.endedTitle);
            return;
        }
        const due = ANNOUNCE_AT.find((x) => remaining <= x && !this.announced.has(x));
        if (due !== undefined && remaining <= WARN_SECONDS) {
            for (const x of ANNOUNCE_AT) if (x >= due) this.announced.add(x);
            this.announcement.set(t.timeLeft(due));
        }
    }

    staySignedIn() {
        const asked = ++this.request;
        this.renewing.set(true);
        this.refused.set(false);
        this.announcement.set(t.renewing);
        const { ok, delayMs } = RESPONSES[this.response];
        setTimeout(() => {
            if (asked !== this.request || this.ended() !== null) return; // too late: the session ended first
            // The deadline decides, not the tick: a late or throttled tab can run this answer before the tick that says so.
            if (Date.now() >= this.sessionEnds()) return this.tick();
            this.renewing.set(false);
            if (!ok) {
                this.refused.set(true);
                this.announcement.set(t.refused);
                return;
            }
            const now = Date.now();
            this.now.set(now);
            this.sessionEnds.set(now + SESSION_MS);
            this.announced = new Set();
            this.announcement.set("");
            this.pageStatus.set(t.extended(clockTime(now + SESSION_MS)));
        }, delayMs);
    }

    signOut() {
        this.ended.set(Date.now());
        this.renewing.set(false);
        this.request++;
        this.announcement.set(t.endedTitle);
    }
}
