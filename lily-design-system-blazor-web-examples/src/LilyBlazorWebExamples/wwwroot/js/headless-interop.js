// Roving tabindex keyboard navigation for TabBar, MenuBar, ToolBar
window.headlessInterop = {
    initRovingTabindex: function (containerEl) {
        if (!containerEl) return;
        const buttons = containerEl.querySelectorAll('[role="tab"], [role="menuitem"], button');
        if (buttons.length === 0) return;

        containerEl.addEventListener("keydown", function (e) {
            const items = Array.from(
                containerEl.querySelectorAll('[role="tab"], [role="menuitem"], button'),
            );
            const current = items.indexOf(document.activeElement);
            if (current === -1) return;

            let next = -1;
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                next = (current + 1) % items.length;
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                next = (current - 1 + items.length) % items.length;
            } else if (e.key === "Home") {
                next = 0;
            } else if (e.key === "End") {
                next = items.length - 1;
            }

            if (next !== -1) {
                e.preventDefault();
                items.forEach((item) => item.setAttribute("tabindex", "-1"));
                items[next].setAttribute("tabindex", "0");
                items[next].focus();
            }
        });
    },

    // Single-page wizard focus management (book-an-appointment, plan
    // P6-T3). Looks the target up by id at call time rather than caching
    // an ElementReference, so a step transition that swaps the underlying
    // DOM node (a new heading, a new error summary) is always focused
    // correctly instead of risking a stale reference.
    // A tree whose items are links (the tree-nav page, tasks.md P70-T2): a click on the item itself, which Enter and Space
    // make, follows the item's own link. A click on the link, or on anything else in the item, is left alone.
    followTreeItemLinks: function (id) {
        var tree = document.getElementById(id);
        if (!tree) return;
        tree.addEventListener("click", function (e) {
            if (!e.target.matches || !e.target.matches("[role='treeitem']")) return;
            var link = e.target.querySelector(":scope > .tree-link");
            if (link) link.click();
        });
    },

    focusById: function (id) {
        var el = document.getElementById(id);
        if (el) el.focus();
    },

    // Today's date, yyyy-mm-dd, where the person is: not the server's date, and not the date in UTC.
    localToday: function () {
        const now = new Date();
        const two = (n) => String(n).padStart(2, "0");
        return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
    },

    // A file the page made, handed to the browser to save (the composed pages' CSV downloads).
    download: function (name, type, text) {
        var url = URL.createObjectURL(new Blob([text], { type: type }));
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        URL.revokeObjectURL(url);
    },

    // The browser's location for a page that offers "Use my location": {state: "ok", lat, lon}, or {state: "none"} when the browser
    // cannot share it, or {state: "denied"} when it was refused, failed or not answered within six seconds.
    locate: function () {
        return new Promise(function (resolve) {
            if (!("geolocation" in navigator)) return resolve({ state: "none" });
            var done = false;
            var finish = function (value) {
                if (done) return;
                done = true;
                clearTimeout(giveUp);
                resolve(value);
            };
            var giveUp = setTimeout(function () {
                finish({ state: "denied" });
            }, 6000);
            navigator.geolocation.getCurrentPosition(
                function (pos) {
                    finish({ state: "ok", lat: pos.coords.latitude, lon: pos.coords.longitude });
                },
                function () {
                    finish({ state: "denied" });
                },
                { timeout: 5000 },
            );
        });
    },

    // A checkbox's mixed state ("some selected") is a property only script can set.
    setIndeterminate: function (id, on) {
        var el = document.getElementById(id);
        if (el) el.indeterminate = on;
    },

    // A native modal <dialog>: the page behind is inert, Tab stays inside, and on close the browser returns focus to the opener.
    showModal: function (id) {
        var el = document.getElementById(id);
        if (el && !el.open) el.showModal();
    },
    closeDialog: function (id) {
        var el = document.getElementById(id);
        if (el && el.open) el.close();
    },
};

// WCAG 1.4.13 (tasks.md P65-T19): a hovered [data-escape-dismiss] hears Escape even when focus is elsewhere, as a keydown of
// its own, which its Blazor @onkeydown handles.
document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !e.isTrusted) return;
    document.querySelectorAll("[data-escape-dismiss]:hover").forEach(function (el) {
        if (!el.contains(e.target))
            el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
});
