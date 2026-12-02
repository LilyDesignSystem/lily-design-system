// The page script of the community-visits page (tasks.md P53-T3), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. Each visit is confirmed only by a receipt from the (simulated) server that names that visit's own id: a lost
// acknowledgment, going offline and retrying leave it unconfirmed, and a receipt that arrives late completes only the visit it
// names. A retry resends the same id, so the server keeps one copy. Each visit's provenance is record-provenance-view markup.
(function () {
    "use strict";

    var SYNC_WORDS = {
        saved: ["pending", "Saved on this device, not sent"],
        sent: ["pending", "Sent, no confirmation yet"],
        offline: ["failed", "Not sent: no connection"],
    };
    var visits = [
        {
            id: "visit-1",
            patient: "EXAMPLE, Alexandra",
            observed: "2026-12-01T09:30",
            recorded: "2026-12-01T09:42",
            status: "saved",
        },
        {
            id: "visit-2",
            patient: "JONES, Mary",
            observed: "2026-12-01T11:00",
            recorded: "2026-12-01T11:08",
            status: "saved",
        },
    ];
    var serverCopies = [];
    var held = [];
    var minute = 0;
    var list = document.querySelector(".community-visits-list");
    var status = document.querySelector(".community-visits-status");
    var deliver = document.getElementById("visits-deliver");
    var name = function (v) {
        return "Visit " + v.id.split("-")[1] + ", " + v.patient;
    };
    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }
    function provenance(v) {
        var span = el("span", "record-provenance-view");
        if (v.status !== "confirmed") {
            span.setAttribute("data-sync", SYNC_WORDS[v.status][0]);
            span.appendChild(el("span", "record-provenance-view-sync", SYNC_WORDS[v.status][1]));
            span.appendChild(document.createTextNode(" "));
        }
        span.appendChild(el("span", "record-provenance-view-author", "Nurse K Example (invented)"));
        span.appendChild(document.createTextNode(" "));
        var seen = el(
            "time",
            "record-provenance-view-observed",
            "Seen at " + v.observed.slice(11, 16),
        );
        seen.dateTime = v.observed;
        span.appendChild(seen);
        span.appendChild(document.createTextNode(" "));
        var rec = el(
            "time",
            "record-provenance-view-recorded",
            "Recorded at " + v.recorded.slice(11, 16),
        );
        rec.dateTime = v.recorded;
        span.appendChild(rec);
        return span;
    }
    function render() {
        list.textContent = "";
        visits.forEach(function (v) {
            var li = el("li", "community-visit");
            li.setAttribute("data-visit", v.id);
            li.setAttribute("data-status", v.status);
            li.setAttribute("aria-labelledby", v.id + "-name");
            var h3 = el("h3", undefined, name(v));
            h3.id = v.id + "-name";
            li.appendChild(h3);
            li.appendChild(provenance(v));
            if (v.status === "confirmed") {
                li.appendChild(
                    el(
                        "p",
                        "community-visit-confirmed",
                        "Confirmed by the server at " + v.confirmedAt,
                    ),
                );
            } else {
                li.appendChild(el("p", "community-visit-confirmed", "Not confirmed by the server"));
                var b = el("button", "button");
                b.type = "button";
                b.appendChild(
                    document.createTextNode(v.status === "saved" ? "Send" : "Send again"),
                );
                b.appendChild(el("span", "screen-reader-span", ": " + name(v)));
                b.addEventListener("click", function () {
                    send(v.id);
                });
                li.appendChild(b);
            }
            list.appendChild(li);
        });
        deliver.textContent = "Deliver late confirmations (" + held.length + ")";
        deliver.disabled = held.length === 0;
        document.querySelector(".community-visits-server").textContent =
            "Copies held by the server: " + serverCopies.length;
    }
    function find(id) {
        return visits.filter(function (v) {
            return v.id === id;
        })[0];
    }
    // A receipt completes the visit it names and nothing else; a receipt for a confirmed or unknown visit changes nothing.
    function receive(r) {
        var v = find(r.visitId);
        if (!v || v.status === "confirmed") return;
        v.status = "confirmed";
        v.confirmedAt = r.at;
        status.textContent = name(v) + " confirmed by the server at " + r.at;
    }
    function send(id) {
        var v = find(id);
        if (!document.getElementById("visits-online").checked) {
            v.status = "offline";
            status.textContent = name(v) + ": not sent, no connection";
            return render();
        }
        if (serverCopies.indexOf(id) < 0) serverCopies.push(id);
        v.status = "sent";
        minute += 1;
        var receipt = { visitId: id, at: "10:" + String(minute).padStart(2, "0") };
        var mode = document.getElementById("server-mode").value;
        if (mode === "confirm") receive(receipt);
        else if (mode === "hold") held.push(receipt);
        else status.textContent = name(v) + ": sent, no confirmation yet"; // the acknowledgment is lost on the way back
        render();
    }
    deliver.addEventListener("click", function () {
        var due = held;
        held = [];
        due.forEach(receive);
        render();
    });
    render();
})();
