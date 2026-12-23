import { act, render, screen } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import Progress from "./Progress";
import ProgressBar from "./ProgressBar";
import ProgressCircle from "./ProgressCircle";
import CharacterCounter from "./CharacterCounter";
import Figure from "./Figure";
import Meter from "./Meter";
import FiveFaceRatingView from "./FiveFaceRatingView";
import NetPromoterScoreView from "./NetPromoterScoreView";
import RedAmberGreenView from "./RedAmberGreenView";
import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView";
for (const [name, View] of Object.entries({
    NetPromoterScoreView,
    RedAmberGreenView,
    RedOrangeYellowGreenBlueView,
})) {
    test(name + " avoids a spacer when the spoken prefix is blank", () => {
        const { container, rerender } = render(
            <View
                label=" "
                value="7"
            />,
        );
        expect(container.querySelector(".screen-reader-span")).toBeNull();
        expect(container.textContent).toBe("7");
        rerender(
            <View
                label="Score"
                value="7"
            />,
        );
        expect(container.textContent).toBe("Score\u00a07");
    });
}

for (const [name, Indicator] of Object.entries({ ProgressBar, ProgressCircle })) {
    test(name + " omits invalid ARIA numbers and recovers to a value of zero", () => {
        const { rerender } = render(
            <Indicator
                label="Items"
                min={-Infinity}
                max={Infinity}
                value={NaN}
            />,
        );
        const bar = screen.getByRole("progressbar");
        for (const key of ["min", "max", "now"])
            expect(bar.hasAttribute("aria-value" + key)).toBe(false);
        rerender(
            <Indicator
                label="Items"
                min={-1}
                max={1}
                value={0}
            />,
        );
        expect(bar.getAttribute("aria-valuenow")).toBe("0");
        expect(bar.getAttribute("aria-valuemin")).toBe("-1");
        expect(bar.getAttribute("aria-valuemax")).toBe("1");
    });
}
for (const [name, View] of Object.entries({
    Progress,
    ProgressBar,
    ProgressCircle,
    Meter,
    Figure,
})) {
    test(name + " keeps its name across blank forwarded attributes", () => {
        const { container, rerender } = render(
            <View
                label="Files"
                value={4}
                aria-label=" "
            />,
        );
        expect(container.firstElementChild?.getAttribute("aria-label")).toBe("Files");
        rerender(
            <View
                label="Files"
                value={4}
                aria-label="Uploaded"
            />,
        );
        expect(container.firstElementChild?.getAttribute("aria-label")).toBe("Uploaded");
    });
}
test("a face rating uses the translated choice when its label is blank", () => {
    const labels = ["Bad", "Poor", "Fair", "Good", "Great"];
    const { rerender } = render(
        <FiveFaceRatingView
            label="  "
            labels={labels}
            value={3}
        />,
    );
    expect(screen.getByRole("img", { name: "Fair" })).toBeTruthy();
    rerender(
        <FiveFaceRatingView
            label="  "
            labels={labels}
            value={5}
        />,
    );
    expect(screen.getByRole("img", { name: "Great" })).toBeTruthy();
});
test("a counter clears stale announcements immediately below the threshold", () => {
    vi.useFakeTimers();
    try {
        const view = (count: number) => (
            <CharacterCounter
                count={count}
                threshold={5}
                max={10}
                announceDelay={200}
            />
        );
        const { rerender } = render(view(6));
        const status = screen.getByRole("status");
        expect(status.textContent).toBe("6 / 10");
        rerender(view(9));
        rerender(view(2));
        expect(status.textContent).toBe("");
        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(status.textContent).toBe("");
        rerender(view(6));
        expect(status.textContent).toBe("");
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(status.textContent).toBe("6 / 10");
    } finally {
        vi.useRealTimers();
    }
});
