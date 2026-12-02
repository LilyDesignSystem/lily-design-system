// The page script of the handover page (spec/healthcare-ui item 9, P27-T9; the audit of 2026-11-25, finding 3), in a file so a
// strict Content Security Policy needs no 'unsafe-inline'. It sends nothing, and says so. A draft belongs to its patient and is
// never cleared by rehearsing. The fieldset is switched on here, once the script runs.
(function () {
    "use strict";

    var PATIENTS = ["Example, Alex (born 3 Feb 1949)", "Example, Alexis (born 3 Feb 1979)"];
    var PARTS = ["situation", "background", "assessment", "recommendation"];
    var drafts = PATIENTS.map(function () {
        return {};
    });
    var patient = 0;
    var form = document.getElementById("handover-form");
    var select = document.getElementById("sbar-patient");
    var status = document.querySelector(".handover-rehearsed");
    var forLine = document.querySelector(".handover-patient");

    PARTS.forEach(function (part) {
        var field = document.getElementById("sbar-" + part);
        field.addEventListener("input", function () {
            drafts[patient][part] = field.value;
        });
    });

    select.addEventListener("change", function () {
        patient = Number(select.value);
        status.textContent = "";
        forLine.textContent = "This handover is for: " + PATIENTS[patient];
        PARTS.forEach(function (part) {
            document.getElementById("sbar-" + part).value = drafts[patient][part] || "";
        });
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        status.textContent =
            "Rehearsal only. Nothing was sent, and the text is still here, under " +
            PATIENTS[patient] +
            ".";
    });

    form.querySelector("fieldset").disabled = false;
})();
