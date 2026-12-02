// The page script of the volunteering page (tasks.md P54-T7), in a file so a strict Content Security Policy needs no 'unsafe-inline'.
// Two applicants both see the last place on a shift; the organisation's (simulated) server decides, so the first is confirmed and
// the second is told the place went first, put on the waiting list with their position, and offered a real alternative with
// places left. Open-ended work has no shift. The public preview of a listing never shows the contact's details.
(function () {
    "use strict";

    // The server's truth. Each applicant's panel shows a copy taken when it loaded, which can be out of date.
    var START = [
        {
            id: "pack-6",
            title: "Food bank packing",
            when: "Saturday 6 December, 10:00 to 13:00",
            places: 1,
        },
        {
            id: "pack-13",
            title: "Food bank packing",
            when: "Saturday 13 December, 10:00 to 13:00",
            places: 4,
        },
        { id: "reading", title: "Reading buddy at the library", when: null, places: 3 },
    ];
    var STATE_WORDS = {
        applied: "Applied",
        confirmed: "Confirmed",
        waiting: "On the waiting list",
    };
    var copy = function (list) {
        return list.map(function (r) {
            return { id: r.id, title: r.title, when: r.when, places: r.places };
        });
    };
    var server = copy(START);
    var waiting = {};
    var settled = {};

    function render(panel, roles) {
        var ul = panel.querySelector(".volunteer-roles");
        ul.textContent = "";
        roles.forEach(function (role) {
            var li = document.createElement("li");
            var strong = document.createElement("strong");
            strong.textContent = role.title;
            li.appendChild(strong);
            var places = role.when
                ? ": " + (role.places === 1 ? "1 place left" : role.places + " places left")
                : "";
            li.appendChild(
                document.createTextNode(
                    ", " + (role.when || "open-ended, no shift") + places + " ",
                ),
            );
            var button = document.createElement("button");
            button.type = "button";
            button.className = "button";
            button.disabled = Boolean(settled[panel.dataset.who]);
            button.appendChild(document.createTextNode("Apply"));
            var hidden = document.createElement("span");
            hidden.className = "screen-reader-span";
            hidden.textContent = ": " + role.title + ", " + (role.when || "open-ended");
            button.appendChild(hidden);
            button.addEventListener("click", function () {
                apply(panel, role.id);
            });
            li.appendChild(button);
            ul.appendChild(li);
        });
    }

    function settle(panel, state, words, alternative) {
        settled[panel.dataset.who] = true;
        panel.querySelectorAll(".volunteer-roles button").forEach(function (b) {
            b.disabled = true;
        });
        var out = panel.querySelector(".volunteer-outcome");
        out.setAttribute("data-state", state);
        out.textContent = "";
        var p = document.createElement("p");
        var strong = document.createElement("strong");
        strong.textContent = STATE_WORDS[state] + ".";
        p.appendChild(strong);
        p.appendChild(document.createTextNode(" " + words));
        out.appendChild(p);
        if (alternative) {
            var alt = document.createElement("p");
            alt.className = "volunteer-alternative";
            alt.textContent =
                "Places are still open on " +
                alternative.when +
                ": " +
                alternative.places +
                " left.";
            out.appendChild(alt);
        }
    }

    function apply(panel, roleId) {
        var role = server.filter(function (r) {
            return r.id === roleId;
        })[0];
        if (role.when === null) {
            // Open-ended work: no shift and no place count to win; a coordinator replies.
            return settle(
                panel,
                "applied",
                "Applied for " +
                    role.title +
                    ". A coordinator will contact you within a week; there is no shift to book.",
            );
        }
        // The server decides, whatever the applicant's copy of the list says.
        if (role.places > 0) {
            role.places -= 1;
            return settle(panel, "confirmed", "Confirmed: " + role.title + ", " + role.when + ".");
        }
        var queue = (waiting[roleId] = (waiting[roleId] || []).concat([panel.dataset.who]));
        var alternative = server.filter(function (r) {
            return r.id !== roleId && r.title === role.title && r.places > 0;
        })[0];
        settle(
            panel,
            "waiting",
            "The last place on " +
                role.when +
                " was taken just before you. You are on its waiting list, number " +
                queue.length +
                ".",
            alternative,
        );
    }

    document.querySelectorAll(".volunteer-panel").forEach(function (panel) {
        render(panel, copy(START));
        panel.querySelector(".volunteer-refresh").addEventListener("click", function () {
            render(panel, copy(server));
        });
    });

    document.getElementById("volunteer-publish").addEventListener("click", function () {
        document.querySelector(".volunteer-listing").remove();
        document.getElementById("volunteer-none-waiting").hidden = false;
        document.getElementById("volunteer-published-block").hidden = false;
    });

    document.querySelectorAll("main button[disabled]").forEach(function (b) {
        if (!b.closest(".volunteer-roles")) b.disabled = false;
    });
})();
