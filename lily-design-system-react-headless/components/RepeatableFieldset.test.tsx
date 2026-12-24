import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/react";
import React, { useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "./dev-warning";
import RepeatableFieldset from "./RepeatableFieldset";

type Medicine = { id: number; name: string };
let nextId = 100;

function Host({ initial, min, max }: { initial: Medicine[]; min?: number; max?: number }) {
    const [items, setItems] = useState(initial);
    return (
        <>
            <RepeatableFieldset<Medicine>
                legend="Medicines"
                items={items}
                onItemsChange={setItems}
                newItem={() => ({ id: nextId++, name: "" })}
                itemKey={(item) => item.id}
                itemLegend={(n) => `Medicine ${n}`}
                addLabel="Add another medicine"
                removeLabel={(n) => `Remove medicine ${n}`}
                addedLabel={(n) => `Medicine ${n} added`}
                removedLabel={(n) => `Medicine ${n} removed`}
                min={min}
                max={max}
                renderItem={(item, index) => (
                    <>
                        <span
                            hidden
                            tabIndex={0}
                        >
                            Hidden
                        </span>
                        <label htmlFor={`medicine-${item.id}`}>Name</label>
                        <input
                            id={`medicine-${item.id}`}
                            value={item.name}
                            onChange={(event) =>
                                setItems(
                                    items.map((x, i) =>
                                        i === index ? { ...x, name: event.target.value } : x,
                                    ),
                                )
                            }
                        />
                    </>
                )}
            />
            <span data-testid="names">{items.map((x) => x.name).join("|")}</span>
        </>
    );
}

const items = () =>
    [...document.querySelectorAll(".repeatable-fieldset-item")] as HTMLFieldSetElement[];
const legends = () => items().map((el) => el.querySelector("legend")?.textContent);

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("RepeatableFieldset", () => {
    test("Enter adds the first row, then Tab and Space remove it and return to Add", async () => {
        render(<Host initial={[]} />);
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
        render(<Host initial={[{ id: 1, name: "Aspirin" }]} />);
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

    test("a delayed parent commits the new row before feedback and focus", () => {
        let requested: string[] = [];
        const view = (items: string[]) => (
            <RepeatableFieldset
                legend="Rows"
                items={items}
                onItemsChange={(rows) => {
                    requested = rows;
                }}
                newItem={() => "B"}
                itemLegend={String}
                addLabel="Add"
                removeLabel={String}
                addedLabel={(n) => "Added " + n}
                renderItem={(value) => <input defaultValue={value} />}
            />
        );
        const { rerender } = render(view(["A"]));
        const add = screen.getByText("Add");
        add.focus();
        fireEvent.click(add);
        expect(screen.getByRole("status").textContent).toBe("");
        rerender(view(["A"]));
        rerender(view(requested));
        expect(screen.getByRole("status").textContent).toBe("Added 2");
        expect(document.activeElement).toBe(screen.getByDisplayValue("B"));
    });

    test("a callback mutating its array cannot change the announced position or take focus back", () => {
        const outside = document.body.appendChild(document.createElement("input"));
        const rows = ["A"];
        const view = () => (
            <RepeatableFieldset
                legend="Rows"
                items={rows}
                onItemsChange={(next) => {
                    rows.splice(0, rows.length, ...next);
                    outside.focus();
                }}
                newItem={() => "B"}
                itemLegend={String}
                addLabel="Add"
                removeLabel={String}
                addedLabel={(n) => "Added " + n}
                renderItem={(value) => <input defaultValue={value} />}
            />
        );
        const { rerender } = render(view());
        fireEvent.click(screen.getByText("Add"));
        rerender(view());
        expect(screen.getByRole("status").textContent).toBe("Added 2");
        expect(document.activeElement).toBe(outside);
        outside.remove();
    });

    test("add appends an item, renumbers, announces, and moves focus to its first field", () => {
        render(<Host initial={[{ id: 1, name: "Aspirin" }]} />);
        fireEvent.click(screen.getByRole("button", { name: "Add another medicine" }));
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(document.activeElement).toBe(items()[1].querySelector("input"));
        expect(screen.getByRole("status").textContent).toBe("Medicine 2 added");
    });

    test("remove takes out that item, keeps the others, and moves focus to the add button", () => {
        render(
            <Host
                initial={[
                    { id: 1, name: "Aspirin" },
                    { id: 2, name: "Metformin" },
                    { id: 3, name: "Ramipril" },
                ]}
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Remove medicine 2" }));
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(screen.getByTestId("names").textContent).toBe("Aspirin|Ramipril");
        expect(document.activeElement).toBe(
            screen.getByRole("button", { name: "Add another medicine" }),
        );
    });

    test("min leaves out the remove buttons; max disables the add button", () => {
        render(
            <Host
                initial={[{ id: 1, name: "Aspirin" }]}
                min={1}
                max={1}
            />,
        );
        expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
        expect(
            (screen.getByRole("button", { name: "Add another medicine" }) as HTMLButtonElement)
                .disabled,
        ).toBe(true);
    });
});

test("replacing a row in the factory cancels the add and retires the old remove action", async () => {
    const rows = [{ id: 1, name: "A" }];
    const changed = vi.fn();
    render(
        <RepeatableFieldset<Medicine>
            legend="Rows"
            items={rows}
            onItemsChange={changed}
            newItem={() => {
                rows[0] = { id: 2, name: "B" };
                return { id: 3, name: "stale" };
            }}
            itemKey={(row) => row.id}
            itemLegend={String}
            addLabel="Add"
            removeLabel={String}
            renderItem={(row) => (
                <input
                    value={row.name}
                    readOnly
                />
            )}
        />,
    );
    const remove = screen.getByRole("button", { name: "1" });
    await fireEvent.click(screen.getByText("Add"));
    expect(rows[0].name).toBe("B");
    expect(changed).not.toHaveBeenCalled();
    await fireEvent.click(remove);
    expect(changed).not.toHaveBeenCalled();
});
