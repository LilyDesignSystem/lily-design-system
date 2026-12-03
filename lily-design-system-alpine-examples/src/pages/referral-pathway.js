// Responsibility through referral, admission and discharge (tasks.md P53-T2), as an Alpine component. At every step the page
// names where the patient is, which team is responsible, the next action, who owns it, when it is due and when the status last
// changed; a handoff names the sending and the receiving service. The current bed stays until a move is confirmed. A bulk review
// leaves an amended result's follow-up visible. e2e/referral-pathway.spec.ts checks it.

const START = {
    stage: "Referral returned for more information",
    location: "At home",
    team: "Example Practice (invented), the GP",
    handoff: "From Cardiology, Riverside Hospital (invented) to Example Practice (invented)",
    next: "Send the recent blood pressure readings",
    owner: "Dr A Example, GP (invented)",
    due: "5 December 2026",
    changed: "2 December 2026, 10:15",
};

export default (Alpine) =>
    Alpine.data("lilyReferralPathway", () => ({
        // The (simulated) record held by the service; the page shows its last copy until Refresh.
        server: { ...START },
        shown: { ...START },
        refreshed: "",
        transferPending: false,
        reviewedBy: null,
        history: ["2 Dec 10:15: returned by Cardiology for more information"],
        ready: false,
        init() {
            this.ready = true;
        },
        reviewed() {
            return this.reviewedBy ? `Reviewed by ${this.reviewedBy}` : "Not reviewed";
        },
        set(next, event) {
            this.server = next;
            this.shown = { ...next };
            this.history.push(event);
        },
        refresh() {
            this.shown = { ...this.server };
            this.refreshed = "Refreshed: the record is as shown.";
        },
        accept() {
            this.set(
                {
                    stage: "Accepted, waiting for a bed",
                    location: "At home",
                    team: "Cardiology, Riverside Hospital (invented)",
                    handoff:
                        "From Example Practice (invented) to Cardiology, Riverside Hospital (invented)",
                    next: "Offer a bed",
                    owner: "Cardiology bed manager (invented)",
                    due: "8 December 2026",
                    changed: "4 December 2026, 09:00",
                },
                "4 Dec 09:00: resubmitted and accepted by Cardiology",
            );
        },
        admit() {
            this.set(
                {
                    stage: "Admitted",
                    location: "Ward 4, bed 2, Riverside Hospital (invented)",
                    team: "Medical admissions, Ward 4 (invented)",
                    handoff: null,
                    next: "Transfer to the cardiology ward when a bed is free",
                    owner: "Ward 4 nurse in charge (invented)",
                    due: "9 December 2026",
                    changed: "8 December 2026, 14:30",
                },
                "8 Dec 14:30: admitted to Ward 4, bed 2",
            );
        },
        // Until the move is confirmed, the bed stays: the location is the server's current one.
        requestTransfer() {
            this.transferPending = true;
            this.set(
                {
                    ...this.server,
                    stage: "Transfer requested; the patient stays in Ward 4, bed 2 until the move is confirmed",
                    handoff:
                        "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)",
                    next: "Ward 7 to accept or decline the transfer",
                    owner: "Ward 7 nurse in charge (invented)",
                    changed: "9 December 2026, 08:10",
                },
                "9 Dec 08:10: transfer to Ward 7 requested",
            );
        },
        decline() {
            this.transferPending = false;
            this.set(
                {
                    stage: "Transfer declined by Ward 7: no cardiology bed",
                    location: "Ward 4, bed 2, Riverside Hospital (invented)",
                    team: "Medical admissions, Ward 4 (invented)",
                    handoff: null,
                    next: "Ask the bed manager for another cardiology bed",
                    owner: "Ward 4 nurse in charge (invented)",
                    due: "9 December 2026, 12:00",
                    changed: "9 December 2026, 09:05",
                },
                "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2",
            );
        },
        confirmMove() {
            this.transferPending = false;
            this.set(
                {
                    stage: "Moved",
                    location: "Ward 7, bed 5, Riverside Hospital (invented)",
                    team: "Cardiology, Ward 7 (invented)",
                    handoff:
                        "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)",
                    next: "Plan discharge",
                    owner: "Cardiology registrar (invented)",
                    due: "11 December 2026",
                    changed: "9 December 2026, 16:40",
                },
                "9 Dec 16:40: moved to Ward 7, bed 5",
            );
        },
        discharge() {
            this.set(
                {
                    stage: "Discharged home with a result outstanding",
                    location: "At home",
                    team: "Cardiology, Riverside Hospital (invented), for the outstanding result",
                    handoff: "From Cardiology, Ward 7 (invented) to Example Practice (invented)",
                    next: "Review the lipid result when it arrives",
                    owner: "Cardiology registrar (invented)",
                    due: "15 December 2026",
                    changed: "11 December 2026, 11:20",
                },
                "11 Dec 11:20: discharged home; lipid result outstanding",
            );
        },
    }));
