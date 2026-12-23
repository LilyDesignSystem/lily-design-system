import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component, type Snippet } from "svelte";
import { test, expect } from "vitest";
import MockupBrowser from "./MockupBrowser/MockupBrowser.svelte";
import MockupLaptop from "./MockupLaptop/MockupLaptop.svelte";
import MockupPhoneLandscape from "./MockupPhoneLandscape/MockupPhoneLandscape.svelte";
import MockupPhonePortrait from "./MockupPhonePortrait/MockupPhonePortrait.svelte";
import MockupShell from "./MockupShell/MockupShell.svelte";
import MockupTabletLandscape from "./MockupTabletLandscape/MockupTabletLandscape.svelte";
import MockupTabletPortrait from "./MockupTabletPortrait/MockupTabletPortrait.svelte";
import MockupWatch from "./MockupWatch/MockupWatch.svelte";
import MockupWindow from "./MockupWindow/MockupWindow.svelte";

type Preview = Component<{
    label: string;
    children: Snippet;
    "aria-label"?: string;
    "aria-labelledby"?: string;
}>;
const children = createRawSnippet(() => ({ render: () => "<span>Preview</span>" }));
test.each(
    Object.entries<Preview>({
        MockupBrowser,
        MockupLaptop,
        MockupPhoneLandscape,
        MockupPhonePortrait,
        MockupShell,
        MockupTabletLandscape,
        MockupTabletPortrait,
        MockupWatch,
        MockupWindow,
    }),
)("%s preserves a useful image name when a forwarded label is cleared", async (_, Subject) => {
    const { getByRole, rerender } = render(Subject, {
        props: { label: "Search results", "aria-label": "Local libraries", children },
    });
    const image = getByRole("img", { name: "Local libraries" });
    await rerender({ "aria-label": "   " });
    expect(getByRole("img", { name: "Search results" })).toBe(image);
    await rerender({ label: "   ", "aria-labelledby": "caption" });
    expect(image.hasAttribute("aria-label")).toBe(false);
    expect(image.getAttribute("aria-labelledby")).toBe("caption");
});
