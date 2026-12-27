// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attach, nestController, type NestController, type NestOptions } from "./nest-nav";

const row = (inner: string, value?: string) =>
    `<li class="nest-list-item"${value ? ` data-value="${value}"` : ""}>${inner}</li>`;
const list = (inner: string, attrs = "") => `<ol class="nest-list"${attrs}>${inner}</ol>`;
const open = (label: string) => `<button class="nest-button" type="button">${label}</button>`;
const back = (label: string) =>
    row(`<button class="nest-back-button" type="button">${label}</button>`);

const MENU = list(
    row('<a href="/gifts">Gifts</a>') +
        row(
            open("Electronics") +
                list(
                    back("All") +
                        row('<a href="/electronics">All electronics</a>') +
                        row(
                            open("Cameras") +
                                list(back("Electronics") + row('<a href="/lenses">Lenses</a>')),
                            "cameras",
                        ),
                ),
            "electronics",
        ) +
        row(open("Books") + list(row('<a href="/fiction">Fiction</a>'), ' id="books"')),
);

let controller: NestController | undefined;
function setup(markup = MENU, options: NestOptions = {}) {
    document.body.innerHTML = `<nav class="nest-nav">${markup}</nav>`;
    const root = document.querySelector<HTMLElement>(".nest-nav")!;
    controller = nestController(root, options);
    return root;
}
afterEach(() => controller?.destroy());

const button = (name: string) =>
    Array.from(document.querySelectorAll("button")).find((b) => b.textContent === name)!;
const seen = () =>
    Array.from(document.querySelectorAll<HTMLElement>("a,button"))
        .filter((el) => !el.closest("[hidden]"))
        .map((el) => el.textContent);

describe("nestController", () => {
    test("shows only the top level at first", () => {
        const root = setup();
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
        expect(root.getAttribute("data-depth")).toBe("0");
        expect(root.hasAttribute("data-direction")).toBe(false);
        expect(button("Electronics").getAttribute("aria-expanded")).toBe("false");
        const controls = button("Electronics").getAttribute("aria-controls")!;
        expect(document.getElementById(controls)!.hidden).toBe(true);
        expect(button("Books").getAttribute("aria-controls")).toBe("books");
    });

    test("a press goes one level deeper and focuses its back button", () => {
        const onChange = vi.fn();
        const root = setup(MENU, { onChange });
        button("Electronics").click();
        expect(onChange).toHaveBeenLastCalledWith(["electronics"]);
        expect(seen()).toEqual(["All", "All electronics", "Cameras"]);
        expect(document.activeElement).toBe(button("All"));
        expect(button("Electronics").getAttribute("aria-expanded")).toBe("true");
        expect(root.getAttribute("data-depth")).toBe("1");
        expect(root.getAttribute("data-direction")).toBe("forward");
        expect(document.querySelectorAll("[data-current]")).toHaveLength(1);
        button("Cameras").click();
        expect(onChange).toHaveBeenLastCalledWith(["electronics", "cameras"]);
        expect(seen()).toEqual(["Electronics", "Lenses"]);
    });

    test("back goes one level up and focuses the button that opened the level", () => {
        const onChange = vi.fn();
        const root = setup(MENU, { onChange });
        button("Electronics").click();
        button("Cameras").click();
        Array.from(document.querySelectorAll<HTMLElement>(".nest-back-button"))[1].click();
        expect(onChange).toHaveBeenLastCalledWith(["electronics"]);
        expect(document.activeElement).toBe(button("Cameras"));
        expect(root.getAttribute("data-direction")).toBe("back");
        button("All").click();
        expect(onChange).toHaveBeenLastCalledWith([]);
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
        expect(document.activeElement!.textContent).toBe("Electronics");
    });

    test("a level without a back button gets focus on its first link", () => {
        setup();
        button("Books").click();
        expect(document.activeElement!.textContent).toBe("Fiction");
    });

    test("a level with nothing to focus moves no focus", () => {
        setup(list(row(open("Empty") + list(row("Nothing here")))));
        button("Empty").click();
        expect(seen()).toEqual([]);
    });

    test("update shows a path without moving focus, and without a direction", () => {
        const root = setup();
        controller!.update(["electronics"]);
        expect(seen()).toEqual(["All", "All electronics", "Cameras"]);
        expect(document.activeElement).toBe(document.body);
        expect(root.hasAttribute("data-direction")).toBe(false);
        controller!.update([]);
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
    });

    test("updating with the path already shown keeps the direction", () => {
        const root = setup();
        button("Electronics").click();
        controller!.update(["electronics"]);
        expect(root.getAttribute("data-direction")).toBe("forward");
    });

    test("a path naming a row that is not there opens what is, until the row arrives", async () => {
        const root = setup();
        controller!.update(["electronics", "phones"]);
        expect(root.getAttribute("data-depth")).toBe("1");
        const cameras = document.querySelector('[data-value="cameras"]')!.closest("ol")!;
        cameras.insertAdjacentHTML(
            "beforeend",
            row(open("Phones") + list(row('<a href="/p">Mobiles</a>')), "phones"),
        );
        await Promise.resolve();
        expect(root.getAttribute("data-depth")).toBe("2");
        expect(seen()).toEqual(["Mobiles"]);
    });

    test("controlled: the level changes only when the path is given back", () => {
        const onChange = vi.fn();
        const root = setup(MENU, { onChange, controlled: true });
        button("Electronics").click();
        expect(onChange).toHaveBeenCalledWith(["electronics"]);
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
        controller!.update(["electronics"]);
        expect(document.activeElement).toBe(button("All"));
        expect(root.getAttribute("data-direction")).toBe("forward");
    });

    test("controlled: a different path in answer moves no focus", () => {
        setup(MENU, { controlled: true });
        button("Electronics").click();
        controller!.update([]);
        controller!.update(["electronics"]);
        expect(document.activeElement).toBe(document.body);
    });

    test("leaves alone what the consumer hid", () => {
        setup(
            list(
                row('<a href="/a">A</a>').replace("<li", "<li hidden") +
                    row(open("B") + list(back("All"))),
            ),
        );
        button("B").click();
        button("All").click();
        expect(seen()).toEqual(["B"]);
    });

    test("a press the consumer cancelled changes nothing", () => {
        setup();
        button("Electronics").addEventListener("click", (e) => e.preventDefault());
        button("Electronics").click();
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
    });

    test("ignores buttons with nowhere to go and clicks that are not on its parts", () => {
        const onChange = vi.fn();
        setup(list(row(open("Dead")) + back("Top") + row("<span>text</span>")) + open("Loose"), {
            onChange,
        });
        button("Dead").click();
        button("Top").click();
        button("Loose").click();
        document.querySelector("span")!.click();
        expect(onChange).not.toHaveBeenCalled();
        expect(button("Top").hidden).toBe(true);
    });

    test("an empty navigation is left as it is", () => {
        const root = setup("");
        controller!.update(["x"]);
        expect(root.hasAttribute("data-depth")).toBe(false);
        root.insertAdjacentHTML("beforeend", open("Loose"));
        button("Loose").click();
    });

    test("back from a level opened without a button, such as one opened by path", () => {
        setup(list(row(list(back("All")), "a") + row('<a href="/b">B</a>')));
        controller!.update(["a"]);
        button("All").click();
        expect(seen()).toEqual(["B"]);
    });

    test("controlled: the lists removed before the answer arrives", () => {
        const root = setup(MENU, { controlled: true });
        button("Electronics").click();
        root.innerHTML = "";
        expect(() => controller!.update(["electronics"])).not.toThrow();
    });

    test("attach, Blazor's entry: presses reach the owner, and the handle updates and disposes", () => {
        document.body.innerHTML = `<nav class="nest-nav">${MENU}</nav>`;
        const owner = { invokeMethodAsync: vi.fn() };
        const handle = attach(document.querySelector<HTMLElement>(".nest-nav")!, owner);
        button("Electronics").click();
        expect(owner.invokeMethodAsync).toHaveBeenCalledWith("OnPathChange", ["electronics"]);
        handle.update([]);
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
        handle.dispose();
        button("Electronics").click();
        expect(owner.invokeMethodAsync).toHaveBeenCalledTimes(1);
    });

    test("destroy stops listening", () => {
        setup();
        controller!.destroy();
        button("Electronics").click();
        expect(seen()).toEqual(["Gifts", "Electronics", "Books"]);
    });
});

test("a reused level updates its opener and the current path when the row changes identity", async () => {
    const root = setup();
    controller!.update(["books"]);
    const books = button("Books");
    const level = root.querySelector<HTMLElement>("#books")!;
    const item = books.closest<HTMLElement>(".nest-list-item")!;
    level.id = "fiction";
    item.dataset["value"] = "fiction";
    await Promise.resolve();
    expect(books.getAttribute("aria-controls")).toBe("fiction");
    expect(books.getAttribute("aria-expanded")).toBe("false");
    expect(root.dataset["depth"]).toBe("0");
    expect(level.hidden).toBe(true);
    item.dataset["value"] = "books";
    await Promise.resolve();
    expect(level.hidden).toBe(false);
    expect(root.dataset["depth"]).toBe("1");
});

test("removing just the list releases the opener and a new list can take its place", async () => {
    const root = setup();
    const books = button("Books");
    books.click();
    root.querySelector("#books")!.remove();
    await Promise.resolve();
    expect(books.hidden).toBe(false);
    expect(books.hasAttribute("aria-controls")).toBe(false);
    expect(books.getAttribute("aria-expanded")).toBe("false");
    books.insertAdjacentHTML("afterend", list(back("All books"), ' id="library"'));
    await Promise.resolve();
    expect(books.getAttribute("aria-controls")).toBe("library");
    expect(books.getAttribute("aria-expanded")).toBe("true");
});

test("a removed list does not take a consumer replacement aria-controls with it", async () => {
    const root = setup();
    const books = button("Books");
    root.querySelector("#books")!.remove();
    books.setAttribute("aria-controls", "another-panel");
    await Promise.resolve();
    expect(books.getAttribute("aria-controls")).toBe("another-panel");
});

test("a disabled opener never hides its neighbours or requests a path change", () => {
    const onChange = vi.fn();
    const root = setup(MENU, { onChange });
    const books = button("Books");
    books.setAttribute("aria-disabled", "true");
    books.click();
    expect(onChange).not.toHaveBeenCalled();
    expect(root.dataset["depth"]).toBe("0");
});

test("a press only focuses an available control in the shown level", () => {
    const root = setup();
    const backButton = button("All");
    backButton.setAttribute("aria-disabled", "true");
    backButton.insertAdjacentHTML(
        "afterend",
        '<input type="hidden"><select disabled></select><div inert><button>Inert</button></div>' +
            '<div aria-hidden="true"><button>Unspoken</button></div>',
    );
    button("Electronics").click();
    expect(document.activeElement).toBe(root.querySelector('a[href="/electronics"]'));
    backButton.click();
    expect(root.dataset["depth"]).toBe("1");
});

test("an unavailable opener falls back to an available parent control", () => {
    const root = setup();
    const opener = button("Electronics");
    opener.click();
    opener.disabled = true;
    button("All").click();
    expect(document.activeElement).toBe(root.querySelector('a[href="/gifts"]'));
});

test("controlled Back finds the replacement opener by row value and consumes the request once", () => {
    const root = setup(MENU, { controlled: true });
    controller!.update(["electronics", "cameras"]);
    root.querySelector<HTMLButtonElement>("[data-current] .nest-back-button")!.click();
    const old = button("Cameras");
    const replacement = old.cloneNode(true) as HTMLButtonElement;
    old.replaceWith(replacement);
    controller!.update(["electronics"]);
    expect(document.activeElement).toBe(replacement);
    button("All").focus();
    controller!.update(["electronics"]);
    expect(document.activeElement).toBe(button("All"));
});

test("changing a reported path cannot redirect a pending focus request", () => {
    setup(MENU, { controlled: true, onChange: (reported) => reported.pop() });
    button("Electronics").click();
    controller!.update(["electronics"]);
    expect(document.activeElement).toBe(button("All"));
});

test("a callback cannot change the open path on a later DOM refresh", async () => {
    const root = setup(MENU, { onChange: (reported) => reported.pop() });
    button("Electronics").click();
    root.append(" ");
    await Promise.resolve();
    expect(root.dataset["depth"]).toBe("1");
    expect(button("All").closest("[hidden]")).toBeNull();
});

test("temporarily removing every list clears the depth and preserves the requested path", async () => {
    const root = setup();
    const top = root.querySelector("ol")!;
    controller!.update(["electronics"]);
    top.remove();
    await Promise.resolve();
    expect(root.hasAttribute("data-depth")).toBe(false);
    root.append(top);
    await Promise.resolve();
    expect(root.dataset["depth"]).toBe("1");
    expect(document.activeElement).toBe(document.body);
});

test("a missing target cannot redirect pending focus to an unrelated list", () => {
    const root = setup(MENU, { controlled: true });
    button("Electronics").click();
    root.querySelector('[data-value="electronics"]')!.remove();
    controller!.update(["electronics"]);
    expect(root.dataset["depth"]).toBe("0");
    expect(document.activeElement).toBe(document.body);
});

test("a removed opener hands focus to the first usable control on return", () => {
    const root = setup(MENU, { controlled: true });
    controller!.update(["electronics"]);
    button("All").click();
    root.querySelector('[data-value="electronics"]')!.remove();
    controller!.update([]);
    expect(document.activeElement).toBe(root.querySelector('a[href="/gifts"]'));
});
