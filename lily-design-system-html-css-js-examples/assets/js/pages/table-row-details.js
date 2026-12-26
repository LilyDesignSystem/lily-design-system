// The page script of table-row-details.html (tasks.md P100-T10), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. Each button opens or closes the row it names; focus stays on the button.
(function () {
    "use strict";

    document.querySelectorAll("button[aria-controls]").forEach(function (button) {
        button.addEventListener("click", function () {
            var open = button.getAttribute("aria-expanded") !== "true";
            button.setAttribute("aria-expanded", String(open));
            document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
        });
    });
})();
