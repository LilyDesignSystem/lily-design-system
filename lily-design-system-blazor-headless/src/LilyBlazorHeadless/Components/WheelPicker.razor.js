// WheelPicker.razor.js — what a Blazor event handler cannot do for the wheel picker (spec/detent-lessons, P26-T10):
// stop the page scrolling for the keys the wheel handles, keep the chosen option centred, tell .NET which way the text
// runs (so ArrowLeft and ArrowRight swap right-to-left), choose what the user scrolls to, and hear a form reset.
// Under static rendering nothing runs this; the component still renders and its keys still work.

import { afterFieldReset, afterFormReset, formOwner } from "../form-reset.js";
import {
    isWheelRtl,
    isWheelTypeaheadKey,
    watchWheelScroll,
    wheelMoveKey,
    wheelClickIndex,
} from "../wheel-picker.js";

export function attach(list, dotnet, state) {
    let current = state;
    const options = () =>
        Array.from(list.querySelectorAll(':scope > [role="option"]'), (el) => ({
            value: el.getAttribute("data-value") ?? "",
            label: el.textContent ?? "",
            disabled: el.getAttribute("aria-disabled") === "true",
        }));
    const selected = () =>
        Array.from(list.querySelectorAll(':scope > [role="option"]')).findIndex(
            (el) => el.getAttribute("aria-selected") === "true",
        );
    // Only the list scrolls, never the page, and instantly. Moving by the distance between the two middles works on either
    // axis and right-to-left.
    const centre = () => {
        const option = list.querySelector(':scope > [role="option"][aria-selected="true"]');
        if (!option) return;
        const box = list.getBoundingClientRect();
        const row = option.getBoundingClientRect();
        if (current.orientation === "horizontal")
            list.scrollLeft += row.left + row.width / 2 - (box.left + box.width / 2);
        else list.scrollTop += row.top + row.height / 2 - (box.top + box.height / 2);
    };
    const restore = () => {
        stopScroll.cancel();
        return dotnet.invokeMethodAsync("OnWheelReset");
    };
    let owner;
    let stopReset;
    function followForm() {
        const hidden = list.parentElement?.querySelector('input[type="hidden"]');
        const next = hidden ?? formOwner(list, current.form);
        if (owner === next) return;
        stopReset?.();
        owner = next;
        stopReset = hidden
            ? afterFieldReset(hidden, restore)
            : next
              ? afterFormReset(next, restore)
              : undefined;
    }
    followForm();
    const onKeydown = (event) => {
        // Blazor delegates keydown to the document. Keep IME and already-handled keys out of that handler.
        if (event.defaultPrevented || event.isComposing || event.keyCode === 229) {
            event.stopPropagation();
            return;
        }
        if (current.disabled || event.altKey || event.ctrlKey || event.metaKey) return;
        const move = wheelMoveKey(event.key, current.orientation, isWheelRtl(list));
        if (!move && !isWheelTypeaheadKey(event)) return;
        // Queue the reset before the delegated key reaches .NET, so the move starts at the initial value.
        if (stopReset?.takeReset()) restore();
        if (move) event.preventDefault();
    };
    const onClick = (event) => {
        if (event.defaultPrevented) event.stopPropagation();
        else if (!current.disabled && wheelClickIndex(event, list) >= 0) stopReset?.takeReset();
    };
    list.addEventListener("keydown", onKeydown);
    list.addEventListener("click", onClick);
    const stopScroll = watchWheelScroll(list, {
        options,
        selected,
        orientation: () => current.orientation,
        disabled: () => current.disabled,
        choose: (index) => dotnet.invokeMethodAsync("OnWheelChoose", index),
        recentre: centre,
    });
    dotnet.invokeMethodAsync("OnWheelDirection", isWheelRtl(list));
    centre();
    return {
        set(next) {
            current = next;
            followForm();
            centre();
        },
        dispose() {
            stopReset?.();
            stopScroll();
            list.removeEventListener("keydown", onKeydown);
            list.removeEventListener("click", onClick);
        },
    };
}
