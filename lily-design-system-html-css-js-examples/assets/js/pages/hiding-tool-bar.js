// The page script of hiding-tool-bar.html (tasks.md P92-T4), in a file so a strict Content Security Policy needs no
// 'unsafe-inline'. The script only says which way the page is moving; the stylesheet decides whether the bar may hide.
(() => {
    "use strict";

    const bar = document.querySelector(".hiding-tool-bar");
    let last = window.scrollY;
    new ResizeObserver(() => {
        document.documentElement.style.setProperty(
            "--lily-fixed-bar-block-end",
            bar.offsetHeight + "px",
        );
    }).observe(bar);
    window.addEventListener(
        "scroll",
        () => {
            const now = Math.max(0, window.scrollY); // Safari goes below 0 as it bounces
            if (Math.abs(now - last) < 8) return;
            bar.toggleAttribute("data-away", now > last);
            last = now;
        },
        { passive: true },
    );

    // The toolbar's own keys (WAI-ARIA APG): one tab stop, arrows that wrap and follow the writing direction, Home and End.
    const buttons = [...bar.querySelectorAll("button")];
    bar.addEventListener("keydown", (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const at = buttons.indexOf(event.target);
        const step = getComputedStyle(bar).direction === "rtl" ? -1 : 1;
        const to = {
            ArrowRight: at + step,
            ArrowLeft: at - step,
            Home: 0,
            End: buttons.length - 1,
        }[event.key];
        if (at < 0 || to === undefined) return;
        event.preventDefault();
        const next = buttons[(to + buttons.length) % buttons.length];
        for (const button of buttons) button.tabIndex = button === next ? 0 : -1;
        next.focus();
    });
})();
