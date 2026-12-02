// The page script of the immunization-coverage page (tasks.md P53-T4), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. The drill-down says each district's figure in the table's words; its named follow-up list is shown only to a
// role allowed to see that district, and never for a suppressed one. The CSV has no numbers for a district that has none to show.
(function () {
    "use strict";

    var CELLS = {
        North: {
            kind: "coverage",
            words: "80% (80 of 100)",
            csv: "North,reported,80,100,register,80%",
        },
        East: {
            kind: "coverage",
            words: "64% (80 of 125, estimated)",
            source: "census projection for 2026",
            csv: "East,reported,80,125,census projection for 2026,64%",
        },
        South: { kind: "coverage", words: "0% (0 of 90)", csv: "South,reported,0,90,register,0%" },
        West: { kind: "missing", words: "No report received", csv: "West,missing,,,," },
        Lakes: {
            kind: "zero-denominator",
            words: "Not calculated: no children in the target group",
            csv: "Lakes,zero-denominator,,,,",
        },
        Hills: {
            kind: "suppressed",
            words: "Suppressed: fewer than 5 children",
            csv: "Hills,suppressed,,,,",
        },
    };
    var ORDER = ["North", "East", "South", "West", "Lakes", "Hills"];
    // Invented follow-up lists, by district; only a role allowed to see a district gets its names.
    var FOLLOW_UP = {
        North: ["Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"],
        East: ["Child C (invented), due MMR dose 2"],
    };
    var ROLES = { analyst: [], north: ["North"] };
    var role = document.getElementById("coverage-role");
    var detail = document.querySelector(".coverage-detail");
    var chosen = null;

    function followUp() {
        var box = detail.querySelector(".coverage-detail-follow-up");
        box.textContent = "";
        var cell = CELLS[chosen];
        var say = function (text) {
            var p = document.createElement("p");
            p.textContent = text;
            box.appendChild(p);
        };
        if (cell.kind === "suppressed")
            return say("Not shown: the figures for this district are suppressed.");
        if (ROLES[role.value].indexOf(chosen) < 0)
            return say("Your role cannot see named follow-up lists for " + chosen + ".");
        var names = FOLLOW_UP[chosen] || [];
        if (names.length === 0) return say("No children to follow up.");
        var ul = document.createElement("ul");
        ul.className = "coverage-follow-up";
        names.forEach(function (n) {
            var li = document.createElement("li");
            li.textContent = n;
            ul.appendChild(li);
        });
        box.appendChild(ul);
    }

    function choose(district) {
        chosen = district;
        var cell = CELLS[district];
        var heading = detail.querySelector("h2");
        heading.textContent = district;
        detail.querySelector(".coverage-detail-figure").textContent = cell.words;
        var estimate = detail.querySelector(".coverage-detail-estimate");
        estimate.hidden = !cell.source;
        estimate.textContent = cell.source
            ? "The target group is an estimate from the " + cell.source + ", not a register count."
            : "";
        followUp();
        detail.hidden = false;
        // Focus moves to the drill-down's heading each time a district is chosen.
        heading.focus();
    }

    document.querySelectorAll("button[data-district]").forEach(function (b) {
        b.addEventListener("click", function () {
            choose(b.getAttribute("data-district"));
        });
        b.disabled = false;
    });
    role.addEventListener("change", function () {
        if (chosen) followUp();
    });

    var download = document.getElementById("coverage-download");
    download.addEventListener("click", function () {
        var csv =
            "District,Status,Vaccinated,Target group,Target group source,Coverage\n" +
            ORDER.map(function (d) {
                return CELLS[d].csv;
            }).join("\n") +
            "\n";
        var url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        var a = document.createElement("a");
        a.href = url;
        a.download = "immunization-coverage.csv";
        a.click();
        URL.revokeObjectURL(url);
    });
    download.disabled = false;
})();
