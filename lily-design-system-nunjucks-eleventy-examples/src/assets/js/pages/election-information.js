// The page script of the election-information page (tasks.md P54-T6), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. Where to vote by a typed locality or by location: a denied or unanswered location says so and the typed search
// still works. Polling places are a text list, not a map. The practice ballot says it is practice to the end. A partial count
// names no winner. The buttons are enabled here, so a press before the script runs is never lost without a word.
(function () {
    "use strict";

    var SITES = [
        {
            locality: "Riverside",
            name: "Riverside Library (invented)",
            hours: "07:00 to 22:00",
            languages: "English, Welsh, Polish",
            access: "Step-free; a large-print ballot and a tactile voting device",
            lat: 51.48,
            lon: -3.18,
        },
        {
            locality: "Hillfoot",
            name: "Hillfoot Community Hall (invented)",
            hours: "07:00 to 22:00",
            languages: "English, Welsh",
            access: "Ramp at the side door; seating while you wait",
            lat: 51.52,
            lon: -3.22,
        },
    ];
    var message = document.querySelector(".election-location-message");
    var found = document.getElementById("election-found");
    var query = document.getElementById("locality");

    function show(list) {
        found.textContent = "";
        if (list.length === 0) {
            var none = document.createElement("p");
            none.className = "election-no-sites";
            none.textContent =
                'No polling place found for "' +
                query.value +
                '". Check the spelling, or call 0300 000 0001 (invented).';
            found.appendChild(none);
            return;
        }
        var ul = document.createElement("ul");
        ul.className = "election-sites";
        list.forEach(function (s) {
            var li = document.createElement("li");
            var strong = document.createElement("strong");
            strong.textContent = s.name;
            li.appendChild(strong);
            li.appendChild(
                document.createTextNode(
                    ", " +
                        s.locality +
                        ". Open " +
                        s.hours +
                        ". Help in " +
                        s.languages +
                        ". " +
                        s.access +
                        ".",
                ),
            );
            ul.appendChild(li);
        });
        found.appendChild(ul);
    }

    document.getElementById("election-search").addEventListener("submit", function (event) {
        event.preventDefault();
        var q = query.value.trim().toLowerCase();
        show(
            SITES.filter(function (s) {
                return q.length > 0 && s.locality.toLowerCase().indexOf(q) === 0;
            }),
        );
    });

    document.getElementById("election-use-location").addEventListener("click", function () {
        message.textContent = "Finding your location… You can also type your town or area.";
        if (!("geolocation" in navigator)) {
            message.textContent =
                "This browser cannot share your location. Type your town or area instead.";
            return;
        }
        // A browser may never answer if the person ignores its prompt, so the page stops waiting after six seconds.
        var answered = false;
        var notShared = "Your location was not shared. Type your town or area instead.";
        var giveUp = setTimeout(function () {
            if (!answered) message.textContent = notShared;
        }, 6000);
        navigator.geolocation.getCurrentPosition(
            function (pos) {
                answered = true;
                clearTimeout(giveUp);
                var near = SITES.slice().sort(function (a, b) {
                    return (
                        Math.hypot(a.lat - pos.coords.latitude, a.lon - pos.coords.longitude) -
                        Math.hypot(b.lat - pos.coords.latitude, b.lon - pos.coords.longitude)
                    );
                });
                show(near.slice(0, 1));
                message.textContent = "Showing the polling place nearest your location.";
            },
            function () {
                answered = true;
                clearTimeout(giveUp);
                message.textContent = notShared;
            },
            { timeout: 5000 },
        );
    });

    // Practice ballot: nothing is recorded or sent.
    var practice = document.getElementById("election-practice-form");
    practice.addEventListener("submit", function (event) {
        event.preventDefault();
        var chosen = practice.querySelector('input[name="practice"]:checked');
        if (!chosen) return;
        var done = document.querySelector(".election-practice-done");
        done.textContent =
            "Practice finished: you chose " +
            chosen.value +
            ". This was practice. Nothing was recorded or sent, and you have not voted.";
        practice.hidden = true;
        done.hidden = false;
    });

    // The declared result names its winner; the partial count above names none.
    var declare = document.getElementById("election-declare");
    declare.addEventListener("click", function () {
        var results = document.querySelector(".election-results");
        results.setAttribute("data-declared", "");
        results.querySelector(".election-publication").textContent =
            "Declared by the returning officer (invented). This is the official result.";
        var tallies = [
            ["A Candidate (invented)", 10120],
            ["B Candidate (invented)", 10890],
        ];
        var leader = tallies.slice().sort(function (a, b) {
            return b[1] - a[1];
        })[0];
        var body = document.getElementById("election-tallies");
        body.textContent = "";
        tallies.forEach(function (t) {
            var tr = document.createElement("tr");
            var th = document.createElement("th");
            th.scope = "row";
            th.textContent = t[0];
            if (t === leader) {
                var won = document.createElement("span");
                won.className = "election-winner";
                won.textContent = ", elected";
                th.appendChild(won);
            }
            var td = document.createElement("td");
            td.textContent = t[1].toLocaleString("en-GB");
            tr.appendChild(th);
            tr.appendChild(td);
            body.appendChild(tr);
        });
        declare.remove();
    });

    document.querySelectorAll("main button[disabled]").forEach(function (b) {
        b.disabled = false;
    });
})();
