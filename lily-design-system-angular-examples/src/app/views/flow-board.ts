import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { HorizontalScroller } from "../components/HorizontalScroller";
import { Table } from "../components/Table";
import { TableHead } from "../components/TableHead";
import { TableBody } from "../components/TableBody";
import { TableRow } from "../components/TableRow";
import { TableTH } from "../components/TableTH";
import { TableTD } from "../components/TableTD";
import { DurationView } from "../components/DurationView";

// Clinic flow board (tasks.md P30-T3, spec/lessons/openemr item 1, spec/lessons/openmrs item 8), ported from the SvelteKit
// reference: each status, priority and time in status written in words; an overdue entry says so in words and data-overdue, and
// nothing blinks or animates. The board updates only when Refresh is pressed, the change is summarised in one polite status
// line, and focus stays where it was. A coverage line names the list's scope (P53-T11). e2e/flow-board.spec.ts checks it.

type Status = "booked" | "arrived" | "in-room" | "done";
type Appointment = {
    time: string;
    timeLabel: string;
    patient: string;
    born: string;
    number: string;
    status: Status;
    priority: "routine" | "urgent";
    room: string;
    minutes: number;
};
const STATUS_WORDS: Record<Status, string> = {
    booked: "Booked",
    arrived: "Arrived, waiting",
    "in-room": "In the consulting room",
    done: "Seen",
};
const PRIORITY_WORDS = { routine: "Routine", urgent: "Urgent" };
// Waiting longer than this is overdue; the clinic sets the rule, the page only shows it.
const OVERDUE_AFTER = 20;
const START: Appointment[] = [
    {
        time: "2026-11-17T09:00",
        timeLabel: "09:00",
        patient: "JONES, Mary",
        born: "4 Mar 1958",
        number: "943 476 5919",
        status: "done",
        priority: "routine",
        room: "Room 1",
        minutes: 0,
    },
    {
        time: "2026-11-17T09:20",
        timeLabel: "09:20",
        patient: "OKAFOR, Chidi",
        born: "12 Jul 1990",
        number: "943 476 5870",
        status: "in-room",
        priority: "urgent",
        room: "Room 2",
        minutes: 12,
    },
    {
        time: "2026-11-17T09:40",
        timeLabel: "09:40",
        patient: "NGUYEN, Linh",
        born: "30 Jan 2001",
        number: "943 476 5845",
        status: "arrived",
        priority: "routine",
        room: "",
        minutes: 25,
    },
    {
        time: "2026-11-17T10:00",
        timeLabel: "10:00",
        patient: "SINGH, Harpreet",
        born: "18 Sep 1972",
        number: "943 476 5921",
        status: "booked",
        priority: "routine",
        room: "",
        minutes: 0,
    },
];

@Component({
    selector: "lily-flow-board-page",
    standalone: true,
    imports: [
        BackLink,
        Button,
        HorizontalScroller,
        Table,
        TableHead,
        TableBody,
        TableRow,
        TableTH,
        TableTD,
        DurationView,
    ],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Clinic flow board</h1>
            <p>
                Today's appointments in one clinic. Every status is written in words, an overdue wait says so, nothing
                blinks, and the board changes only when you ask it to.
            </p>
            <!-- The list names its scope (P53-T11). -->
            <p class="flow-board-coverage">
                Riverside Clinic outpatients (invented), today only: {{ appointments().length }} appointments, in time
                order; {{ waiting() }} waiting. Updated only when you press Refresh.
            </p>
            <lily-button [disabled]="!ready()" (click)="refresh()">Refresh</lily-button>
            <p class="flow-board-summary" role="status">{{ summary() }}</p>

            <lily-horizontal-scroller label="Today's appointments">
                <lily-table label="Today's appointments">
                    <thead lily-table-head>
                        <tr lily-table-row>
                            <th lily-table-th scope="col">Time</th>
                            <th lily-table-th scope="col">Patient</th>
                            <th lily-table-th scope="col">Status</th>
                            <th lily-table-th scope="col">Priority</th>
                            <th lily-table-th scope="col">Room</th>
                            <th lily-table-th scope="col">Time in status</th>
                        </tr>
                    </thead>
                    <tbody lily-table-body>
                        @for (a of appointments(); track a.time) {
                            <tr
                                lily-table-row
                                [attr.data-status]="a.status"
                                [attr.data-priority]="a.priority"
                                [attr.data-overdue]="overdue(a) ? '' : null"
                            >
                                <td lily-table-td><time [attr.datetime]="a.time">{{ a.timeLabel }}</time></td>
                                <th lily-table-th scope="row">{{ a.patient }}<br />Born {{ a.born }}, NHS number {{ a.number }}</th>
                                <td lily-table-td>
                                    {{ statusWords[a.status] }}@if (overdue(a)) {<br /><strong>Waiting over {{ overdueAfter }} minutes</strong>}
                                </td>
                                <td lily-table-td>{{ priorityWords[a.priority] }}</td>
                                <td lily-table-td>{{ a.room || "Not yet given" }}</td>
                                <td lily-table-td>
                                    @if (a.status === "arrived" || a.status === "in-room") {
                                        <lily-duration-view [value]="a.minutes + ' minutes'" [duration]="'PT' + a.minutes + 'M'" />
                                    } @else {
                                        Not applicable
                                    }
                                </td>
                            </tr>
                        }
                    </tbody>
                </lily-table>
            </lily-horizontal-scroller>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class FlowBoardPage implements OnInit {
    readonly statusWords = STATUS_WORDS;
    readonly priorityWords = PRIORITY_WORDS;
    readonly overdueAfter = OVERDUE_AFTER;
    readonly appointments = signal(START);
    readonly summary = signal("");
    readonly waiting = computed(
        () => this.appointments().filter((a) => a.status === "arrived").length,
    );
    // A press before the page's script is ready would be lost without a word, so the button waits for it.
    readonly ready = signal(false);

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    overdue(a: Appointment) {
        return a.status === "arrived" && a.minutes > OVERDUE_AFTER;
    }

    // A refresh stands in for new data from the clinic system: it arrives when asked for, never on a timer.
    refresh() {
        this.appointments.update((list) =>
            list.map((a): Appointment =>
                a.status === "booked"
                    ? { ...a, status: "arrived", minutes: 1 }
                    : a.status === "arrived"
                      ? { ...a, minutes: a.minutes + 5 }
                      : a,
            ),
        );
        const late = this.appointments().filter((a) => this.overdue(a)).length;
        this.summary.set(
            `Updated: ${this.waiting()} waiting, ${late} waiting over ${OVERDUE_AFTER} minutes`,
        );
    }
}
