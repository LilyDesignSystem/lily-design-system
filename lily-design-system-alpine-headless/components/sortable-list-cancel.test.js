import { it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

it("only a completed move reorders and emits, even when the button has nested content", async () => {
    await mount("sortable-list");
    const list = document.querySelector("ol");
    const button = list.querySelector('[aria-label="Move Milk down"]');
    const icon = button.appendChild(document.createElement("span"));
    const move = vi.fn();
    list.addEventListener("move", move);
    button.focus();
    icon.addEventListener("click", (event) => event.preventDefault(), { once: true });
    icon.click();
    await tick();
    expect(list.firstElementChild.contains(button)).toBe(true);
    expect(move).not.toHaveBeenCalled();
    icon.click();
    await tick();
    expect(move).toHaveBeenCalledOnce();
    expect(move.mock.calls[0][0].detail).toEqual({ from: 0, to: 1 });
    expect(document.activeElement).toBe(button);
});
