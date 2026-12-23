import { render } from "@testing-library/svelte";
import { test, expect } from "vitest";
import NetPromoterScoreView from "./NetPromoterScoreView/NetPromoterScoreView.svelte";
import RedAmberGreenView from "./RedAmberGreenView/RedAmberGreenView.svelte";
import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView/RedOrangeYellowGreenBlueView.svelte";
for (const [name, View] of Object.entries({
    NetPromoterScoreView,
    RedAmberGreenView,
    RedOrangeYellowGreenBlueView,
})) {
    test(name + " adds a separator only when there is a spoken prefix", async () => {
        const { container, rerender } = render<typeof View>(View, {
            props: { label: "  ", value: "7" },
        });
        expect(container.querySelector(".screen-reader-span")).toBeNull();
        expect(container.textContent).toBe("7");
        await rerender({ label: "Score" });
        expect(container.textContent).toBe("Score\u00a07");
    });
}
