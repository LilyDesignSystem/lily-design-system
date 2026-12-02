// The page script of the find-patient page (tasks.md P30-T4, P53-T11, P59-T2, P59-T3), an ES module so it can use the shared modules
// bin/sync-shared-modules writes into assets/js. A strict Content Security Policy needs no 'unsafe-inline'. Names are folded the
// same way as the query; an exact NHS number is checked before any search and never reaches the address; a single match is never
// opened by itself; possible duplicates are shown side by side; the results say what was searched.
import { DEMO_PATIENTS, searchKey } from "../demo-patients.js";
import { stripSeparators, validateNhsNumber } from "../national-identifiers.js";
import { formatPartialDate } from "../clinical-format.js";

var NHS_ERRORS = {
    empty: "Enter an NHS number",
    characters: "An NHS number has numbers only, with spaces if you like",
    length: "An NHS number is 10 digits long",
    checksum: "This is not a valid NHS number. Check each digit and try again",
    date: "This is not a valid NHS number. Check each digit and try again",
    structure: "This is not a valid NHS number. Check each digit and try again",
};
var out = document.getElementById("find-patient-results");
var nhs = document.getElementById("nhs-number");
var nhsError = document.getElementById("nhs-number-error");
var bornLabel = function (p) {
    return formatPartialDate(p.born, "en-GB", { month: "short" });
};
var personKey = function (p) {
    return p.family + "|" + p.given + "|" + p.born;
};
function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

function show(results) {
    out.textContent = "";
    var heading = el(
        "h2",
        undefined,
        results.length === 0
            ? "No patients match"
            : results.length === 1
              ? "1 patient matches"
              : results.length + " patients match",
    );
    heading.tabIndex = -1;
    out.appendChild(heading);
    out.appendChild(
        el(
            "p",
            "find-patient-scope",
            "Searched: this example's invented patients only, not a national or local register.",
        ),
    );
    if (results.length === 0) {
        out.appendChild(el("p", undefined, "Check the spelling, or search with fewer details."));
    } else {
        var table = el("table", "table");
        table.setAttribute("aria-label", "Matching patients");
        var head = el("thead", "table-head");
        var hr = el("tr", "table-row");
        ["Name", "Date of birth", "NHS number", "Record"].forEach(function (h) {
            var th = el("th", "table-th", h);
            th.scope = "col";
            hr.appendChild(th);
        });
        head.appendChild(hr);
        table.appendChild(head);
        var body = el("tbody", "table-body");
        results.forEach(function (p) {
            var dup =
                results.filter(function (q) {
                    return personKey(q) === personKey(p);
                }).length > 1;
            var tr = el("tr", "table-row");
            if (dup) tr.setAttribute("data-possible-duplicate", "");
            var th = el("th", "table-th", p.family + ", " + p.given);
            th.scope = "row";
            if (dup) {
                th.appendChild(el("br"));
                th.appendChild(el("strong", undefined, "Possible duplicate record"));
            }
            tr.appendChild(th);
            var born = el("td", "table-td");
            var t = el("time", undefined, bornLabel(p));
            t.dateTime = p.born;
            born.appendChild(t);
            tr.appendChild(born);
            tr.appendChild(el("td", "table-td", p.number));
            var link = el("td", "table-td");
            // A result links to an opaque demo record key, never to a health identifier.
            var a = el(
                "a",
                undefined,
                "Open record for " +
                    p.given +
                    " " +
                    p.family +
                    ", " +
                    bornLabel(p) +
                    ", NHS number " +
                    p.number,
            );
            a.href = "/patient-summary/?patient=" + p.key;
            link.appendChild(a);
            tr.appendChild(link);
            body.appendChild(tr);
        });
        table.appendChild(body);
        out.appendChild(table);
    }
    // Focus moves to the results heading, never into a record: even one match waits for the person to choose it.
    heading.focus();
}

function setNhsError(message) {
    nhsError.hidden = !message;
    nhsError.textContent = message || "";
    if (message) {
        nhs.setAttribute("aria-invalid", "true");
        nhs.setAttribute("aria-describedby", "nhs-number-error");
    } else {
        nhs.removeAttribute("aria-invalid");
        nhs.removeAttribute("aria-describedby");
    }
}

document.getElementById("find-by-name").addEventListener("submit", function (event) {
    event.preventDefault();
    var f = searchKey(document.getElementById("family").value);
    var g = searchKey(document.getElementById("given").value);
    show(
        DEMO_PATIENTS.filter(function (p) {
            return (
                (!f || searchKey(p.family).indexOf(f) === 0) &&
                (!g || searchKey(p.given).indexOf(g) === 0)
            );
        }),
    );
});

// Exact lookup by NHS number: a number that fails the shared validator is kept as typed, with the reason in words, and finds no
// one; a valid number matches only its own digits, with or without spaces.
document.getElementById("find-by-number").addEventListener("submit", function (event) {
    event.preventDefault();
    var typed = nhs.value.trim();
    var check = typed === "" ? { valid: false, reason: "empty" } : validateNhsNumber(typed);
    if (!check.valid) {
        setNhsError(NHS_ERRORS[check.reason]);
        out.textContent = "";
        nhs.focus();
        return;
    }
    setNhsError("");
    var digits = stripSeparators(typed);
    show(
        DEMO_PATIENTS.filter(function (p) {
            return stripSeparators(p.number) === digits;
        }),
    );
});

document.querySelectorAll("main button[disabled]").forEach(function (b) {
    b.disabled = false;
});
