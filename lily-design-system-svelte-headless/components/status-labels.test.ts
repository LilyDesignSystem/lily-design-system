import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { expect, test } from "vitest";
import AiLabel from "./AiLabel/AiLabel.svelte";
import Badge from "./Badge/Badge.svelte";
import BannerBox from "./BannerBox/BannerBox.svelte";
import EmptyState from "./EmptyState/EmptyState.svelte";
import InfoState from "./InfoState/InfoState.svelte";
import Loading from "./Loading/Loading.svelte";
import Statistic from "./Statistic/Statistic.svelte";
import StatusTag from "./StatusTag/StatusTag.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Saved</span>" }));
test("the indicator uses its translated text when the accessible label is blank", async () => {
    const { rerender } = render(AiLabel, { props: { text: "Généré par IA", label: " " } });
    const indicator = screen.getByRole("img", { name: "Généré par IA" });
    await rerender({ text: "Résumé", label: "Résumé généré par IA", "aria-label": " " });
    expect(indicator.getAttribute("aria-label")).toBe("Résumé généré par IA");
});

test("a badge switches between plain text, named image and live status without leaving a stale name", async () => {
    const { container, rerender } = render(Badge, { props: { children, label: "  " } });
    const badge = container.firstElementChild!;
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.hasAttribute("aria-label")).toBe(false);
    await rerender({ "aria-label": "Saved changes" });
    expect(screen.getByRole("img", { name: "Saved changes" })).toBe(badge);
    await rerender({ live: true, "aria-label": "  " });
    expect(screen.getByRole("status")).toBe(badge);
    expect(badge.hasAttribute("aria-label")).toBe(false);
});

test.each([
    ["BannerBox", BannerBox],
    ["EmptyState", EmptyState],
] as const)("%s only groups content when it has a name", async (_, Subject) => {
    const { container, rerender } = render(Subject, { props: { children, label: "   " } });
    const wrapper = container.firstElementChild!;
    expect(wrapper.hasAttribute("role")).toBe(false);
    expect(wrapper.hasAttribute("aria-label")).toBe(false);
    await rerender({ "aria-label": "Search" });
    expect(screen.getByRole("group", { name: "Search" })).toBe(wrapper);
    await rerender({ "aria-label": undefined, "aria-labelledby": "caption" });
    expect(wrapper.getAttribute("role")).toBe("group");
    expect(wrapper.hasAttribute("aria-label")).toBe(false);
});

test("a blank override preserves the status title", () => {
    render(InfoState, { props: { label: " ", title: "No results", "aria-label": " " } });
    expect(screen.getByRole("status", { name: "No results" })).toBeTruthy();
});

test("a blank override keeps the statistic's label in sync with the displayed value", async () => {
    const { rerender } = render(Statistic, { props: { title: "Visits", value: "0", label: " " } });
    const group = screen.getByRole("group", { name: "Visits: 0" });
    await rerender({ value: "2", "aria-label": " " });
    expect(group.getAttribute("aria-label")).toBe("Visits: 2");
});

test("blank context adds no hidden prefix or spacer to the status tag", () => {
    const { container } = render(StatusTag, { props: { children, label: "  " } });
    expect(container.firstElementChild?.textContent).toBe("Saved");
    expect(container.querySelector(".screen-reader-span")).toBeNull();
});

test("updating live settings keeps a meaningful loading label", async () => {
    const { rerender } = render(Loading, {
        props: { label: "Saving", "aria-label": " ", children },
    });
    const status = screen.getByRole("status", { name: "Saving" });
    await rerender({ atomic: false, live: "off", label: " " });
    expect(status.hasAttribute("aria-label")).toBe(false);
    expect(status.getAttribute("aria-live")).toBe("off");
    expect(status.getAttribute("aria-atomic")).toBe("false");
});
