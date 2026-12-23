import { fireEvent, render, screen } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import { expect, test, vi } from "vitest";
import Banner from "./Banner/Banner.svelte";
import MedicalBanner from "./MedicalBanner/MedicalBanner.svelte";
import StickyPromoBanner from "./StickyPromoBanner/StickyPromoBanner.svelte";

const content = {
    label: "Service updates",
    children: createRawSnippet(() => ({ render: () => "<p>Service restored.</p>" })),
};

for (const [name, Subject] of [
    ["Banner", Banner],
    ["MedicalBanner", MedicalBanner],
] as const) {
    test(`${name} waits for a translated close label before offering dismissal`, async () => {
        const { rerender } = render(Subject, {
            props: { ...content, dismissible: true, closeLabel: "  " },
        });
        expect(screen.queryByRole("button")).toBeNull();
        await rerender({ closeLabel: "Fermer" });
        expect(screen.getByRole("button", { name: "Fermer" }).getAttribute("type")).toBe("button");
    });

    test(`${name} closes only once and only when visible and enabled`, async () => {
        const onclose = vi.fn();
        const { rerender } = render(Subject, {
            props: {
                ...content,
                onclose,
                dismissible: true,
                closeLabel: "Dismiss",
                "aria-disabled": "true",
            },
        });
        const button = screen.getByRole("button");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        await fireEvent.click(button);
        expect(onclose).not.toHaveBeenCalled();
        await rerender({ "aria-disabled": false, hidden: true });
        await fireEvent.click(button);
        expect(onclose).not.toHaveBeenCalled();
        await rerender({ hidden: false });
        button.click();
        button.click();
        await tick();
        expect(onclose).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole("region")).toBeNull();
    });
}
test("a promotional banner only allows dismissal with a name and while open and available", async () => {
    const ondismiss = vi.fn();
    const { rerender } = render(StickyPromoBanner, {
        props: { ...content, ondismiss, dismissLabel: "  " },
    });
    expect(screen.queryByRole("button")).toBeNull();
    await rerender({ dismissLabel: "Dismiss", "aria-disabled": true });
    const button = screen.getByRole("button", { name: "Dismiss" });
    await fireEvent.click(button);
    await rerender({ "aria-disabled": false, open: false, hidden: false });
    expect(screen.queryByRole("complementary")).toBeNull();
    await fireEvent.click(button);
    expect(ondismiss).not.toHaveBeenCalled();
    await rerender({ open: true });
    await fireEvent.click(button);
    expect(ondismiss).toHaveBeenCalledTimes(1);
});
