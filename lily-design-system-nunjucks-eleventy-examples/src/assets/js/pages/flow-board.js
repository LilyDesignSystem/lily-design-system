// The page script of the flow-board page (tasks.md P30-T3), in a file so a strict Content Security Policy needs no 'unsafe-inline'.
// A refresh stands in for new data from the clinic system: it arrives when asked for, never on a timer. It updates each row's
// status and time in words, marks a wait over the clinic's limit, and says what changed once, in the status line; focus stays on
// the button. Nothing animates.
(function () {
    "use strict";

    var OVERDUE_AFTER = 20;
    var button = document.getElementById("flow-board-refresh");
    function cells(row) {
        return row.querySelectorAll("td");
    }
    function setStatus(row, words, overdue) {
        var td = cells(row)[1];
        td.textContent = words;
        if (overdue) {
            row.setAttribute("data-overdue", "");
            td.appendChild(document.createElement("br"));
            var strong = document.createElement("strong");
            strong.textContent = "Waiting over " + OVERDUE_AFTER + " minutes";
            td.appendChild(strong);
        } else row.removeAttribute("data-overdue");
    }
    function setDuration(row, minutes) {
        var td = cells(row)[4];
        td.textContent = "";
        var t = document.createElement("time");
        t.className = "duration-view";
        t.dateTime = "PT" + minutes + "M";
        t.textContent = minutes + " minutes";
        td.appendChild(t);
        row.setAttribute("data-minutes", String(minutes));
    }
    function minutesOf(row) {
        var t = row.querySelector("time.duration-view");
        return t ? parseInt(t.dateTime.slice(2), 10) : 0;
    }

    button.addEventListener("click", function () {
        var rows = Array.prototype.slice.call(document.querySelectorAll(".table-body tr"));
        rows.forEach(function (row) {
            var status = row.getAttribute("data-status");
            if (status === "booked") {
                row.setAttribute("data-status", "arrived");
                setStatus(row, "Arrived, waiting", false);
                setDuration(row, 1);
            } else if (status === "arrived") {
                var minutes = minutesOf(row) + 5;
                setDuration(row, minutes);
                setStatus(row, "Arrived, waiting", minutes > OVERDUE_AFTER);
            }
        });
        var waiting = rows.filter(function (r) {
            return r.getAttribute("data-status") === "arrived";
        }).length;
        var late = document.querySelectorAll(".table-body tr[data-overdue]").length;
        document.querySelector(".flow-board-waiting").textContent = String(waiting);
        document.querySelector(".flow-board-summary").textContent =
            "Updated: " +
            waiting +
            " waiting, " +
            late +
            " waiting over " +
            OVERDUE_AFTER +
            " minutes";
    });
    button.disabled = false;
})();
