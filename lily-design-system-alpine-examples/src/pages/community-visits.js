// A community visit through interrupted synchronization (tasks.md P53-T3), as an Alpine component. Each visit is confirmed only by
// a receipt from the (simulated) server that names that visit's own id: a lost acknowledgment, going offline and retrying leave it
// unconfirmed, and a receipt that arrives late completes only the visit it names. A retry resends the same id, so the server keeps
// one copy. Each visit's provenance is record-provenance-view markup. e2e/community-visits.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyCommunityVisits", () => ({
        syncWords: {
            saved: ["pending", "Saved on this device, not sent"],
            sent: ["pending", "Sent, no confirmation yet"],
            offline: ["failed", "Not sent: no connection"],
        },
        visits: [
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
        ],
        online: true,
        mode: "confirm",
        serverCopies: [],
        held: [],
        minute: 0,
        message: "",
        ready: false,
        init() {
            this.ready = true;
        },
        name: (v) => `Visit ${v.id.split("-")[1]}, ${v.patient}`,
        // A receipt completes the visit it names and nothing else; a receipt for a confirmed or unknown visit changes nothing.
        receive(r) {
            const v = this.visits.find((x) => x.id === r.visitId);
            if (!v || v.status === "confirmed") return;
            v.status = "confirmed";
            v.confirmedAt = r.at;
            this.message = `${this.name(v)} confirmed by the server at ${r.at}`;
        },
        send(id) {
            const v = this.visits.find((x) => x.id === id);
            if (!this.online) {
                v.status = "offline";
                this.message = `${this.name(v)}: not sent, no connection`;
                return;
            }
            // The same id each time, so a retry never makes a second copy.
            if (!this.serverCopies.includes(id)) this.serverCopies.push(id);
            v.status = "sent";
            this.minute += 1;
            const receipt = { visitId: id, at: `10:${String(this.minute).padStart(2, "0")}` };
            if (this.mode === "confirm") this.receive(receipt);
            else if (this.mode === "hold") this.held.push(receipt);
            else this.message = `${this.name(v)}: sent, no confirmation yet`; // the acknowledgment is lost on the way back
        },
        deliver() {
            const due = this.held;
            this.held = [];
            due.forEach((r) => this.receive(r));
        },
    }));
