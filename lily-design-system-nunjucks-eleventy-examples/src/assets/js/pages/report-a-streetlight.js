// The page script of the report-a-streetlight page (tasks.md P54-T4), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. A postal address or a written landmark, an error summary that takes focus, check your answers with what the
// public sees and what the council receives, and a receipt only once the (simulated) service accepts the report. The case's
// timeline shows a transfer and the resident's reply that the repair did not work, which reopens it. A failed confirmation email
// leaves the case open, and the public view never shows the resident's name or contact details. Text is set with textContent.
(function () {
    "use strict";

    var PROBLEMS = {
        out: "The light is out",
        "day-on": "The light is on during the day",
        damaged: "The column is damaged",
    };
    var $ = function (id) {
        return document.getElementById(id);
    };
    var value = function (id) {
        return $(id).value.trim();
    };
    var location = function () {
        return (
            [value("street"), value("town")].filter(Boolean).join(", ") ||
            "Near: " + value("landmark")
        );
    };
    function step(name) {
        ["report", "check", "case"].forEach(function (s) {
            if ($("step-" + s)) $("step-" + s).hidden = s !== name;
        });
        $("step-" + name)
            .querySelector(".step-heading")
            .focus();
    }
    function fieldError(field, message) {
        var span = $(field + "-error");
        var input = $(field);
        span.hidden = !message;
        span.textContent = message || "";
        if (message) {
            input.setAttribute("aria-invalid", "true");
            input.setAttribute("aria-describedby", field + "-error");
        } else {
            input.removeAttribute("aria-invalid");
            input.removeAttribute("aria-describedby");
        }
    }

    $("report-form").addEventListener("submit", function (event) {
        event.preventDefault();
        var errors = [];
        if (!value("street") && !value("landmark"))
            errors.push([
                "street",
                "Enter a street address, or describe a landmark near the light",
            ]);
        if (!$("problem").value) errors.push(["problem", "Choose what is wrong with the light"]);
        if (value("email") && value("email").indexOf("@") < 0)
            errors.push([
                "email",
                "Enter an email address in the correct format, like name@example.com",
            ]);
        ["street", "problem", "email"].forEach(function (f) {
            var e = errors.filter(function (x) {
                return x[0] === f;
            })[0];
            fieldError(f, e && e[1]);
        });
        var summary = $("report-error-summary");
        var list = summary.querySelector("ul");
        list.textContent = "";
        errors.forEach(function (e) {
            var li = document.createElement("li");
            var a = document.createElement("a");
            a.href = "#" + e[0];
            a.textContent = e[1];
            li.appendChild(a);
            list.appendChild(li);
        });
        summary.hidden = errors.length === 0;
        if (errors.length) return summary.focus();
        document.querySelectorAll('[data-show="location"]').forEach(function (d) {
            d.textContent = location();
        });
        document.querySelectorAll('[data-show="problem"]').forEach(function (d) {
            d.textContent = PROBLEMS[$("problem").value];
        });
        document.querySelector('[data-show="name"]').textContent = value("name") || "Not given";
        document.querySelector('[data-show="email"]').textContent =
            value("email") || "Not given: no receipt by email";
        step("check");
    });

    $("report-change").addEventListener("click", function () {
        step("report");
    });

    var timeline;
    var stamp = function (iso) {
        return new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "UTC",
        }).format(new Date(iso + "Z"));
    };
    function event(at, words) {
        var li = document.createElement("li");
        var t = document.createElement("time");
        t.dateTime = at;
        t.textContent = stamp(at);
        li.appendChild(t);
        li.appendChild(document.createTextNode(" " + words));
        timeline.appendChild(li);
    }
    function setOpen(open) {
        document.querySelector(".report-status").textContent = open ? "Open" : "Marked repaired";
        $("case-not-fixed").hidden = open;
    }

    $("report-send").addEventListener("click", function () {
        var error = $("submit-error");
        if (!$("service-accepts").checked) {
            // Nothing was received, so there is no reference and no receipt.
            error.textContent =
                "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented).";
            error.hidden = false;
            return error.focus();
        }
        error.hidden = true;
        // The receipt and the case are put on the page now, and only now.
        var section = document.importNode($("case-template").content, true).firstElementChild;
        $("step-check").after(section);
        wireCase();
        timeline = document.querySelector(".timeline-list");
        $("step-check").hidden = true;
        var email = value("email");
        document.querySelector(".report-email").textContent = !email
            ? "No email given, so no email was sent. Keep your reference."
            : $("email-works").checked
              ? "A copy was sent to " + email + "."
              : "We could not send the email. Your report is still open; keep your reference.";
        document.querySelector(".report-case-summary").textContent =
            "Location: " + location() + ". Problem: " + PROBLEMS[$("problem").value] + ".";
        timeline.textContent = "";
        event("2026-12-01T09:12", "Reported by a resident");
        setOpen(true);
        step("case");
    });

    function wireCase() {
        // The resident's name and email are put on the page only in the council's view, and taken off again in the public's.
        $("audience").addEventListener("change", function () {
            var caseView = document.querySelector(".report-case");
            caseView.setAttribute("data-audience", $("audience").value);
            var old = caseView.querySelector(".report-private");
            if (old) old.remove();
            if ($("audience").value !== "council") return;
            var p = document.createElement("p");
            p.className = "report-private";
            var email = value("email");
            p.textContent =
                "Reported by " +
                (value("name") || "a resident who gave no name") +
                (email ? ", " + email : "");
            caseView.querySelector(".report-case-summary").after(p);
        });
        $("case-transfer").addEventListener("click", function () {
            event(
                "2026-12-02T08:30",
                "Transferred from the Highways office to the street lighting contractor (invented)",
            );
        });
        $("case-repaired").addEventListener("click", function () {
            event("2026-12-04T15:00", "Contractor marked it repaired");
            setOpen(false);
        });
        $("case-not-fixed").addEventListener("click", function () {
            event(
                "2026-12-05T19:40",
                "Resident replied: the light is still not working. Reopened.",
            );
            setOpen(true);
        });
    }

    document.querySelector("#report-form button[disabled]").disabled = false;
})();
