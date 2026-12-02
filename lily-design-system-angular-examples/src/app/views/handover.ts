import { ChangeDetectionStrategy, Component, OnInit, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { HorizontalScroller } from "../components/HorizontalScroller";

// SBAR handover rehearsal (spec/healthcare-ui item 9, P27-T9; the audit of 2026-11-25, finding 3), ported from the SvelteKit
// reference. It sends nothing, and says so. The fields have no name and are disabled until the page's script runs, so the
// prerendered HTML cannot submit a narrative or put one in the URL. A draft belongs to its patient and is never cleared by
// rehearsing. e2e/handover.spec.ts checks it.

const PARTS = [
    { id: "situation", label: "Situation", description: "What is happening now" },
    { id: "background", label: "Background", description: "What led to it" },
    { id: "assessment", label: "Assessment", description: "What you think the problem is" },
    { id: "recommendation", label: "Recommendation", description: "What you need, and by when" },
];
// Invented people: no record is anywhere in this repository.
const PATIENTS = ["Example, Alex (born 3 Feb 1949)", "Example, Alexis (born 3 Feb 1979)"];
const STATES = [
    { state: "Not sent", words: "Not sent. Draft kept on this device.", draft: "Kept, editable" },
    {
        state: "Pending",
        words: "Sending to Ward 4B night team. Not delivered yet.",
        draft: "Kept, locked while sending",
    },
    {
        state: "Delivery confirmed",
        words: "Delivered to Ward 4B night team at 19:42. Not yet read.",
        draft: "Kept as the sent copy",
    },
    {
        state: "Failed",
        words: "Not delivered to Ward 4B night team. Try again, or telephone.",
        draft: "Kept, editable, with a retry",
    },
    {
        state: "Outcome unknown",
        words: "We do not know if Ward 4B night team has this. Telephone to check.",
        draft: "Kept; a retry says it may arrive twice",
    },
    {
        state: "Accepted",
        words: "Accepted by S. Okoro, Ward 4B, at 19:50.",
        draft: "Kept as the sent copy",
    },
];

@Component({
    selector: "lily-handover-page",
    standalone: true,
    imports: [BackLink, HorizontalScroller],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Handover rehearsal</h1>
            <p>
                <strong>This page is a local rehearsal. It sends nothing to anyone.</strong> Use invented text, never a real
                person's details. It shows a handover in the SBAR shape; every part is required.
            </p>
            <!-- Not <noscript>: with scripting on, its content is raw text, which Angular's hydration cannot match. -->
            <p>The rehearsal form switches on once the page's script has run; without JavaScript it stays switched off.</p>

            <form method="post" aria-label="SBAR handover rehearsal" (submit)="rehearse($event)">
                <fieldset class="fieldset" [disabled]="!ready()">
                    <legend>Rehearse a handover</legend>
                    <p>
                        <label for="sbar-patient">Patient</label>
                        <select id="sbar-patient" class="select" (change)="choose($any($event.target).selectedIndex)">
                            @for (name of patients; track name; let i = $index) {
                                <option [value]="i" [selected]="i === patient()">{{ name }}</option>
                            }
                        </select>
                    </p>
                    <!-- A closed select can clip a long name; this line wraps, so who it is for is always whole. -->
                    <p class="handover-patient">This handover is for: {{ patients[patient()] }}</p>
                    <p>Destination in this rehearsal: Ward 4B night team (invented)</p>
                    @for (part of parts; track part.id) {
                        <p>
                            <label [attr.for]="'sbar-' + part.id">{{ part.label }}</label>
                            <span [id]="'sbar-' + part.id + '-hint'">{{ part.description }}</span>
                            <textarea
                                [id]="'sbar-' + part.id"
                                [attr.aria-describedby]="'sbar-' + part.id + '-hint'"
                                class="text-area-input"
                                rows="3"
                                required
                                autocomplete="off"
                                [value]="drafts()[patient()][part.id]"
                                (input)="setDraft(part.id, $any($event.target).value)"
                            ></textarea>
                        </p>
                    }
                    <button class="button" type="submit">Rehearse handover</button>
                </fieldset>
            </form>

            <p class="handover-rehearsed" role="status">{{ message() }}</p>

            <h2>What a service that delivers must say</h2>
            <p>
                Write the destination into every message, keep the draft until delivery is confirmed, and use "delivered" or
                "accepted" only for the event your service received. None of these states happens on this page.
            </p>
            <lily-horizontal-scroller label="Delivery states, with example words">
                <table>
                    <caption>Delivery states, with example words</caption>
                    <thead>
                        <tr><th scope="col">State</th><th scope="col">Example words</th><th scope="col">Draft</th></tr>
                    </thead>
                    <tbody>
                        @for (row of states; track row.state) {
                            <tr><th scope="row">{{ row.state }}</th><td>{{ row.words }}</td><td>{{ row.draft }}</td></tr>
                        }
                    </tbody>
                </table>
            </lily-horizontal-scroller>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class HandoverPage implements OnInit {
    readonly parts = PARTS;
    readonly patients = PATIENTS;
    readonly states = STATES;
    readonly ready = signal(false);
    readonly patient = signal(0);
    readonly drafts = signal<Record<string, string>[]>(
        PATIENTS.map(() => Object.fromEntries(PARTS.map((p) => [p.id, ""]))),
    );
    readonly message = signal("");

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    choose(index: number) {
        if (index !== this.patient()) this.message.set("");
        this.patient.set(index);
    }

    setDraft(part: string, text: string) {
        const at = this.patient();
        this.drafts.update((all) => all.map((d, i) => (i === at ? { ...d, [part]: text } : d)));
    }

    rehearse(event: Event) {
        event.preventDefault();
        this.message.set(
            `Rehearsal only. Nothing was sent, and the text is still here, under ${PATIENTS[this.patient()]}.`,
        );
    }
}
