// The page script of the referral-pathway page (tasks.md P53-T2), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. At every step the page names where the patient is, which team is responsible, the next action, who owns it,
// when it is due and when the status last changed. The current bed stays until a move is confirmed, so a declined transfer leaves
// the patient where they are. A bulk review leaves an amended result's follow-up visible.
(function () {
    "use strict";

    var FIELDS = ["stage", "location", "team", "next", "owner", "due", "changed"];
    function read() {
        var s = {};
        FIELDS.forEach(function (f) {
            s[f] = document.querySelector('[data-field="' + f + '"]').textContent;
        });
        var handoff = document.querySelector("[data-handoff-row]");
        if (!handoff.hidden) s.handoff = handoff.querySelector("dd").textContent;
        return s;
    }
    // The (simulated) record held by the service; the page shows its last copy until Refresh.
    var server = read();
    function show(s) {
        FIELDS.forEach(function (f) {
            document.querySelector('[data-field="' + f + '"]').textContent = s[f];
        });
        var row = document.querySelector("[data-handoff-row]");
        row.hidden = !s.handoff;
        row.querySelector("dd").textContent = s.handoff || "";
    }
    function set(next, event) {
        server = next;
        show(next);
        var li = document.createElement("li");
        li.textContent = event;
        document.querySelector(".pathway-history").appendChild(li);
    }
    function transferPending(on) {
        document.querySelectorAll("[data-transfer]").forEach(function (b) {
            b.hidden = !on;
        });
    }
    function copy(s, change) {
        var c = {};
        Object.keys(s).forEach(function (k) {
            c[k] = s[k];
        });
        Object.keys(change).forEach(function (k) {
            c[k] = change[k];
        });
        return c;
    }

    var ACTIONS = {
        refresh: function () {
            show(server);
            document.querySelector(".pathway-refreshed").textContent =
                "Refreshed: the record is as shown.";
        },
        accept: function () {
            set(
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
        admit: function () {
            set(
                {
                    stage: "Admitted",
                    location: "Ward 4, bed 2, Riverside Hospital (invented)",
                    team: "Medical admissions, Ward 4 (invented)",
                    next: "Transfer to the cardiology ward when a bed is free",
                    owner: "Ward 4 nurse in charge (invented)",
                    due: "9 December 2026",
                    changed: "8 December 2026, 14:30",
                },
                "8 Dec 14:30: admitted to Ward 4, bed 2",
            );
        },
        // Until the move is confirmed, the bed stays: the location is the server's current one.
        requestTransfer: function () {
            transferPending(true);
            set(
                copy(server, {
                    stage: "Transfer requested; the patient stays in Ward 4, bed 2 until the move is confirmed",
                    handoff:
                        "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)",
                    next: "Ward 7 to accept or decline the transfer",
                    owner: "Ward 7 nurse in charge (invented)",
                    changed: "9 December 2026, 08:10",
                }),
                "9 Dec 08:10: transfer to Ward 7 requested",
            );
        },
        decline: function () {
            transferPending(false);
            set(
                {
                    stage: "Transfer declined by Ward 7: no cardiology bed",
                    location: "Ward 4, bed 2, Riverside Hospital (invented)",
                    team: "Medical admissions, Ward 4 (invented)",
                    next: "Ask the bed manager for another cardiology bed",
                    owner: "Ward 4 nurse in charge (invented)",
                    due: "9 December 2026, 12:00",
                    changed: "9 December 2026, 09:05",
                },
                "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2",
            );
        },
        confirmMove: function () {
            transferPending(false);
            set(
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
        discharge: function () {
            set(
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
        reviewAll: function () {
            document.querySelectorAll(".pathway-reviewed").forEach(function (s) {
                s.textContent = "Reviewed by Dr B Example (invented), 13 December 2026";
            });
        },
    };

    document.querySelectorAll("[data-action]").forEach(function (b) {
        b.addEventListener("click", ACTIONS[b.getAttribute("data-action")]);
        b.disabled = false;
    });
})();
