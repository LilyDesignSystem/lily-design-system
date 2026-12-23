import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Slider from "./Slider";
import RangeInput from "./RangeInput";
import AngleSliderRangeInput from "./AngleSliderRangeInput";
import Dial from "./Dial";

for (const [name, Field] of Object.entries({ Slider, RangeInput, AngleSliderRangeInput })) {
    test(name + " keeps the native range and accessible name when attributes are forwarded", () => {
        render(
            <Field
                label="Scale"
                type="text"
                aria-label="  "
            />,
        );
        expect(screen.getByRole("slider", { name: "Scale" }).getAttribute("type")).toBe("range");
    });
    test(name + " exposes one position for a reversed scale", () => {
        render(
            <Field
                label="Scale"
                min={80}
                max={40}
                value={50}
            />,
        );
        const input = screen.getByRole("slider") as HTMLInputElement;
        expect([input.min, input.max, input.value]).toEqual(["80", "80", "80"]);
    });
}
test("angle text follows the native range through a cancelled and a successful reset", async () => {
    render(
        <form>
            <AngleSliderRangeInput
                label="Angle"
                defaultValue={42}
                valueTextSuffix=" degrees"
            />
        </form>,
    );
    const input = screen.getByRole("slider") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "76" } });
    input.form!.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    input.form!.reset();
    await Promise.resolve();
    expect(input.getAttribute("aria-valuetext")).toBe("76 degrees");
    input.form!.reset();
    await waitFor(() => expect(input.getAttribute("aria-valuetext")).toBe("42 degrees"));
    expect(input.value).toBe("42");
});
test("dial ignores a cancelled key, honors the next arrow and avoids decimal drift", () => {
    const key = vi.fn().mockImplementationOnce((event) => event.preventDefault());
    const onChange = vi.fn();
    render(
        <Dial
            label="Speed"
            value={0.2}
            step={0.1}
            onKeyDown={key}
            onChange={onChange}
        />,
    );
    const dial = screen.getByRole("slider");
    fireEvent.keyDown(dial, { key: "ArrowUp" });
    fireEvent.keyDown(dial, { key: "ArrowUp", keyCode: 229 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(dial, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(0.3);
    expect(dial.getAttribute("aria-valuenow")).toBe("0.3");
});
test("a dial cannot move while aria-disabled and clamps to updated bounds", () => {
    const onChange = vi.fn();
    const { rerender } = render(
        <Dial
            label="Speed"
            aria-disabled="true"
            onChange={onChange}
        />,
    );
    const dial = screen.getByRole("slider");
    fireEvent.keyDown(dial, { key: "End" });
    expect(onChange).not.toHaveBeenCalled();
    rerender(
        <Dial
            label="Speed"
            min={15}
            max={12}
        />,
    );
    expect(dial.getAttribute("aria-valuemax")).toBe("15");
    expect(dial.getAttribute("aria-valuenow")).toBe("15");
});
