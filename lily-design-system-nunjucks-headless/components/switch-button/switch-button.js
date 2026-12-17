// Generated from shared/switch-button-client.js by bin/sync-shared-modules; edit the shared module, never this copy.
// switch-button-client.js: the switch's toggle and its form value, for the catalogs with no framework (Nunjucks, where
// this file is components/switch-button/switch-button.js, and HTML, where it is inlined in switch-button.html) (tasks.md
// P96-T45). Edit shared/, never a copy.
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/switch-button/switch-button.js";
//   autoInit();
//
// A click flips aria-checked, as a native button's Space and Enter do. With a name, the switch holds a hidden
// <input name value> inside the button: it is disabled, so not sent, while the switch is off or the button is disabled, as
// an unchecked checkbox. A form reset puts the switch back to the state it had when this ran, one tick after the reset,
// unless the reset was cancelled. A hidden input keeps its value through a reset, so only the state needs restoring.

const isOn = (button) => button.getAttribute("aria-checked") === "true";

/** Wire one switch. Returns { set(on), dispose() }. */
export function initSwitchButton(button) {
    const field = button.querySelector('input[type="hidden"]');
    const initial = isOn(button);
    const sync = () => {
        if (field) field.disabled = !isOn(button) || button.disabled;
    };
    const set = (on) => {
        button.setAttribute("aria-checked", String(on));
        sync();
    };
    // A disabled button gets no click, so the switch cannot be flipped then.
    const onClick = () => set(!isOn(button));
    const form = field?.form;
    let timer;
    const onReset = (event) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (!event.defaultPrevented) set(initial);
        }, 0);
    };
    // The page may disable the switch, or set its state, itself: the field follows.
    const observer = field ? new MutationObserver(sync) : null;
    observer?.observe(button, { attributes: true, attributeFilter: ["aria-checked", "disabled"] });
    button.addEventListener("click", onClick);
    form?.addEventListener("reset", onReset);
    sync();
    return {
        set,
        dispose() {
            clearTimeout(timer);
            observer?.disconnect();
            button.removeEventListener("click", onClick);
            form?.removeEventListener("reset", onReset);
        },
    };
}

/** Wire every `.switch-button` on the page, once. */
export function autoInit(doc = document) {
    return [...doc.querySelectorAll(".switch-button")].map(initSwitchButton);
}
