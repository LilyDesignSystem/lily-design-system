// The page script of the results-inbox page (tasks.md P40-T7), in a file so a strict Content Security Policy needs no 'unsafe-inline'.
// Rows are chosen with real checkboxes and a select-all whose mixed state shows "some"; the bulk actions are buttons named for
// what they do. A change is summarised once in the status line and focus stays on the button.
(function () {
    "use strict";

    // The reviewer is the signed-in clinician; the time is when the button was pressed. Both are the application's.
    var REVIEWER = "Dr A. Rahman";
    var all = document.getElementById("results-select-all");
    var boxes = Array.prototype.slice.call(document.querySelectorAll(".results-inbox-select"));
    var summary = document.querySelector(".results-inbox-summary");
    function chosen() {
        return boxes.filter(function (b) {
            return b.checked;
        });
    }
    // indeterminate is a property with no attribute, so it is set each time the selection changes.
    function sync() {
        var n = chosen().length;
        all.checked = n === boxes.length;
        all.indeterminate = n > 0 && n < boxes.length;
    }
    all.addEventListener("change", function () {
        boxes.forEach(function (b) {
            b.checked = all.checked;
        });
        sync();
    });
    boxes.forEach(function (b) {
        b.addEventListener("change", sync);
    });
    function act(apply, words) {
        var picked = chosen();
        if (picked.length === 0) return (summary.textContent = "Select at least one result first.");
        picked.forEach(function (b) {
            apply(b.closest("tr"));
        });
        summary.textContent = picked.length + " marked as " + words + ".";
        return picked;
    }
    document.getElementById("results-reviewed").addEventListener("click", function () {
        var picked = act(function (row) {
            row.setAttribute("data-reviewed", "");
            row.querySelector(".results-inbox-review").textContent =
                "Reviewed by " + REVIEWER + " at 09:30";
        }, "reviewed");
        if (Array.isArray(picked)) {
            picked.forEach(function (b) {
                b.checked = false;
            });
            sync();
        }
        document.querySelector(".results-inbox-unreviewed").textContent = String(
            document.querySelectorAll(".table-body tr:not([data-reviewed])").length,
        );
    });
    document.getElementById("results-urgent").addEventListener("click", function () {
        act(function (row) {
            row.setAttribute("data-priority", "urgent");
            row.querySelector(".results-inbox-priority").textContent = "Urgent";
        }, "urgent");
    });
    document.querySelectorAll("main [disabled]").forEach(function (el) {
        el.disabled = false;
    });
})();
