import { afterEach, describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";

import { DecisionSupportCard } from "./decision-support-card.js";

if (!customElements.get("lily-decision-support-card"))
    customElements.define("lily-decision-support-card", DecisionSupportCard);

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body;
}

describe("DecisionSupportCard", () => {
    const base = `summary="Penicillin allergy recorded" indicator="critical" indicator-label="Critical" source-label="Local formulary"`;

    test("HC-C7: renders a group named by its summary, not a live region, with its detail", () => {
        const body = render(
            `<lily-decision-support-card ${base}><p>Amoxicillin is a penicillin.</p></lily-decision-support-card>`,
        );
        const card = body.querySelector("div.decision-support-card") as HTMLElement;
        expect(card.getAttribute("role")).toBe("group");
        expect(card.getAttribute("aria-label")).toBe("Penicillin allergy recorded");
        expect(card.getAttribute("data-indicator")).toBe("critical");
        expect(card.hasAttribute("aria-live")).toBe(false);
        expect(card.querySelector(".decision-support-card-detail")?.textContent).toBe(
            "Amoxicillin is a penicillin.",
        );
        expect(card.querySelector("button")).toBeNull();
    });

    test("a suggestion is a button, chosen with Enter or Space", async () => {
        const user = userEvent.setup();
        const body = render(
            `<lily-decision-support-card ${base} suggestions=\x27[{"id":"cancel","label":"Cancel amoxicillin","isRecommended":true},{"id":"switch","label":"Prescribe clarithromycin"}]\x27></lily-decision-support-card>`,
        );
        const chosen: string[] = [];
        body.addEventListener("suggestion", (e) => chosen.push((e as CustomEvent).detail.id));
        const first = body.querySelector(".decision-support-card-suggestion") as HTMLButtonElement;
        expect(first.getAttribute("data-recommended")).toBe("true");
        first.focus();
        await user.keyboard("{Enter}");
        await user.tab();
        await user.keyboard(" ");
        expect(chosen).toEqual(["cancel", "switch"]);
    });

    test("HC-C8: dismissing without a reason is refused when reasons are offered", async () => {
        const user = userEvent.setup();
        const body = render(
            `<lily-decision-support-card ${base} dismiss-label="Dismiss" override-reasons=\x27[{"code":"error","display":"Allergy recorded in error"}]\x27 override-reason-label="Reason for dismissing" override-reason-placeholder="Choose a reason"></lily-decision-support-card>`,
        );
        const dismissed: unknown[] = [];
        body.addEventListener("dismiss", (e) => dismissed.push((e as CustomEvent).detail.reason));
        const select = body.querySelector("select") as HTMLSelectElement;
        const button = body.querySelector(".decision-support-card-dismiss") as HTMLButtonElement;
        button.focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual([]);
        expect(select.getAttribute("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(select);
        await user.selectOptions(select, "error");
        button.focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual(["error"]);
    });
});

const base = {
    summary: "Card",
    indicator: "critical",
    indicatorLabel: "Critical",
    sourceLabel: "Local formulary",
};

const cardReasons = [
    { code: "error", display: "Recorded in error" },
    { code: "0", display: "Other" },
];
async function renderCard(reasons = cardReasons) {
    const dismissed: (string | undefined)[] = [];
    const onDismiss = (reason?: string) => {
        dismissed.push(reason);
    };
    const props = {
        ...base,
        label: "　",
        cardId: "　",
        dismissLabel: "Dismiss",
        overrideReasons: reasons,
        overrideReasonLabel: "Reason",
    };
    const root = document.createElement("lily-decision-support-card");
    const update = async (patch: Partial<typeof props>) => {
        for (const [name, value] of Object.entries(patch))
            root.setAttribute(
                name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()),
                typeof value === "string" ? value : JSON.stringify(value),
            );
        await Promise.resolve();
    };
    await update(props);
    root.addEventListener("dismiss", (event) => onDismiss((event as CustomEvent).detail.reason));
    document.body.append(root);
    await Promise.resolve();
    const select = () => root.querySelector("select")!;
    const form = () => root.querySelector("form")!;
    const submit = () =>
        root.querySelector<HTMLButtonElement>(".decision-support-card-dismiss")!.click();
    const settle = async (action: () => void) => {
        action();
        await new Promise((resolve) => setTimeout(resolve, 0));
    };
    return { root, select, form, submit, dismissed, settle, update };
}

test("a reset invalidates the old reason before an immediate submit, but a cancelled reset keeps it", async () => {
    const { select, form, submit, dismissed, settle } = await renderCard();
    await userEvent.selectOptions(select(), "error");
    form().addEventListener("reset", (event) => event.preventDefault(), { once: true });
    await settle(() => {
        form().reset();
        submit();
    });
    expect(dismissed).toEqual(["error"]);
    await settle(() => {
        form().reset();
        submit();
    });
    expect(dismissed).toEqual(["error"]);
    expect(select().value).toBe("");
    expect(select().getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(select());
    await settle(() => form().reset());
    expect(select().hasAttribute("aria-invalid")).toBe(false);
    await settle(() => {
        form().reset();
        select().value = "0";
        select().dispatchEvent(new Event("change", { bubbles: true }));
    });
    await settle(submit);
    expect(dismissed).toEqual(["error", "0"]);
});

test("blank codes cannot stand in for a choice and a blank label falls back to the summary", async () => {
    const { root, select, submit, dismissed, settle } = await renderCard([
        { code: "", display: "Empty" },
        { code: "　", display: "Blank" },
    ]);
    await settle(submit);
    expect(dismissed).toEqual([]);
    expect(select().getAttribute("aria-invalid")).toBe("true");
    expect([...select().options].map((option) => option.value)).toEqual([""]);
    expect(root.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe(base.summary);
});

test("a removed choice, hidden form or changed summary with a blank id cannot revive a reason", async () => {
    const { select, update, submit, dismissed, settle } = await renderCard();
    await userEvent.selectOptions(select(), "error");
    await update({ overrideReasons: [cardReasons[1]] });
    await update({ overrideReasons: cardReasons });
    expect(select().value).toBe("");
    await userEvent.selectOptions(select(), "error");
    await update({ dismissLabel: "" });
    await update({ dismissLabel: "Dismiss" });
    expect(select().value).toBe("");
    await userEvent.selectOptions(select(), "0");
    await update({ summary: "Different card" });
    expect(select().value).toBe("");
    await settle(submit);
    expect(dismissed).toEqual([]);
});

test("neither detached nor pending replacement controls can act on a different card", async () => {
    const { root, select, form, dismissed, update } = await renderCard();
    await update({ cardId: "first" });
    root.setAttribute("suggestions", JSON.stringify([{ id: "A", label: "Suggestion" }]));
    await Promise.resolve();
    const oldForm = form();
    const button = root.querySelector<HTMLButtonElement>(".decision-support-card-suggestion")!;
    const suggest = vi.fn();
    root.addEventListener("suggestion", suggest);
    await userEvent.selectOptions(select(), "error");
    root.setAttribute("card-id", "second");
    const attempt = () => {
        button.click();
        oldForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    };
    attempt();
    await Promise.resolve();
    attempt();
    expect(suggest).not.toHaveBeenCalled();
    expect(dismissed).toEqual([]);
    expect(select().value).toBe("");
    root.querySelector<HTMLButtonElement>(".decision-support-card-suggestion")!.click();
    expect(suggest).toHaveBeenCalledOnce();
});

test("an inserted option is not an offered code", async () => {
    const { select, submit, dismissed } = await renderCard();
    select().append(new Option("Extra", "extra"));
    select().value = "extra";
    submit();
    expect(dismissed).toEqual([]);
    expect(document.activeElement).toBe(select());
});

test("removing all reasons drops the validation error and allows dismissal without a code", async () => {
    const { root, select, update, submit, dismissed, settle } = await renderCard();
    await settle(submit);
    expect(select().getAttribute("aria-invalid")).toBe("true");
    await update({ overrideReasons: [] });
    expect(root.querySelector("select")).toBeNull();
    await settle(submit);
    expect(dismissed).toEqual([undefined]);
    await update({ overrideReasons: cardReasons });
    expect(select().hasAttribute("aria-invalid")).toBe(false);
    expect(select().value).toBe("");
});
