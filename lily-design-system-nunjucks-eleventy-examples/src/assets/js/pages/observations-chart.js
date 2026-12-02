// The page script of the observations-chart page (spec/healthcare-ui item 9, P27-T9; P61-T1; P61-T3), in a file so a strict Content
// Security Policy needs no 'unsafe-inline'. One list of readings drives the headline, the chart, its name and the table. The time
// axis is elapsed time over a fixed period, so a revealed reading moves nothing already plotted. A dictated reading reaches the
// chart only on Confirm, as exactly one reading with the reviewed value; the score is shown, never computed here.
(function () {
    "use strict";

    var ALL = [
        {
            time: "06:00",
            rate: 18,
            code: "N",
            score: 0,
            band: "low",
            bandWords: "Low",
            escalation: "Routine monitoring",
        },
        {
            time: "07:00",
            rate: 19,
            code: "N",
            score: 0,
            band: "low",
            bandWords: "Low",
            escalation: "Routine monitoring",
        },
        {
            time: "10:00",
            rate: 20,
            code: "N",
            score: 0,
            band: "low",
            bandWords: "Low",
            escalation: "Routine monitoring",
        },
        {
            time: "14:00",
            rate: 23,
            code: "H",
            flag: "High",
            score: 2,
            band: "low",
            bandWords: "Low",
            escalation: "Ward-based response",
        },
        {
            time: "18:00",
            rate: 26,
            code: "H",
            flag: "High",
            score: 5,
            band: "medium",
            bandWords: "Medium",
            escalation: "Urgent ward-based response",
        },
        {
            time: "22:00",
            rate: 16,
            code: "N",
            score: 1,
            band: "low",
            bandWords: "Low",
            escalation: "Ward-based response",
        },
    ];
    var DICTATED_AT = "19:00";
    var NBSP = "\xa0";
    var shown = 5;
    var added = [];
    var minutes = function (t) {
        var p = t.split(":");
        return Number(p[0]) * 60 + Number(p[1]);
    };
    var toX = function (t) {
        return 20 + ((minutes(t) - minutes("06:00")) / (minutes("22:00") - minutes("06:00"))) * 180;
    };
    var toY = function (r) {
        return 100 - (r - 5) * 1.8;
    };
    var SVG = "http://www.w3.org/2000/svg";
    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }
    function readings() {
        return ALL.slice(0, shown)
            .concat(added)
            .sort(function (a, b) {
                return minutes(a.time) - minutes(b.time);
            });
    }

    function render() {
        var list = readings();
        var first = list[0];
        var latest = list[list.length - 1];
        // The headline: the latest reading as an ObservationView, its flag in words.
        var head = document.querySelector(".observations-chart-latest");
        head.textContent = "Latest, ";
        var t = el("time", undefined, latest.time);
        t.dateTime = latest.time;
        head.appendChild(t);
        head.appendChild(document.createTextNode(": "));
        var view = el("span", "observation-view");
        view.setAttribute("data-interpretation", latest.code);
        view.setAttribute("data-status", "final");
        view.appendChild(el("span", "screen-reader-span", "Respiration rate "));
        view.appendChild(el("span", "observation-view-value", String(latest.rate)));
        view.appendChild(document.createTextNode(NBSP));
        view.appendChild(el("span", "observation-view-unit", "breaths/min"));
        if (latest.flag) {
            view.appendChild(document.createTextNode(" "));
            view.appendChild(el("span", "observation-view-flag", latest.flag));
        }
        view.appendChild(document.createTextNode(" "));
        view.appendChild(el("span", "observation-view-range", "12–20"));
        head.appendChild(view);
        // The score is the host's; a reading added here has none until the host computes one.
        var score = document.querySelector(".observations-chart-score");
        score.textContent = "";
        if (latest.score !== undefined) {
            var ews = el("span", "early-warning-score-view");
            ews.setAttribute("data-band", latest.band);
            ews.appendChild(el("span", "early-warning-score-view-system", "NEWS2"));
            ews.appendChild(document.createTextNode(" "));
            ews.appendChild(el("span", "early-warning-score-view-score", String(latest.score)));
            ews.appendChild(document.createTextNode(" "));
            ews.appendChild(el("span", "early-warning-score-view-band", latest.bandWords));
            ews.appendChild(document.createTextNode(" "));
            ews.appendChild(el("span", "early-warning-score-view-escalation", latest.escalation));
            score.appendChild(ews);
        } else {
            score.appendChild(
                el(
                    "span",
                    "observations-chart-unscored",
                    "NEWS2: not yet scored for the " + latest.time + " reading",
                ),
            );
        }
        // The chart, its name and its table.
        document
            .querySelector(".line-chart-graphic")
            .setAttribute(
                "aria-label",
                "Respiration rate, " +
                    first.rate +
                    " breaths per minute at " +
                    first.time +
                    ", " +
                    latest.rate +
                    " at " +
                    latest.time,
            );
        var svg = document.querySelector(".line-chart svg");
        svg.textContent = "";
        var line = document.createElementNS(SVG, "polyline");
        line.setAttribute(
            "points",
            list
                .map(function (r) {
                    return toX(r.time) + "," + toY(r.rate);
                })
                .join(" "),
        );
        line.setAttribute("fill", "none");
        line.setAttribute("stroke", "currentColor");
        line.setAttribute("stroke-width", "2");
        svg.appendChild(line);
        list.forEach(function (r) {
            var c = document.createElementNS(SVG, "circle");
            c.setAttribute("cx", String(toX(r.time)));
            c.setAttribute("cy", String(toY(r.rate)));
            c.setAttribute("r", "2.5");
            c.setAttribute("fill", "currentColor");
            c.setAttribute("data-time", r.time);
            svg.appendChild(c);
        });
        var body = document.querySelector(".line-chart-data-table tbody");
        body.textContent = "";
        list.forEach(function (r) {
            var tr = el("tr");
            var th = el("th");
            th.scope = "row";
            var time = el("time", undefined, r.time);
            time.dateTime = r.time;
            th.appendChild(time);
            tr.appendChild(th);
            tr.appendChild(el("td", undefined, String(r.rate)));
            tr.appendChild(el("td", undefined, r.flag || "None"));
            body.appendChild(tr);
        });
        document.getElementById("show-22").disabled = shown === ALL.length;
    }

    // Reviewing a dictated reading: choosing fills the field, which the person can correct; nothing changes until Confirm.
    var rate = document.getElementById("dictated-rate");
    var error = document.getElementById("dictated-rate-error");
    var status = document.querySelector(".dictated-reading-status");
    var confirm = document.getElementById("dictated-confirm");
    var radios = Array.prototype.slice.call(
        document.querySelectorAll('input[name="dictated-candidate"]'),
    );
    function reviewed() {
        var v = rate.value.trim();
        return /^\d{1,3}$/.test(v) ? Number(v) : undefined;
    }
    function setError(message) {
        error.hidden = !message;
        error.textContent = message || "";
        if (message) {
            rate.setAttribute("aria-invalid", "true");
            rate.setAttribute("aria-describedby", "dictated-rate-error");
        } else {
            rate.removeAttribute("aria-invalid");
            rate.removeAttribute("aria-describedby");
        }
    }
    function syncDraft() {
        var r = reviewed();
        confirm.textContent =
            r === undefined
                ? "Confirm the reading"
                : "Confirm " + r + " breaths/min at " + DICTATED_AT;
        radios.forEach(function (radio) {
            radio.checked = radio.value === rate.value;
        });
    }
    radios.forEach(function (radio) {
        radio.addEventListener("change", function () {
            rate.value = radio.value;
            setError("");
            syncDraft();
        });
    });
    rate.addEventListener("input", syncDraft);
    document.getElementById("dictated-cancel").addEventListener("click", function () {
        rate.value = "";
        setError("");
        syncDraft();
        status.textContent = "Dictated reading discarded; the chart is unchanged";
    });
    confirm.addEventListener("click", function () {
        var value = reviewed();
        if (value === undefined || value < 1) {
            setError(
                "Choose what was said, or type the rate as a whole number of breaths per minute",
            );
            status.textContent = "";
            rate.focus();
            return;
        }
        var high = value > 20;
        var low = value < 12;
        added.push({
            time: DICTATED_AT,
            rate: value,
            code: high ? "H" : low ? "L" : "N",
            flag: high ? "High" : low ? "Low" : undefined,
        });
        status.textContent = "Added " + value + " breaths/min at " + DICTATED_AT;
        rate.value = "";
        setError("");
        syncDraft();
        render();
    });
    document.getElementById("show-22").addEventListener("click", function () {
        shown = ALL.length;
        render();
    });

    render();
    confirm.disabled = false;
    document.getElementById("dictated-cancel").disabled = false;
})();
