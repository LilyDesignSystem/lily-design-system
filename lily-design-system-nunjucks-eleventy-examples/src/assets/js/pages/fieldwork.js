// The page script of the fieldwork page (tasks.md P54-T5), in a file so a strict Content Security Policy needs no 'unsafe-inline'.
// North's census revision changes its denominator to 125, with the revision date beside it, and its share to 64%; the share is
// computed here from the numerator and the denominator, never typed.
(function () {
    "use strict";

    var pct = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 0 });
    var box = document.getElementById("fieldwork-revised");
    box.addEventListener("change", function () {
        var households = box.checked ? 125 : 100;
        var share = pct.format(80 / households);
        var cell = document.querySelector(".fieldwork-north-households");
        cell.textContent = String(households);
        if (box.checked) {
            cell.appendChild(document.createElement("br"));
            var note = document.createElement("span");
            note.className = "fieldwork-revised";
            note.textContent = "Revised 20 November 2026";
            cell.appendChild(note);
        }
        document.querySelector(".fieldwork-north-share").textContent = share;
        document.querySelector(".fieldwork-north").textContent = "North: " + share;
    });
    box.disabled = false;
})();
