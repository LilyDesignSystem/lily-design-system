import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/TabBar.vue";

describe("TabBar", () => {
    test("renders a tablist", () => {
        render(Subject, {
            props: { label: "Settings" },
            slots: {
                default:
                    "<button role='tab' tabindex='-1'>General</button><button role='tab' tabindex='-1'>Advanced</button>",
            },
        });
        expect(screen.getByRole("tablist")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, {
            props: { label: "Settings" },
            slots: {
                default:
                    "<button role='tab' tabindex='-1'>General</button><button role='tab' tabindex='-1'>Advanced</button>",
            },
        });
        expect(screen.getByRole("tablist").getAttribute("aria-label")).toBe("Settings");
    });

    test("renders children", () => {
        render(Subject, {
            props: { label: "Settings" },
            slots: {
                default:
                    "<button role='tab' tabindex='-1'>General</button><button role='tab' tabindex='-1'>Advanced</button>",
            },
        });
        expect(screen.getByText("General")).toBeTruthy();
        expect(screen.getByText("Advanced")).toBeTruthy();
    });

    test("arrow right navigates to next tab", () => {
        render(Subject, {
            props: { label: "Settings" },
            slots: {
                default:
                    "<button role='tab' tabindex='-1'>General</button><button role='tab' tabindex='-1'>Advanced</button>",
            },
        });
        const tabs = screen.getAllByRole("tab");
        tabs[0].focus();
        tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(document.activeElement).toBe(tabs[1]);
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "S", "data-testid": "tbar" },
            slots: {
                default:
                    "<button role='tab' tabindex='-1'>General</button><button role='tab' tabindex='-1'>Advanced</button>",
            },
        });
        expect(screen.getByTestId("tbar")).toBeTruthy();
    });
});

describe("TabBar — the shared tabs keys (P50-T25)", () => {
    function renderThree(o: { disabledMiddle?: boolean; rtl?: boolean; vertical?: boolean }) {
        render(Subject, {
            props: { label: "Settings" },
            attrs: {
                style: o.rtl ? "direction: rtl" : undefined,
                "aria-orientation": o.vertical ? "vertical" : undefined,
            },
            slots: {
                default:
                    "<button role='tab' tabindex='0'>One</button>" +
                    (o.disabledMiddle
                        ? "<button role='tab' tabindex='-1' disabled>Two</button>"
                        : "<button role='tab' tabindex='-1'>Two</button>") +
                    "<button role='tab' tabindex='-1'>Three</button>",
            },
        });
    }

    // tasks.md P50-T25: the shared tabs keys.
    const key = (el: Element, k: string) =>
        el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const tabs = () => Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]'));

    test("arrows wrap, Home and End jump, and a disabled tab is passed over", async () => {
        renderThree({ disabledMiddle: true });
        const [one, , three] = tabs();
        one.focus();
        key(one, "ArrowRight");
        expect(document.activeElement).toBe(three);
        key(three, "ArrowRight");
        expect(document.activeElement).toBe(one);
        key(one, "End");
        expect(document.activeElement).toBe(three);
        key(three, "Home");
        expect(document.activeElement).toBe(one);
    });

    test("right-to-left swaps the arrows", async () => {
        renderThree({ rtl: true });
        const [one, two] = tabs();
        one.focus();
        key(one, "ArrowLeft");
        expect(document.activeElement).toBe(two);
        key(two, "ArrowRight");
        expect(document.activeElement).toBe(one);
    });

    test("a vertical tab bar moves on Up and Down, not Left and Right", async () => {
        renderThree({ vertical: true });
        const [one, two] = tabs();
        one.focus();
        key(one, "ArrowRight");
        expect(document.activeElement).toBe(one);
        key(one, "ArrowDown");
        expect(document.activeElement).toBe(two);
        key(two, "ArrowUp");
        expect(document.activeElement).toBe(one);
    });
});
