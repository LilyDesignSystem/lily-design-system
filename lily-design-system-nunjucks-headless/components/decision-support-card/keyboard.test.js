// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { render } from "../../test/render.js";

test("keyboard suggestions and required dismissal submit only an offered reason", async () => {
    const { html } = render("decision-support-card", {
        summary: "Summary",
        label: "　",
        indicatorLabel: "Warning",
        sourceLabel: "Source",
        sourceHref: "#source",
        suggestions: [{ id: "a", label: "Review" }],
        overrideReasons: [
            { code: "", display: "Empty" },
            { code: "　", display: "Blank" },
            { code: "error", display: "Other" },
        ],
        overrideReasonLabel: "Reason",
        dismissLabel: "Dismiss",
    });
    document.body.innerHTML = html;
    const card = document.querySelector('[role="group"]');
    expect(card.getAttribute("aria-label")).toBe("Summary");
    expect([...card.querySelectorAll("option")].map((option) => option.value)).toEqual([
        "",
        "error",
    ]);

    const form = card.querySelector("form");
    const select = form.querySelector("select");
    const suggest = vi.fn();
    const button = card.querySelector(".decision-support-card-suggestion");
    button.addEventListener("click", suggest);
    const submissions = [];
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        submissions.push(new FormData(form).get("overrideReason"));
    });
    const user = userEvent.setup();
    card.querySelector("a").focus();
    await user.tab();
    expect(document.activeElement).toBe(button);
    await user.keyboard("{Enter} ");
    expect(suggest).toHaveBeenCalledTimes(2);
    await user.tab();
    expect(document.activeElement).toBe(select);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(submissions).toEqual([]);
    await user.selectOptions(select, "error");
    await user.tab();
    await user.keyboard(" ");
    expect(submissions).toEqual(["error"]);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(select.value).toBe("error");
    form.reset();
    expect(form.checkValidity()).toBe(false);
    expect(select.value).toBe("");
});
