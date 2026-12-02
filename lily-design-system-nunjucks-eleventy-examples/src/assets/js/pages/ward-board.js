// The page script of the ward-board page (spec/healthcare-ui item 9, P27-T9; P61-T2), in a file so a strict Content Security Policy
// needs no 'unsafe-inline'. A change is summarised in the one status line. The snapshot replaces the current board while it is
// shown, so the page has no live region and no cleaning action then; returning puts the current board back, as it was, and
// focus on the control that opened the snapshot.
(function () {
    "use strict";

    var current = document.getElementById("ward-board-current");
    var summary = current.querySelector(".ward-board-summary");
    var finish = document.getElementById("ward-board-finish");
    var opener = document.getElementById("ward-board-snapshot-open");
    var snapshot = null;

    function summarise() {
        var rows = Array.prototype.slice.call(current.querySelectorAll("tbody tr"));
        var count = function (state) {
            return rows.filter(function (r) {
                return r.getAttribute("data-state") === state;
            }).length;
        };
        summary.textContent =
            count("free") +
            " free, " +
            count("cleaning") +
            " being cleaned, of " +
            rows.length +
            " beds";
    }

    finish.addEventListener("click", function () {
        current.querySelectorAll('tbody tr[data-state="cleaning"]').forEach(function (row) {
            row.setAttribute("data-state", "free");
            row.querySelectorAll("td")[0].textContent = "Free";
        });
        summarise();
    });

    opener.addEventListener("click", function () {
        snapshot = document.importNode(
            document.getElementById("ward-board-snapshot").content,
            true,
        ).firstElementChild;
        current.replaceWith(snapshot);
        snapshot.querySelector("#ward-board-snapshot-close").addEventListener("click", function () {
            snapshot.replaceWith(current);
            snapshot = null;
            opener.focus();
        });
        snapshot.querySelector("h2").focus();
    });

    finish.disabled = false;
    opener.disabled = false;
})();
