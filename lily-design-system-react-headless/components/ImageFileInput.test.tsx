import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Subject from "./ImageFileInput";
describe("ImageFileInput", () => {
    test("renders file input", () => {
        render(<Subject label="Photo" />);
        expect((screen.getByLabelText("Photo") as HTMLInputElement).type).toBe("file");
    });
    test("accepts images by default", () => {
        render(<Subject label="Photo" />);
        expect((screen.getByLabelText("Photo") as HTMLInputElement).accept).toBe("image/*");
    });
    test("passes through attributes", () => {
        render(
            <Subject
                label="P"
                data-testid="ii"
            />,
        );
        expect(screen.getByTestId("ii")).toBeTruthy();
    });
});

test("an image picker cannot become a text input through forwarded props", () => {
    const { getByLabelText } = render(
        <Subject
            label="Photo"
            type="text"
        />,
    );
    expect(getByLabelText("Photo").getAttribute("type")).toBe("file");
});
test("blank forwarded names leave the field label or associated label available", () => {
    const { getByLabelText, rerender } = render(
        <Subject
            label="Photo"
            aria-label="   "
        />,
    );
    expect(getByLabelText("Photo").getAttribute("aria-label")).toBe("Photo");
    rerender(
        <label>
            Picture
            <Subject label="   " />
        </label>,
    );
    expect(getByLabelText("Picture").hasAttribute("aria-label")).toBe(false);
});
