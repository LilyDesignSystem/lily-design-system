// direction.js — whether an element's computed direction is right-to-left, for components that swap the left and right
// arrows (tasks.md P68-T1).

export function isRtl(element) {
    return element.ownerDocument.defaultView.getComputedStyle(element).direction === "rtl";
}
