// The page script of the booking-change page (tasks.md P53-T12), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. One appointment seen by the patient and by a clinic clerk. The first alternative is taken by someone else before
// it is accepted, so that rebooking fails and the appointment does not change; the second succeeds. The original stays visible
// as "moved from", the clinic's time zone is said beside every time, and the interpreter's status is shown apart from the time. A
// patient view that cannot load offers a way to recover and never says the visit was cancelled.
(function () {
    "use strict";

    var ZONE_WORDS = "UK time";
    var format = function (iso) {
        return new Intl.DateTimeFormat("en-GB", {
            timeZone: "Europe/London",
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
        }).format(new Date(iso));
    };
    // Alternative a is taken by another patient between being offered and being accepted (simulated).
    var ALTERNATIVES = {
        a: { at: "2026-12-10T09:00:00Z", available: false },
        b: { at: "2026-12-11T14:00:00Z", available: true },
    };
    var current = "2026-12-08T10:30:00Z";
    var view = "patient";

    var $ = function (sel) {
        return document.querySelector(sel);
    };
    var outcome = $(".booking-change-outcome");
    var history = $(".booking-change-history");
    function log(words) {
        var li = document.createElement("li");
        li.textContent = words;
        history.appendChild(li);
    }
    function timeEl(iso) {
        var t = document.createElement("time");
        t.dateTime = iso;
        t.textContent = format(iso);
        return t;
    }

    function layout() {
        var failing = view === "patient" && $("#booking-view-fails").checked && !layout.loaded;
        $(".booking-change-unavailable").hidden = !failing;
        $(".booking-change-appointment").hidden = failing;
        $("#booking-heading").textContent =
            view === "patient" ? "Your appointment" : "Appointment for JONES, Mary (invented)";
        $("#booking-clerk").hidden = view !== "clerk";
        var requested = layout.requested;
        $("#booking-request").hidden = view !== "patient" || requested;
        $("#booking-choose").hidden = view !== "patient" || !requested;
    }
    layout.loaded = true;
    layout.requested = false;

    $("#booking-view").addEventListener("change", function () {
        view = $("#booking-view").value;
        layout.loaded = !(view === "patient" && $("#booking-view-fails").checked);
        layout();
    });
    $("#booking-try-again").addEventListener("click", function () {
        layout.loaded = !$("#booking-view-fails").checked;
        layout();
    });
    $("#interpreter-status").addEventListener("change", function () {
        var status = $("#interpreter-status").value;
        var dd = $(".booking-change-interpreter");
        dd.setAttribute("data-status", status);
        dd.textContent = status === "confirmed" ? "Confirmed" : "Requested, not yet confirmed";
    });
    $("#booking-request").addEventListener("click", function () {
        layout.requested = true;
        log("Patient asked to move it, with a Welsh interpreter");
        layout();
    });
    $("#booking-choose").addEventListener("submit", function (event) {
        event.preventDefault();
        var chosen = $('input[name="new-time"]:checked');
        if (!chosen) {
            outcome.setAttribute("data-error", "");
            outcome.textContent = "Choose a new time";
            return;
        }
        var slot = ALTERNATIVES[chosen.value];
        if (!slot.available) {
            // The appointment does not change when the move fails.
            outcome.setAttribute("data-error", "");
            outcome.textContent =
                format(slot.at) +
                " was taken before you accepted it. Your appointment has not changed: it is still " +
                format(current) +
                ", " +
                ZONE_WORDS +
                ".";
            log("Move to " + format(slot.at) + " failed: taken first");
            chosen.checked = false;
            return;
        }
        var movedFrom = current;
        current = slot.at;
        var when = $(".booking-change-when");
        when.textContent = "";
        when.appendChild(timeEl(current));
        when.appendChild(document.createTextNode(", " + ZONE_WORDS + " (the clinic's time zone)"));
        // The "moved from" row exists only once the appointment has moved.
        var row = document.getElementById("booking-moved-row");
        if (!row) {
            row = document.createElement("div");
            row.id = "booking-moved-row";
            var dt = document.createElement("dt");
            dt.textContent = "Moved from";
            row.appendChild(dt);
            var dd = document.createElement("dd");
            dd.className = "booking-change-moved-from";
            row.appendChild(dd);
            $(".booking-change-when").parentElement.after(row);
        }
        var moved = row.querySelector("dd");
        moved.textContent = "";
        var del = document.createElement("del");
        del.appendChild(timeEl(movedFrom));
        moved.appendChild(del);
        moved.appendChild(document.createTextNode(", " + ZONE_WORDS));
        outcome.removeAttribute("data-error");
        outcome.textContent = "Moved to " + format(slot.at) + ", " + ZONE_WORDS;
        log("Moved to " + format(slot.at));
        layout.requested = false;
        layout();
        // Focus goes to the appointment's heading, which now says the new time.
        $("#booking-heading").focus();
    });

    $("#booking-request").disabled = false;
    $("#booking-try-again").disabled = false;
})();
