import { ChangeDetectionStrategy, Component, OnInit, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { HorizontalScroller } from "../components/HorizontalScroller";
import { RecordProvenanceView } from "../components/RecordProvenanceView";

// A community visit through interrupted synchronization (tasks.md P53-T3), ported from the SvelteKit reference as in the React app.
// A nurse records visits on a device that may be offline. Each visit is confirmed only by a receipt from the (simulated) server
// that names that visit's own id: a lost acknowledgment, going offline and retrying leave it unconfirmed, and a receipt that
// arrives late, after the next visit has started, completes only the visit it names. A retry resends the same id, so the server
// keeps one copy. A clinic's later correction is shown beside what was recorded on the visit, read-only, with who wrote what. All
// of it is invented. e2e/community-visits.spec.ts checks it.

type Status = "saved" | "sent" | "offline" | "confirmed";
type Visit = {
    id: string;
    patient: string;
    observed: string;
    recorded: string;
    status: Status;
    confirmedAt?: string;
};
type Receipt = { visitId: string; at: string };

const time = (iso: string) => iso.slice(11, 16);
const visitName = (v: Visit) => `Visit ${v.id.split("-")[1]}, ${v.patient}`;
const SYNC_WORDS: Record<
    Exclude<Status, "confirmed">,
    { sync: "pending" | "failed"; words: string }
> = {
    saved: { sync: "pending", words: "Saved on this device, not sent" },
    sent: { sync: "pending", words: "Sent, no confirmation yet" },
    offline: { sync: "failed", words: "Not sent: no connection" },
};
const START: Visit[] = [
    {
        id: "visit-1",
        patient: "EXAMPLE, Alexandra",
        observed: "2026-12-01T09:30",
        recorded: "2026-12-01T09:42",
        status: "saved",
    },
    {
        id: "visit-2",
        patient: "JONES, Mary",
        observed: "2026-12-01T11:00",
        recorded: "2026-12-01T11:08",
        status: "saved",
    },
];

// A receipt completes the visit it names and nothing else; a receipt for a confirmed or unknown visit changes nothing. Returns the
// visits after it, and the status words when it confirmed one.
function receive(list: Visit[], r: Receipt): [Visit[], string | undefined] {
    const v = list.find((x) => x.id === r.visitId);
    if (!v || v.status === "confirmed") return [list, undefined];
    return [
        list.map((x) => (x.id === v.id ? { ...x, status: "confirmed", confirmedAt: r.at } : x)),
        `${visitName(v)} confirmed by the server at ${r.at}`,
    ];
}

@Component({
    selector: "lily-community-visits-page",
    standalone: true,
    imports: [BackLink, HorizontalScroller, RecordProvenanceView],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Community visits</h1>
            <p>
                An invented day of home visits recorded on a device that can lose its connection. A visit is complete only when the
                server confirms that visit.
            </p>

            <h2>Simulate the connection</h2>
            <fieldset class="fieldset">
                <legend>Connection and server</legend>
                <p>
                    <label>
                        <input type="checkbox" [checked]="online()" (change)="online.set($any($event.target).checked)" />
                        Online
                    </label>
                </p>
                <p>
                    <label for="server-mode">When a visit arrives, the server</label>
                    <select id="server-mode" class="select" (change)="mode.set($any($event.target).value)">
                        <option value="confirm" [selected]="mode() === 'confirm'">confirms it at once</option>
                        <option value="lose" [selected]="mode() === 'lose'">receives it, but its confirmation is lost</option>
                        <option value="hold" [selected]="mode() === 'hold'">confirms it later</option>
                    </select>
                </p>
                <p>
                    <button type="button" class="button" [disabled]="!ready() || held().length === 0" (click)="deliverHeld()">
                        Deliver late confirmations ({{ held().length }})
                    </button>
                </p>
                <p class="community-visits-server">Copies held by the server: {{ serverCopies().length }}</p>
            </fieldset>

            <h2>Today's visits</h2>
            <p class="community-visits-scope">Nurse K Example's round (invented), 1 December 2026, on this device only.</p>
            <ol class="community-visits-list">
                @for (v of visits(); track v.id) {
                    <li class="community-visit" [attr.data-visit]="v.id" [attr.data-status]="v.status" [attr.aria-labelledby]="v.id + '-name'">
                        <h3 [id]="v.id + '-name'">{{ name(v) }}</h3>
                        @if (v.status === "confirmed") {
                            <lily-record-provenance-view
                                authorLabel="Nurse K Example (invented)"
                                [observed]="v.observed"
                                [observedLabel]="'Seen at ' + time(v.observed)"
                                [recorded]="v.recorded"
                                [recordedLabel]="'Recorded at ' + time(v.recorded)"
                            />
                            <p class="community-visit-confirmed">Confirmed by the server at {{ v.confirmedAt }}</p>
                        } @else {
                            <lily-record-provenance-view
                                [sync]="syncWords[v.status].sync"
                                [syncLabel]="syncWords[v.status].words"
                                authorLabel="Nurse K Example (invented)"
                                [observed]="v.observed"
                                [observedLabel]="'Seen at ' + time(v.observed)"
                                [recorded]="v.recorded"
                                [recordedLabel]="'Recorded at ' + time(v.recorded)"
                            />
                            <p class="community-visit-confirmed">Not confirmed by the server</p>
                            <button type="button" class="button" [disabled]="!ready()" (click)="send(v)">
                                {{ v.status === "saved" ? "Send" : "Send again" }}<span class="screen-reader-span">: {{ name(v) }}</span>
                            </button>
                        }
                    </li>
                }
            </ol>
            <p class="community-visits-status" role="status">{{ status() }}</p>

            <h2>A clinic correction to visit 1</h2>
            <p>The clinic changed a value after the visit. Both are kept; neither replaces the other here.</p>
            <lily-horizontal-scroller label="Visit and clinic values, scrolls sideways">
                <table class="community-visits-comparison">
                    <caption>Blood pressure for visit 1, EXAMPLE, Alexandra</caption>
                    <thead>
                        <tr><th scope="col">Written by</th><th scope="col">When</th><th scope="col">Blood pressure</th></tr>
                    </thead>
                    <tbody>
                        <tr>
                            <th scope="row">Nurse K Example, on the visit</th>
                            <td><time datetime="2026-12-01T09:30">1 Dec 2026, 09:30</time></td>
                            <td>148/92 mmHg</td>
                        </tr>
                        <tr>
                            <th scope="row">Dr A Example, clinic correction</th>
                            <td><time datetime="2026-12-01T14:15">1 Dec 2026, 14:15</time></td>
                            <td>138/88 mmHg (repeated in clinic)</td>
                        </tr>
                    </tbody>
                </table>
            </lily-horizontal-scroller>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CommunityVisitsPage implements OnInit {
    readonly syncWords = SYNC_WORDS;
    readonly time = time;
    readonly name = visitName;
    readonly ready = signal(false);
    readonly visits = signal(START);
    readonly online = signal(true);
    readonly mode = signal<"confirm" | "lose" | "hold">("confirm");
    // The server's side: one copy per visit id, however often it is sent, and receipts it has not sent back yet.
    readonly serverCopies = signal<string[]>([]);
    readonly held = signal<Receipt[]>([]);
    readonly status = signal("");
    private minute = 0;

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    private serverTime() {
        return `10:${String(++this.minute).padStart(2, "0")}`;
    }

    private withStatus(list: Visit[], id: string, next: Status) {
        return list.map((v) => (v.id === id ? { ...v, status: next, confirmedAt: undefined } : v));
    }

    send(v: Visit) {
        if (!this.online()) {
            this.visits.set(this.withStatus(this.visits(), v.id, "offline"));
            this.status.set(`${visitName(v)}: not sent, no connection`);
            return;
        }
        if (!this.serverCopies().includes(v.id)) this.serverCopies.update((c) => [...c, v.id]);
        const sent = this.withStatus(this.visits(), v.id, "sent");
        const receipt = { visitId: v.id, at: this.serverTime() };
        if (this.mode() === "confirm") {
            const [next, words] = receive(sent, receipt);
            this.visits.set(next);
            if (words) this.status.set(words);
            return;
        }
        this.visits.set(sent);
        if (this.mode() === "hold") this.held.update((h) => [...h, receipt]);
        else this.status.set(`${visitName(v)}: sent, no confirmation yet`); // the acknowledgment is lost on the way back
    }

    deliverHeld() {
        let list = this.visits();
        let last: string | undefined;
        for (const r of this.held()) {
            const [next, words] = receive(list, r);
            list = next;
            last = words ?? last;
        }
        this.held.set([]);
        this.visits.set(list);
        if (last) this.status.set(last);
    }
}
