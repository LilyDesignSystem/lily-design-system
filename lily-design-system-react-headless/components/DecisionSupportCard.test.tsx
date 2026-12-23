import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./DecisionSupportCard";

const base = {
    summary: "Penicillin allergy recorded",
    indicator: "critical" as const,
    indicatorLabel: "Critical",
    sourceLabel: "Local formulary",
};

describe("DecisionSupportCard", () => {
    test("HC-C7: renders a group named by its summary, not a live region", () => {
        render(<Subject {...base} />);
        const card = screen.getByRole("group", { name: "Penicillin allergy recorded" });
        expect(card.getAttribute("data-indicator")).toBe("critical");
        expect(card.querySelector(".decision-support-card-indicator")?.textContent).toBe(
            "Critical",
        );
        expect(card.hasAttribute("aria-live")).toBe(false);
    });

    test("a suggestion is a button, chosen with Enter or Space", async () => {
        const user = userEvent.setup();
        const onSuggestion = vi.fn();
        render(
            <Subject
                {...base}
                suggestions={[
                    { id: "cancel", label: "Cancel amoxicillin", isRecommended: true },
                    { id: "switch", label: "Prescribe clarithromycin" },
                ]}
                onSuggestion={onSuggestion}
            />,
        );
        screen.getByRole("button", { name: "Cancel amoxicillin" }).focus();
        await user.keyboard("{Enter}");
        expect(onSuggestion).toHaveBeenLastCalledWith("cancel");
        await user.tab();
        await user.keyboard(" ");
        expect(onSuggestion).toHaveBeenLastCalledWith("switch");
    });

    test("HC-C8: dismissing without a reason is refused when reasons are offered", async () => {
        const user = userEvent.setup();
        const onDismiss = vi.fn();
        render(
            <Subject
                {...base}
                dismissLabel="Dismiss"
                overrideReasons={[{ code: "error", display: "Allergy recorded in error" }]}
                overrideReasonLabel="Reason for dismissing"
                overrideReasonPlaceholder="Choose a reason"
                onDismiss={onDismiss}
            />,
        );
        const select = screen.getByRole("combobox", { name: /Reason for dismissing/ });
        screen.getByRole("button", { name: "Dismiss" }).focus();
        await user.keyboard("{Enter}");
        expect(onDismiss).not.toHaveBeenCalled();
        expect(select.getAttribute("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(select);
        await user.selectOptions(select, "error");
        screen.getByRole("button", { name: "Dismiss" }).focus();
        await user.keyboard("{Enter}");
        expect(onDismiss).toHaveBeenCalledWith("error");
    });

    test("renders links and no dismiss control without its words", () => {
        render(
            <Subject
                {...base}
                links={[{ label: "Guideline", href: "/guideline" }]}
            />,
        );
        expect(screen.getByRole("link", { name: "Guideline" }).getAttribute("href")).toBe(
            "/guideline",
        );
        expect(screen.queryByRole("button")).toBeNull();
    });

    const A = [
        { code: "aware", display: "Patient tolerated before" },
        { code: "error", display: "Recorded in error" },
    ];
    const B = [{ code: "renal", display: "Dose already reduced" }];
    const other = { summary: "Reduce the dose: renal function" };

    const select = () => document.querySelector("select") as HTMLSelectElement;
    const dismissButton = () =>
        document.querySelector(".decision-support-card-dismiss") as HTMLButtonElement;

    test("HC-C15: another card's reason is never submitted, when the new card offers other reasons", async () => {
        const user = userEvent.setup();
        const first = {
            ...base,
            cardId: "patient-1/card-9",
            dismissLabel: "Dismiss",
            overrideReasons: A,
            overrideReasonLabel: "Reason for dismissing",
            overrideReasonPlaceholder: "Choose a reason",
        };
        // A changed summary is a new card only when the host gives no cardId.
        const without = { ...first, cardId: undefined as string | undefined };
        const start = "cardId" in { ...other, overrideReasons: B } ? first : without;
        const dismissed: (string | undefined)[] = [];
        const onDismiss = (reason?: string) => void dismissed.push(reason);
        const { rerender } = render(
            <Subject
                {...start}
                onDismiss={onDismiss}
            />,
        );
        await user.selectOptions(select(), "error");
        rerender(
            <Subject
                {...start}
                onDismiss={onDismiss}
                {...{ ...other, overrideReasons: B }}
            />,
        );
        expect(select().value).toBe("");
        dismissButton().focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual([]);
    });

    test("HC-C15: another card's reason is never submitted, when the new card offers the same reasons", async () => {
        const user = userEvent.setup();
        const first = {
            ...base,
            cardId: "patient-1/card-9",
            dismissLabel: "Dismiss",
            overrideReasons: A,
            overrideReasonLabel: "Reason for dismissing",
            overrideReasonPlaceholder: "Choose a reason",
        };
        // A changed summary is a new card only when the host gives no cardId.
        const without = { ...first, cardId: undefined as string | undefined };
        const start = "cardId" in { ...other, overrideReasons: A } ? first : without;
        const dismissed: (string | undefined)[] = [];
        const onDismiss = (reason?: string) => void dismissed.push(reason);
        const { rerender } = render(
            <Subject
                {...start}
                onDismiss={onDismiss}
            />,
        );
        await user.selectOptions(select(), "error");
        rerender(
            <Subject
                {...start}
                onDismiss={onDismiss}
                {...{ ...other, overrideReasons: A }}
            />,
        );
        expect(select().value).toBe("");
        dismissButton().focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual([]);
    });

    test("HC-C15: a new cardId is a new card, even with the same words", async () => {
        const user = userEvent.setup();
        const first = {
            ...base,
            cardId: "patient-1/card-9",
            dismissLabel: "Dismiss",
            overrideReasons: A,
            overrideReasonLabel: "Reason for dismissing",
            overrideReasonPlaceholder: "Choose a reason",
        };
        // A changed summary is a new card only when the host gives no cardId.
        const without = { ...first, cardId: undefined as string | undefined };
        const start = "cardId" in { cardId: "patient-2/card-9" } ? first : without;
        const dismissed: (string | undefined)[] = [];
        const onDismiss = (reason?: string) => void dismissed.push(reason);
        const { rerender } = render(
            <Subject
                {...start}
                onDismiss={onDismiss}
            />,
        );
        await user.selectOptions(select(), "error");
        rerender(
            <Subject
                {...start}
                onDismiss={onDismiss}
                {...{ cardId: "patient-2/card-9" }}
            />,
        );
        expect(select().value).toBe("");
        dismissButton().focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual([]);
    });

    test("HC-C15: a reason no longer offered is not submitted", async () => {
        const user = userEvent.setup();
        const first = {
            ...base,
            cardId: "patient-1/card-9",
            dismissLabel: "Dismiss",
            overrideReasons: A,
            overrideReasonLabel: "Reason for dismissing",
            overrideReasonPlaceholder: "Choose a reason",
        };
        // A changed summary is a new card only when the host gives no cardId.
        const without = { ...first, cardId: undefined as string | undefined };
        const start = "cardId" in { overrideReasons: B } ? first : without;
        const dismissed: (string | undefined)[] = [];
        const onDismiss = (reason?: string) => void dismissed.push(reason);
        const { rerender } = render(
            <Subject
                {...start}
                onDismiss={onDismiss}
            />,
        );
        await user.selectOptions(select(), "error");
        rerender(
            <Subject
                {...start}
                onDismiss={onDismiss}
                {...{ overrideReasons: B }}
            />,
        );
        expect(select().value).toBe("");
        dismissButton().focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual([]);
    });

    test("HC-C15: the same card keeps its choice when it renders again", async () => {
        const user = userEvent.setup();
        const first = {
            ...base,
            cardId: "patient-1/card-9",
            dismissLabel: "Dismiss",
            overrideReasons: A,
            overrideReasonLabel: "Reason for dismissing",
            overrideReasonPlaceholder: "Choose a reason",
        };
        // A changed summary is a new card only when the host gives no cardId.
        const without = { ...first, cardId: undefined as string | undefined };
        const start = "cardId" in { overrideReasons: A.map((r) => ({ ...r })) } ? first : without;
        const dismissed: (string | undefined)[] = [];
        const onDismiss = (reason?: string) => void dismissed.push(reason);
        const { rerender } = render(
            <Subject
                {...start}
                onDismiss={onDismiss}
            />,
        );
        await user.selectOptions(select(), "error");
        rerender(
            <Subject
                {...start}
                onDismiss={onDismiss}
                {...{ overrideReasons: A.map((r) => ({ ...r })) }}
            />,
        );
        expect(select().value).toBe("error");
        dismissButton().focus();
        await user.keyboard("{Enter}");
        expect(dismissed).toEqual(["error"]);
    });
});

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
    let current = props;
    const view = () => (
        <Subject
            {...current}
            onDismiss={onDismiss}
        />
    );
    const { container: root, rerender } = render(view());
    const update = async (patch: Partial<typeof props>) => {
        current = { ...current, ...patch };
        rerender(view());
    };
    const select = () => root.querySelector("select")!;
    const form = () => root.querySelector("form")!;
    const submit = () =>
        root.querySelector<HTMLButtonElement>(".decision-support-card-dismiss")!.click();
    const settle = async (action: () => void) => {
        await act(async () => {
            action();
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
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
