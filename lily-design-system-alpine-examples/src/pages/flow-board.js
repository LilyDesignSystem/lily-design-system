// The clinic flow board (tasks.md P30-T3), as an Alpine component. A refresh stands in for new data from the clinic system: it
// arrives when asked for, never on a timer. It updates each row's status and time in words, marks a wait over the clinic's limit,
// and says what changed once, in the status line; focus stays on the button. Nothing animates. e2e/flow-board.spec.ts checks it.

const LIMIT = 20;

export default (Alpine) =>
    Alpine.data("lilyFlowBoard", () => ({
        limit: LIMIT,
        statusWords: {
            done: "Seen",
            "in-room": "In the consulting room",
            arrived: "Arrived, waiting",
            booked: "Booked",
        },
        appointments: [
            {
                time: "09:00",
                name: "JONES, Mary",
                details: "Born 4 Mar 1958, NHS number 943 476 5919",
                status: "done",
                priority: "routine",
                room: "Room 1",
                minutes: null,
            },
            {
                time: "09:20",
                name: "OKAFOR, Chidi",
                details: "Born 12 Jul 1990, NHS number 943 476 5870",
                status: "in-room",
                priority: "urgent",
                room: "Room 2",
                minutes: 12,
            },
            {
                time: "09:40",
                name: "NGUYEN, Linh",
                details: "Born 30 Jan 2001, NHS number 943 476 5845",
                status: "arrived",
                priority: "routine",
                room: null,
                minutes: 25,
            },
            {
                time: "10:00",
                name: "SINGH, Harpreet",
                details: "Born 18 Sep 1972, NHS number 943 476 5921",
                status: "booked",
                priority: "routine",
                room: null,
                minutes: null,
            },
        ],
        summary: "",
        ready: false,
        init() {
            this.ready = true;
        },
        overdue: (a) => a.status === "arrived" && a.minutes > LIMIT,
        waiting() {
            return this.appointments.filter((a) => a.status === "arrived").length;
        },
        refresh() {
            for (const a of this.appointments) {
                if (a.status === "booked") {
                    a.status = "arrived";
                    a.minutes = 1;
                } else if (a.status === "arrived") a.minutes += 5;
            }
            const late = this.appointments.filter(this.overdue).length;
            this.summary = `Updated: ${this.waiting()} waiting, ${late} waiting over ${LIMIT} minutes`;
        },
    }));
