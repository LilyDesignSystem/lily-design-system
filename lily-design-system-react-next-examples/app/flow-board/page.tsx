"use client";

// Clinic flow board (tasks.md P30-T3, spec/lessons/openemr item 1, spec/lessons/openmrs item 8), ported from the SvelteKit
// reference: today's appointments, each status, priority and time in status written in words; an overdue entry says so in words
// and data-overdue, and nothing blinks or animates. The board updates only when Refresh is pressed, the change is summarised in
// one polite status line, and focus stays where it was. A coverage line names the list's scope (P53-T11).
// e2e/flow-board.spec.ts checks it.

import { useEffect, useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import HorizontalScroller from "@lily/HorizontalScroller";
import Table from "@lily/Table";
import TableHead from "@lily/TableHead";
import TableBody from "@lily/TableBody";
import TableRow from "@lily/TableRow";
import TableTH from "@lily/TableTH";
import TableTD from "@lily/TableTD";
import DurationView from "@lily/DurationView";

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

const overdue = (a: Appointment) => a.status === "arrived" && a.minutes > OVERDUE_AFTER;

export default function FlowBoardPage() {
    const [appointments, setAppointments] = useState(START);
    const [summary, setSummary] = useState("");
    const waiting = appointments.filter((a) => a.status === "arrived").length;
    // A press before the page's script is ready would be lost without a word, so the button waits for it.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    // A refresh stands in for new data from the clinic system: it arrives when asked for, never on a timer.
    function refresh() {
        const next = appointments.map((a): Appointment =>
            a.status === "booked"
                ? { ...a, status: "arrived", minutes: 1 }
                : a.status === "arrived"
                  ? { ...a, minutes: a.minutes + 5 }
                  : a,
        );
        setAppointments(next);
        const late = next.filter(overdue).length;
        setSummary(
            `Updated: ${next.filter((a) => a.status === "arrived").length} waiting, ${late} waiting over ${OVERDUE_AFTER} minutes`,
        );
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Clinic flow board</h1>

            <p>
                Today&apos;s appointments in one clinic. Every status is written in words, an
                overdue wait says so, nothing blinks, and the board changes only when you ask it to.
            </p>

            {/* The list names its scope (P53-T11): a list that differs from another, or is empty, says what it covered. */}
            <p className="flow-board-coverage">
                Riverside Clinic outpatients (invented), today only: {appointments.length}{" "}
                appointments, in time order; {waiting} waiting. Updated only when you press Refresh.
            </p>

            <Button
                disabled={!ready}
                onClick={refresh}
            >
                Refresh
            </Button>
            <p
                className="flow-board-summary"
                role="status"
            >
                {summary}
            </p>

            <HorizontalScroller label="Today's appointments">
                <Table label="Today's appointments">
                    <TableHead>
                        <TableRow>
                            <TableTH scope="col">Time</TableTH>
                            <TableTH scope="col">Patient</TableTH>
                            <TableTH scope="col">Status</TableTH>
                            <TableTH scope="col">Priority</TableTH>
                            <TableTH scope="col">Room</TableTH>
                            <TableTH scope="col">Time in status</TableTH>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {appointments.map((a) => (
                            <TableRow
                                key={a.time}
                                data-status={a.status}
                                data-priority={a.priority}
                                data-overdue={overdue(a) ? "" : undefined}
                            >
                                <TableTD>
                                    <time dateTime={a.time}>{a.timeLabel}</time>
                                </TableTD>
                                <TableTH scope="row">
                                    {a.patient}
                                    <br />
                                    Born {a.born}, NHS number {a.number}
                                </TableTH>
                                <TableTD>
                                    {STATUS_WORDS[a.status]}
                                    {overdue(a) && (
                                        <>
                                            <br />
                                            <strong>Waiting over {OVERDUE_AFTER} minutes</strong>
                                        </>
                                    )}
                                </TableTD>
                                <TableTD>{PRIORITY_WORDS[a.priority]}</TableTD>
                                <TableTD>{a.room || "Not yet given"}</TableTD>
                                <TableTD>
                                    {a.status === "arrived" || a.status === "in-room" ? (
                                        <DurationView
                                            value={`${a.minutes} minutes`}
                                            duration={`PT${a.minutes}M`}
                                        />
                                    ) : (
                                        "Not applicable"
                                    )}
                                </TableTD>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </HorizontalScroller>
        </main>
    );
}
