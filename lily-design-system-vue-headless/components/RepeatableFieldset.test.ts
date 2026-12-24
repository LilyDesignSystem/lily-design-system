import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/vue";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "./dev-warning";
import RepeatableFieldset from "./RepeatableFieldset.vue";

const Host = defineComponent({
    props: { initial: { type: Array, default: () => [] }, min: Number, max: Number },
    setup(props) {
        const items = ref((props.initial as { name: string }[]).map((x) => ({ ...x })));
        return () => [
            h(
                RepeatableFieldset,
                {
                    legend: "Medicines",
                    items: items.value,
                    "onUpdate:items": (next: { name: string }[]) => (items.value = next),
                    newItem: () => ({ name: "" }),
                    itemLegend: (n: number) => `Medicine ${n}`,
                    addLabel: "Add another medicine",
                    removeLabel: (n: number) => `Remove medicine ${n}`,
                    addedLabel: (n: number) => `Medicine ${n} added`,
                    removedLabel: (n: number) => `Medicine ${n} removed`,
                    min: props.min,
                    max: props.max,
                },
                {
                    item: ({ item, index }: { item: { name: string }; index: number }) => [
                        h("span", { hidden: true, tabindex: 0 }, "Hidden"),
                        h("label", { for: `medicine-${index}` }, "Name"),
                        h("input", { id: `medicine-${index}`, value: item.name }),
                    ],
                },
            ),
            h("span", { "data-testid": "names" }, items.value.map((x) => x.name).join("|")),
        ];
    },
});

const items = () =>
    [...document.querySelectorAll(".repeatable-fieldset-item")] as HTMLFieldSetElement[];
const legends = () => items().map((el) => el.querySelector("legend")?.textContent);

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("RepeatableFieldset", () => {
    test("Enter adds the first row, then Tab and Space remove it and return to Add", async () => {
        render(Host, { props: { initial: [] } });
        const user = userEvent.setup();
        const root = document.querySelector(".repeatable-fieldset")!;
        const addButton = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-add")!;
        addButton.focus();
        await user.keyboard("{Enter}");

        expect(root.getAttribute("data-count")).toBe("1");
        expect(document.activeElement).toBe(root.querySelector("input"));
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("Medicine 1 added");
        await user.tab();
        expect(document.activeElement).toBe(root.querySelector(".repeatable-fieldset-remove"));
        await user.keyboard(" ");

        expect(root.getAttribute("data-count")).toBe("0");
        expect(document.activeElement).toBe(addButton);
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe(
            "Medicine 1 removed",
        );
    });

    test("prevented add and remove actions leave the count and status untouched", async () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }] } });
        const root = document.querySelector(".repeatable-fieldset")!;
        for (const kind of ["add", "remove"]) {
            const control = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-" + kind)!;
            control.addEventListener("click", (event) => event.preventDefault(), {
                once: true,
                capture: true,
            });
            await fireEvent.click(control);
            expect(root.getAttribute("data-count")).toBe("1");
            expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("");
        }
    });

    test("add appends an item, renumbers, announces, and moves focus to its first field", async () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }] } });
        await fireEvent.click(screen.getByRole("button", { name: "Add another medicine" }));
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(document.activeElement).toBe(items()[1].querySelector("input"));
        expect(screen.getByRole("status").textContent?.trim()).toBe("Medicine 2 added");
    });

    test("remove takes out that item, keeps the others, and moves focus to the add button", async () => {
        render(Host, {
            props: { initial: [{ name: "Aspirin" }, { name: "Metformin" }, { name: "Ramipril" }] },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Remove medicine 2" }));
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(screen.getByTestId("names").textContent).toBe("Aspirin|Ramipril");
        expect(document.activeElement).toBe(
            screen.getByRole("button", { name: "Add another medicine" }),
        );
    });

    test("min leaves out the remove buttons; max disables the add button", () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }], min: 1, max: 1 } });
        expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
        expect(
            (screen.getByRole("button", { name: "Add another medicine" }) as HTMLButtonElement)
                .disabled,
        ).toBe(true);
    });
});

test("replacing a row in the factory cancels the add and retires the old remove action", async () => {
    const rows = [{ name: "A" }];
    const { emitted } = render(RepeatableFieldset, {
        props: {
            legend: "Rows",
            items: rows,
            addLabel: "Add",
            itemLegend: String,
            removeLabel: String,
            newItem: () => {
                rows[0] = { name: "B" };
                return { name: "stale" };
            },
        },
    });
    const remove = screen.getByRole("button", { name: "1" });
    await fireEvent.click(screen.getByText("Add"));
    expect(rows[0].name).toBe("B");
    expect(emitted()["update:items"]).toBeUndefined();
    await fireEvent.click(remove);
    expect(emitted()["update:items"]).toBeUndefined();
});
