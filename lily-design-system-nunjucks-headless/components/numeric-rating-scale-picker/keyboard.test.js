// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { render } from "../../test/render.js";

test("Tab enters at the chosen rating and arrows select zero for the external form", async () => {
    const { html } = render("numeric-rating-scale-picker", {
        label: "Rating",
        form: "survey",
        value: 1,
        max: 2,
        minLabel: "Low",
        maxLabel: "High",
    });
    document.body.innerHTML = '<form id="survey"></form>' + html + "<button>Next</button>";
    const user = userEvent.setup();
    const radios = document.querySelectorAll("input");
    await user.tab();
    expect(document.activeElement).toBe(radios[1]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(radios[0]);
    expect(new FormData(document.forms[0]).getAll("rating")).toEqual(["0"]);
    const description = radios[0].getAttribute("aria-describedby");
    expect(document.getElementById(description).textContent).toBe("Low");
    await user.tab();
    expect(document.activeElement).toBe(document.querySelector("button"));
});
