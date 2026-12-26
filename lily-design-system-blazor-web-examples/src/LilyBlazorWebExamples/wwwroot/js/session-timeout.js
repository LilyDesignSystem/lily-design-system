// Session timeout on the Blazor dialog-flow page (tasks.md P58-T2, spec/lessons/dhcw-design-system): the HTML app's script as a
// module, which DialogFlow.razor imports and starts once the circuit is interactive. It runs in the browser, not on the server, so
// the countdown is the browser's clock. The clock is Date.now() read once a second, so a test can control it. The session is shown as
// extended only when the (simulated) service says so: a refusal keeps the warning with a reason, and once the session has ended a
// late answer changes nothing. The countdown changes every second; the polite live region speaks only at 60, 30 and 10 seconds
// left, and once for each outcome. The words are this page's; the dialog holds none of its own. All of it is synthetic.
export function start() {
    var SESSION_MS = 120000;
    var WARN_SECONDS = 60;
    var ANNOUNCE_AT = [60, 30, 10];
    var RESPONSES = { accept: [true, 2000], refuse: [false, 2000], late: [true, 90000] };
    var plural = new Intl.PluralRules("en-GB");
    var timeLeft = function (s) {
        if (s >= 60) {
            var m = Math.round(s / 60);
            return (
                "You will be signed out in " +
                m +
                " " +
                (plural.select(m) === "one" ? "minute" : "minutes")
            );
        }
        return (
            "You will be signed out in " +
            s +
            " " +
            (plural.select(s) === "one" ? "second" : "seconds")
        );
    };
    var clockTime = function (ms) {
        return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(ms);
    };
    var $ = function (id) {
        return document.getElementById(id);
    };
    var dialog = $("session-timeout-dialog");
    var warning = dialog.querySelector(".session-timeout-warning");
    var endedBox = dialog.querySelector(".session-timeout-ended");
    var countdown = dialog.querySelector(".session-timeout-countdown");
    var refused = dialog.querySelector(".session-timeout-refused");
    var announcement = dialog.querySelector(".session-timeout-announcement");
    var pageStatus = document.querySelector(".session-timeout-status");
    var stay = $("session-stay");
    var renewal;
    var s = { ends: 0, ended: null, renewing: false, announced: {}, request: 0 };

    function remaining() {
        return Math.max(0, Math.ceil((s.ends - Date.now()) / 1000));
    }
    function draw() {
        var r = remaining();
        countdown.textContent = Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0");
        var open = s.ended !== null || r <= WARN_SECONDS;
        warning.hidden = s.ended !== null;
        endedBox.hidden = s.ended === null;
        // The dialog is named by whichever heading is showing.
        dialog.setAttribute(
            "aria-labelledby",
            s.ended === null ? "session-timeout-title" : "session-timeout-ended-title",
        );
        dialog.setAttribute(
            "aria-describedby",
            s.ended === null ? "session-timeout-message" : "session-timeout-ended-message",
        );
        stay.disabled = s.renewing;
        stay.textContent = s.renewing ? "Asking to extend your session…" : "Stay signed in";
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }
    function startSession() {
        clearTimeout(renewal);
        s.ends = Date.now() + SESSION_MS;
        s.ended = null;
        s.renewing = false;
        s.announced = {};
        s.request += 1;
        refused.hidden = true;
        announcement.textContent = "";
        draw();
    }
    function tick() {
        // Blazor can replace this page without unloading the document. Retire
        // its timers before an old tick can update a later visit's dialog.
        if (!dialog.isConnected) {
            clearInterval(countdownTimer);
            clearTimeout(renewal);
            return;
        }
        if (s.ended !== null) return;
        var r = remaining();
        if (r === 0) {
            // An answer still on its way belongs to a session that has ended.
            s.ended = s.ends;
            s.renewing = false;
            s.request += 1;
            $("session-timeout-ended-message").textContent =
                "Your session ended at " + clockTime(s.ended) + ". Nothing was sent.";
            announcement.textContent = "You have been signed out";
            return draw();
        }
        var due = ANNOUNCE_AT.filter(function (x) {
            return r <= x && !s.announced[x];
        })[0];
        if (due !== undefined && r <= WARN_SECONDS) {
            ANNOUNCE_AT.forEach(function (x) {
                if (x >= due) s.announced[x] = true;
            });
            announcement.textContent = timeLeft(due);
        }
        draw();
    }

    stay.addEventListener("click", function () {
        var asked = (s.request += 1);
        s.renewing = true;
        refused.hidden = true;
        announcement.textContent = "Asking to extend your session…";
        draw();
        var answer = RESPONSES[$("session-response").value];
        renewal = setTimeout(function () {
            if (!dialog.isConnected) return;
            if (asked !== s.request || s.ended !== null) return; // too late: the session ended first
            // The deadline decides, not the tick: a late or throttled tab can run this answer before the tick that says so.
            if (Date.now() >= s.ends) return tick();
            s.renewing = false;
            if (!answer[0]) {
                refused.hidden = false;
                announcement.textContent =
                    "Your session could not be extended. Copy your notes somewhere safe before the time runs out.";
                return draw();
            }
            s.ends = Date.now() + SESSION_MS;
            s.announced = {};
            announcement.textContent = "";
            pageStatus.textContent = "Your session was extended until " + clockTime(s.ends);
            draw();
        }, answer[1]);
    });
    $("session-sign-out").addEventListener("click", function () {
        s.ended = Date.now();
        s.renewing = false;
        s.request += 1;
        $("session-timeout-ended-message").textContent =
            "Your session ended at " + clockTime(s.ended) + ". Nothing was sent.";
        announcement.textContent = "You have been signed out";
        draw();
    });
    $("session-start").addEventListener("click", startSession);
    // The warning ends only by a choice or the clock: Escape does not dismiss it.
    dialog.addEventListener("cancel", function (event) {
        event.preventDefault();
    });

    startSession();
    var countdownTimer = setInterval(tick, 1000);
    document.querySelector(".session-timeout-example").setAttribute("data-session-ready", "");
}
