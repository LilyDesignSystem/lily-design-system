// The page script of the registration page (tasks.md P53-T5), in a file so a strict Content Security Policy needs no 'unsafe-inline'.
// An invented local register: one-name and year-only patients, with nothing invented to fill a gap; each identifier with its
// issuer and how it was checked; possible duplicates kept apart for a person to review. A representative acting for a dependent
// sees whose record is open in the heading and every confirmation. Results are built with textContent.
(function () {
    "use strict";

    var REGISTER = [
        {
            key: "p1",
            names: ["Amara"],
            born: { year: 1987 },
            identity: "provisional",
            identifiers: [
                [
                    "Hospital number",
                    "RH-004213",
                    "Riverside Hospital (invented)",
                    "Issued here at registration",
                ],
            ],
        },
        {
            key: "p2",
            names: ["Amara"],
            born: { year: 1987, month: 6 },
            identity: "provisional",
            identifiers: [
                [
                    "Clinic number",
                    "HC-118",
                    "Hillfoot Clinic (invented)",
                    "Not checked against a document",
                ],
            ],
            duplicateOf: "p1",
        },
        {
            key: "p3",
            names: ["João", "Silva"],
            born: { year: 1990, month: 3 },
            identity: "confirmed",
            identifiers: [["Passport", "CB123456 (invented)", "Portugal", "Seen by the registrar"]],
        },
    ];
    var MONTHS = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    function nameWords(p) {
        return p.names.length === 1 ? p.names[0] + " (one name)" : p.names.join(" ");
    }
    function bornWords(b) {
        if (b.day && b.month) return b.day + " " + MONTHS[b.month - 1] + " " + b.year;
        if (b.month) return MONTHS[b.month - 1] + " " + b.year + " (day not known)";
        return b.year + " (year only)";
    }
    function el(tag, text, cls) {
        var e = document.createElement(tag);
        if (text !== undefined) e.textContent = text;
        if (cls) e.className = cls;
        return e;
    }
    function pair(term, value) {
        var div = el("div");
        div.appendChild(el("dt", term));
        div.appendChild(el("dd", value));
        return div;
    }

    var out = document.getElementById("registration-results");
    document.getElementById("registration-search").addEventListener("submit", function (event) {
        event.preventDefault();
        var n = document.getElementById("reg-name").value.trim().toLowerCase();
        var y = document.getElementById("reg-year").value.trim();
        var list = REGISTER.filter(function (p) {
            var nameOk =
                !n ||
                p.names.some(function (x) {
                    return x.toLowerCase().indexOf(n) === 0;
                });
            return nameOk && (!y || String(p.born.year) === y);
        });
        out.textContent = "";
        var heading = el(
            "h2",
            list.length === 0
                ? "No one matches"
                : list.length === 1
                  ? "1 record matches"
                  : list.length + " records match",
        );
        heading.tabIndex = -1;
        out.appendChild(heading);
        out.appendChild(el("p", "Searched: this example's invented local register only."));
        list.forEach(function (p) {
            var section = el("section", undefined, "registration-record");
            section.setAttribute("aria-label", nameWords(p) + ", born " + bornWords(p.born));
            section.setAttribute("data-key", p.key);
            var h3 = el("h3", nameWords(p));
            h3.id = p.key + "-name";
            section.appendChild(h3);
            var dl = el("dl");
            dl.appendChild(pair("Born", bornWords(p.born)));
            dl.appendChild(
                pair(
                    "Identity",
                    p.identity === "provisional" ? "Provisional: not yet confirmed" : "Confirmed",
                ),
            );
            dl.appendChild(pair("National number", "None held"));
            p.identifiers.forEach(function (id) {
                dl.appendChild(pair(id[0], id[1] + ", issued by " + id[2] + ". " + id[3] + "."));
            });
            section.appendChild(dl);
            var dup =
                p.duplicateOf ||
                REGISTER.some(function (q) {
                    return q.duplicateOf === p.key;
                });
            if (dup) {
                var warn = el("p", undefined, "registration-duplicate");
                warn.appendChild(el("strong", "Possible duplicate:"));
                warn.appendChild(
                    document.createTextNode(
                        " another record may be the same person. Kept apart until a person reviews both.",
                    ),
                );
                section.appendChild(warn);
            }
            out.appendChild(section);
        });
        // Focus moves to the count, so a screen reader hears how many matched.
        heading.focus();
    });

    var ACTORS = {
        self: {
            heading: "Your records",
            whose: "your",
            records: "Kofi Example's",
            past: "No one else has viewed your records.",
        },
        child: {
            heading: "Records for Ama Example (you are acting for them)",
            whose: "Ama Example's",
            records: "Ama Example's",
            past: "Viewed by the school nurse on 3 November 2026, under an earlier permission that has ended.",
        },
    };
    var acting = document.getElementById("acting-for");
    var block = document.querySelector(".registration-delegated");
    var share = document.getElementById("registration-share");
    var shared = document.querySelector(".registration-shared");
    acting.addEventListener("change", function () {
        var a = ACTORS[acting.value];
        block.setAttribute("data-acting-for", acting.value);
        document.getElementById("delegated-heading").textContent = a.heading;
        document.getElementById("registration-whose").textContent = a.records;
        share.textContent = "Share " + a.whose + " immunization record";
        document.querySelector(".registration-past").textContent = a.past;
        shared.textContent = "";
    });
    share.addEventListener("click", function () {
        shared.textContent =
            "Shared " +
            ACTORS[acting.value].whose +
            " immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027.";
    });

    document.querySelectorAll("main button[disabled]").forEach(function (b) {
        b.disabled = false;
    });
})();
