// The page script of the funding page (tasks.md P54-T8), in a file so a strict Content Security Policy needs no 'unsafe-inline'. The
// download carries the same version, units and interval as the chart and the table. The button is enabled here, so a press before
// the script runs is never lost without a word.
(function () {
    "use strict";

    var ESTIMATE = [
        "Children reached by the reading club by the end of 2027",
        "children",
        "Reach model version 2.1 (invented), run 20 November 2026",
        1200,
        900,
        1600,
        "80% interval",
    ];
    var quote = function (v) {
        var s = String(v);
        return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    var button = document.getElementById("funding-download");
    button.addEventListener("click", function () {
        var csv =
            "measure,units,model,central,low,high,interval\n" +
            ESTIMATE.map(quote).join(",") +
            "\n";
        var url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        var a = document.createElement("a");
        a.href = url;
        a.download = "reading-club-estimate.csv";
        a.click();
        URL.revokeObjectURL(url);
    });
    button.disabled = false;
})();
