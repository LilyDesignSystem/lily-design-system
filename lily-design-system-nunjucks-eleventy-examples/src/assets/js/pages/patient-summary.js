// The page script of the patient-summary page (spec/healthcare-ui items 9 and 21, P27-T9; P53-T1; P59-T1), an ES module so it can use
// the shared modules bin/sync-shared-modules writes into assets/js. The three sections the IPS requires, each saying why when it
// has nothing to show; the banner is the summary's own, and everything on the page is one patient's. A switch replaces the whole
// summary and drops a results request still running, so a late answer is never shown under another patient. An unknown key, or
// an old ?nhs= address, opens no one. The markup follows the HTML headless snippets; text is set with textContent.
import { DEMO_PATIENTS, demoPatient, demoPatientName } from "../demo-patients.js";
import { ageParts, formatPartialDate, formatQuantity } from "../clinical-format.js";

var locale = "en-GB";
var today = "2026-11-25";
var ALLERGY_WORDS = {
    "none-known": "No known allergies",
    "not-recorded": "Allergies not recorded",
    unavailable: "Allergy record unavailable. This does not mean there are none.",
};
var SECTIONS = [
    ["allergies", "Allergies and intolerances", "48765-2"],
    ["medications", "Medication summary", "10160-0"],
    ["problems", "Problems", "11450-4"],
    ["results", "Results", "30954-2"],
];
var root = document.getElementById("patient-summary");
var params = new URLSearchParams(window.location.search);
var showCodes = false;
// The one results request still running, if any. It is the patient on screen's: a switch cancels it (tasks.md P65-T10).
var request;

function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}
function code(text) {
    var span = el("span", "patient-summary-code");
    span.hidden = !showCodes;
    span.appendChild(el("code", undefined, text));
    return span;
}
function ageWords(born) {
    return ageParts(born, today)
        .map(function (part) {
            return part.value + " " + part.unit;
        })
        .join(" ");
}

function section(key, heading, loinc, status) {
    var s = el("section", "international-patient-summary-section");
    s.id = "international-patient-summary-" + key;
    s.setAttribute("aria-labelledby", s.id + "-heading");
    s.setAttribute("data-section", key);
    s.setAttribute("data-code", loinc);
    s.setAttribute("data-status", status);
    var h = el("h2", "international-patient-summary-section-heading", heading);
    h.id = s.id + "-heading";
    s.appendChild(h);
    return s;
}

function render(patient) {
    clearTimeout(request); // a request still running belongs to the patient before
    root.textContent = "";
    var name = demoPatientName(patient);

    var switcher = el("p", "patient-summary-switch");
    var label = el("label", undefined, "Patient");
    label.htmlFor = "patient-summary-patient";
    switcher.appendChild(label);
    var select = el("select", "select");
    select.id = "patient-summary-patient";
    DEMO_PATIENTS.forEach(function (p) {
        var o = el(
            "option",
            undefined,
            demoPatientName(p) + ", born " + formatPartialDate(p.born, locale),
        );
        o.value = p.key;
        o.selected = p.key === patient.key;
        select.appendChild(o);
    });
    select.addEventListener("change", function () {
        var next = demoPatient(select.value);
        // The address follows the switch, so a reload or a shared link opens the patient on screen.
        var url = new URL(window.location.href);
        url.searchParams.set("patient", next.key);
        window.history.replaceState(null, "", url);
        render(next);
        document.getElementById("patient-summary-patient").focus();
        document.querySelector(".patient-summary-switched").textContent =
            "Now showing " +
            demoPatientName(next) +
            ", born " +
            formatPartialDate(next.born, locale);
    });
    switcher.appendChild(select);
    root.appendChild(switcher);
    root.appendChild(el("p", "patient-summary-switched")).setAttribute("role", "status");

    var toggle = el("button", "toggle-button", "Show codes");
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", String(showCodes));
    toggle.addEventListener("click", function () {
        showCodes = !showCodes;
        toggle.setAttribute("aria-pressed", String(showCodes));
        root.querySelectorAll(".patient-summary-code").forEach(function (c) {
            c.hidden = !showCodes;
        });
    });
    root.appendChild(toggle);

    var article = el("article", "international-patient-summary");
    article.setAttribute("aria-label", "Patient summary");
    article.lang = "en";

    // The banner: two identifiers besides the name, on screen and in print.
    var bannerBox = el("div", "international-patient-summary-banner");
    var banner = el("section", "patient-banner");
    banner.setAttribute("aria-label", "Patient details: " + name);
    var dl = el("dl");
    var row = function (term, dd) {
        var d = el("div");
        d.appendChild(el("dt", undefined, term));
        d.appendChild(dd);
        dl.appendChild(d);
    };
    row("Name", el("dd", undefined, name));
    var bornDd = el("dd");
    var born = el("time", undefined, formatPartialDate(patient.born, locale));
    born.dateTime = patient.born;
    bornDd.appendChild(born);
    bornDd.appendChild(document.createTextNode(" ("));
    var age = el("span", "age-view");
    age.appendChild(el("span", "screen-reader-span", "Age "));
    age.appendChild(document.createTextNode(ageWords(patient.born)));
    bornDd.appendChild(age);
    bornDd.appendChild(document.createTextNode(")"));
    row("Born", bornDd);
    var nhsDd = el("dd");
    nhsDd.appendChild(el("span", "england-national-health-service-number-view", patient.number));
    row("NHS No.", nhsDd);
    banner.appendChild(dl);
    bannerBox.appendChild(banner);
    article.appendChild(bannerBox);

    var allergyStatus = patient.allergies.status;
    var statuses = {
        allergies: allergyStatus,
        medications: "known",
        problems: "not-recorded",
        results: "unavailable",
    };
    var nav = el("nav", "international-patient-summary-contents");
    nav.setAttribute("aria-label", "Contents");
    var ol = el("ol");
    SECTIONS.forEach(function (s) {
        var li = el("li");
        li.setAttribute("data-section", s[0]);
        li.setAttribute("data-status", statuses[s[0]]);
        var a = el("a", undefined, s[1]);
        a.href = "#international-patient-summary-" + s[0];
        li.appendChild(a);
        ol.appendChild(li);
    });
    nav.appendChild(ol);
    article.appendChild(nav);
    var sections = el("div", "international-patient-summary-sections");

    // Allergies: an empty list says why it is empty, and only a confirmed one says none are known.
    var allergies = section("allergies", "Allergies and intolerances", "48765-2", allergyStatus);
    var allergyLabel = allergyStatus === "known" ? "Known allergies" : ALLERGY_WORDS[allergyStatus];
    var aList = el("ul", "allergy-record-list");
    aList.setAttribute("data-status", allergyStatus);
    aList.setAttribute("aria-label", allergyLabel);
    if (allergyStatus === "known") {
        patient.allergies.entries.forEach(function (a) {
            var li = el("li", "allergy-record-list-item");
            // Only what the record holds: a missing fact is left out, never filled in (P65-T2).
            if (a.severity) li.setAttribute("data-severity", a.severity.value);
            if (a.criticality) li.setAttribute("data-criticality", a.criticality.value);
            if (a.verification) li.setAttribute("data-verification-status", a.verification.value);
            [
                ["substance", a.substance],
                ["reaction", a.reaction],
                ["severity", a.severity?.label],
                ["criticality", a.criticality?.label],
                ["verification-status", a.verification?.label],
            ].forEach(function (part) {
                if (!part[1]) return;
                li.appendChild(el("span", "allergy-record-list-item-" + part[0], part[1]));
                li.appendChild(document.createTextNode(" "));
            });
            if (a.updated) {
                var updated = el("time", "allergy-record-list-item-updated", a.updated.label);
                updated.dateTime = a.updated.date;
                li.appendChild(updated);
                li.appendChild(document.createTextNode(" "));
            }
            li.appendChild(code(a.code));
            aList.appendChild(li);
        });
    } else {
        aList.appendChild(el("li", "allergy-record-list-status", allergyLabel));
    }
    allergies.appendChild(aList);
    sections.appendChild(allergies);

    // Medicines.
    var meds = section("medications", "Medication summary", "10160-0", "known");
    var mList = el("ul", "medication-record-list");
    mList.setAttribute("data-status", "known");
    mList.setAttribute("aria-label", "Current medicines");
    patient.medicines.forEach(function (m) {
        var li = el("li", "medication-record-list-item");
        li.setAttribute("data-status", "active");
        var view = el("span", "medication-view");
        var nameSpan = el("span", "medication-view-name");
        m.segments.forEach(function (seg) {
            if (seg.tallMan) nameSpan.appendChild(el("span", "medication-view-tall-man", seg.text));
            else nameSpan.appendChild(document.createTextNode(seg.text));
        });
        view.appendChild(nameSpan);
        [
            ["strength", formatQuantity(m.strength, "mg", locale)],
            ["form", m.form],
            ["route", m.route],
            ["frequency", m.frequency],
        ].forEach(function (part) {
            if (!part[1]) return;
            view.appendChild(document.createTextNode(" "));
            view.appendChild(el("span", "medication-view-" + part[0], part[1]));
        });
        li.appendChild(view);
        li.appendChild(document.createTextNode(" "));
        li.appendChild(el("span", "medication-record-list-item-status", "Active"));
        li.appendChild(document.createTextNode(" "));
        li.appendChild(code(m.code));
        mList.appendChild(li);
    });
    meds.appendChild(mList);
    sections.appendChild(meds);

    // Problems: required, not recorded, with the document's own narrative.
    var problems = section("problems", "Problems", "11450-4", "not-recorded");
    problems.appendChild(el("p", "international-patient-summary-section-status", "Not recorded"));
    var narrative = el("details", "international-patient-summary-section-narrative");
    narrative.open = true;
    narrative.appendChild(el("summary", undefined, "Narrative from the document"));
    narrative.appendChild(el("p", undefined, "No problems were recorded at the last review."));
    problems.appendChild(narrative);
    var pList = el("ul", "problem-record-list");
    pList.setAttribute("data-status", "not-recorded");
    pList.setAttribute("aria-label", "No information about current problems is available");
    pList.appendChild(
        el(
            "li",
            "problem-record-list-status",
            "No information about current problems is available",
        ),
    );
    problems.appendChild(pList);
    sections.appendChild(problems);

    // Results: unavailable in words with a way to try again; only the outcome of a retry is announced.
    var results = section("results", "Results", "30954-2", "unavailable");
    results.appendChild(el("p", "international-patient-summary-section-status", "Unavailable"));
    var body = el("div");
    body.appendChild(
        el(
            "p",
            undefined,
            "The results service did not answer, so results cannot be shown. This does not mean there are none.",
        ),
    );
    var retry = el("button", "button", "Try again");
    retry.type = "button";
    body.appendChild(retry);
    results.appendChild(body);
    var resultsStatus = el("p", "patient-summary-results-status");
    resultsStatus.setAttribute("role", "status");
    results.appendChild(resultsStatus);
    retry.addEventListener("click", function () {
        // One request at a time: a second press asks again instead of adding an answer.
        clearTimeout(request);
        resultsStatus.textContent = "Loading results for " + name;
        request = setTimeout(function () {
            results.setAttribute("data-status", "known");
            // The contents list says what the section says.
            ol.querySelector('li[data-section="results"]').setAttribute("data-status", "known");
            results.querySelector(".international-patient-summary-section-status").remove();
            body.textContent = "";
            var p = el("p", undefined, patient.result);
            p.setAttribute("data-results-for", patient.key);
            body.appendChild(p);
            resultsStatus.textContent = "Results loaded";
        }, 600);
    });
    sections.appendChild(results);

    article.appendChild(sections);
    var details = el("div", "international-patient-summary-details");
    details.appendChild(el("h2", undefined, "About this document"));
    var ddl = el("dl");
    [
        ["Date", "3 November 2026"],
        ["Author", "Example General Practice"],
        ["IPS version", "2.0.1"],
    ].forEach(function (pair) {
        ddl.appendChild(el("dt", undefined, pair[0]));
        ddl.appendChild(el("dd", undefined, pair[1]));
    });
    details.appendChild(ddl);
    article.appendChild(details);
    root.appendChild(article);
}

var key = params.get("patient");
// An address from before the keys (?nhs=…) is treated as unknown too, never as the bare demo default.
if (params.has("nhs") || (key !== null && demoPatient(key) === undefined)) {
    root.appendChild(el("h2", undefined, "No patient record"));
    var p = el("p", "patient-summary-not-found", "This link does not name a patient. ");
    var a = el("a", undefined, "Find a patient");
    a.href = "/find-patient/";
    p.appendChild(a);
    p.appendChild(document.createTextNode(" and choose them from the results."));
    root.appendChild(p);
} else {
    render(demoPatient(key) || DEMO_PATIENTS[0]);
}
