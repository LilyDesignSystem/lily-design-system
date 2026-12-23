// @vitest-environment jsdom
import { expect, test } from "vitest";
import { attachFieldLink, findFieldControl, newFieldLinkMemory } from "./field-control";
import { attachAutoResize } from "./auto-resize";

test("a detached field resolves only its own control, including punctuation in ids", () => {
    const root = document.createElement("div");
    root.innerHTML = '<span id="other"></span><input id="order[0]:total">';
    expect(findFieldControl(root, "order[0]:total")).toBe(root.lastElementChild);
    expect(findFieldControl(root, "missing")).toBeNull();
    expect(findFieldControl(root, "")).toBeNull();
});

test("removing the field error restores the control's validation and description", () => {
    const root = document.createElement("div");
    root.innerHTML = '<input id="amount" aria-invalid="grammar" aria-describedby="units">';
    const input = root.querySelector("input")!;
    const memory = newFieldLinkMemory();
    const unbind = attachFieldLink(
        root,
        { id: "amount", invalid: true, describedBy: "error" },
        memory,
    );
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe("error units");
    unbind();
    const stop = attachFieldLink(
        root,
        { id: "amount", invalid: false, describedBy: undefined },
        memory,
    );
    expect(input.getAttribute("aria-invalid")).toBe("grammar");
    expect(input.getAttribute("aria-describedby")).toBe("units");
    stop();
});

test("stopping auto-resize restores CSS priority and ignores late callbacks and repeated cleanup", () => {
    const node = document.createElement("textarea");
    node.style.setProperty("height", "4em", "important");
    const resize = attachAutoResize(node);
    expect(node.style.height).not.toBe("4em");
    resize.stop();
    expect(node.style.height).toBe("4em");
    expect(node.style.getPropertyPriority("height")).toBe("important");
    node.style.height = "5em";
    resize.refit();
    resize.stop();
    expect(node.style.height).toBe("5em");
});

test("a server DOM without getRootNode can resolve a field in the owner document", () => {
    const root = document.createElement("div");
    root.innerHTML = '<input id="total">';
    document.body.append(root);
    Object.defineProperty(root, "getRootNode", { value: undefined });
    try {
        expect(findFieldControl(root, "total")).toBe(root.firstElementChild);
    } finally {
        root.remove();
    }
});
