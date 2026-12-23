import { fireEvent, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import ScrollerBase from "./ScrollerBase";
import ScrollerVideo from "./ScrollerVideo";
import VideoPlayer from "./VideoPlayer";

class Observer {
    static last: Observer;
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    constructor(private callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        Observer.last = this;
    }
    sample(target: Element, ...ratios: number[]) {
        this.callback(
            ratios.map((intersectionRatio) => ({
                target,
                intersectionRatio,
                isIntersecting: intersectionRatio > 0,
            })),
        );
    }
}
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

test("autoplay uses the final sample and requires at least half of this video to be visible", () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    const { container } = render(
        <VideoPlayer
            src="/demo.mp4"
            label="Lesson"
            autoplay
        />,
    );
    const video = container.querySelector("video")!;
    const play = vi.spyOn(video, "play").mockResolvedValue(undefined);
    const pause = vi.spyOn(video, "pause").mockImplementation(() => {});
    Observer.last.sample(video, 0.7, 0.49);
    Observer.last.sample(document.createElement("video"), 1);
    expect(play).not.toHaveBeenCalled();
    expect(pause).toHaveBeenCalledOnce();
    Observer.last.sample(video, 0.5);
    expect(play).toHaveBeenCalledOnce();
});

test("source changes take a fresh visibility sample and retired observers cannot restart playback", () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    const view = (src: string) => (
        <VideoPlayer
            src={src}
            label="Lesson"
            autoplay
        />
    );
    const { container, rerender, unmount } = render(view("/one.mp4"));
    const video = container.querySelector("video")!;
    const play = vi.spyOn(video, "play").mockResolvedValue(undefined);
    const first = Observer.last;
    rerender(view("/two.mp4"));
    const second = Observer.last;
    expect(first.disconnect).toHaveBeenCalledOnce();
    expect(second.observe).toHaveBeenCalledWith(video);
    first.sample(video, 1);
    expect(play).not.toHaveBeenCalled();
    second.sample(video, 1);
    unmount();
    second.sample(video, 1);
    expect(play).toHaveBeenCalledOnce();
});

test("late metadata and duration changes seek to the latest scroll position", () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    const { container } = render(
        <ScrollerVideo
            label="Tour"
            src="/tour.mp4"
            alt="Bridge"
        >
            <p>Cross</p>
        </ScrollerVideo>,
    );
    const video = container.querySelector("video")!;
    container.querySelector(".scroller-base")!.getBoundingClientRect = () =>
        new DOMRect(0, 0, 100, window.innerHeight);
    fireEvent.scroll(window);
    expect(video.currentTime).toBe(0);
    const duration = vi.spyOn(video, "duration", "get").mockReturnValue(60);
    fireEvent.loadedMetadata(video);
    expect(video.currentTime).toBe(30);
    duration.mockReturnValue(90);
    fireEvent.durationChange(video);
    expect(video.currentTime).toBe(45);
});

test("progress tracks viewport changes without IntersectionObserver and stops on unmount", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const report = vi.fn();
    const { container, unmount } = render(
        <ScrollerBase onProgressChange={report}>
            <p>Step</p>
        </ScrollerBase>,
    );
    container.firstElementChild!.getBoundingClientRect = () =>
        new DOMRect(0, 0, 100, window.innerHeight);
    fireEvent.resize(window);
    expect(report).toHaveBeenLastCalledWith(0.5);
    report.mockClear();
    unmount();
    fireEvent.scroll(window);
    fireEvent.resize(window);
    expect(report).not.toHaveBeenCalled();
});

test("a queued resize cannot report after unmount", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    vi.stubGlobal("ResizeObserver", Observer);
    const report = vi.fn();
    const { container, unmount } = render(
        <ScrollerBase onProgressChange={report}>
            <p>Step</p>
        </ScrollerBase>,
    );
    const root = container.firstElementChild!;
    expect(report).toHaveBeenCalled();
    const observer = Observer.last;
    report.mockClear();
    observer.sample(root, 1);
    expect(report).toHaveBeenCalledOnce();
    unmount();
    observer.sample(root, 1);
    expect(report).toHaveBeenCalledOnce();
});

test("new steps are observed and reported in current order, ignoring removals and cleanup", async () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    const report = vi.fn();
    const view = (names: string[]) => (
        <ScrollerBase onIndexChange={report}>
            {names.map((name) => (
                <p key={name}>{name}</p>
            ))}
        </ScrollerBase>
    );
    const { container, rerender, unmount } = render(view(["one", "two"]));
    const first = container.querySelector("p")!;
    const second = first.nextElementSibling!;
    const observer = Observer.last;
    rerender(view(["three", "one"]));
    await Promise.resolve();
    expect(observer.observe).toHaveBeenCalledWith(container.querySelector("p"));
    expect(observer.unobserve).toHaveBeenCalledWith(second);
    observer.sample(first, 1);
    expect(report).toHaveBeenLastCalledWith(1);
    observer.sample(second, 1);
    unmount();
    observer.sample(first, 1);
    expect(report).toHaveBeenCalledOnce();
});

test("an inline callback change does not restart measurement or replay progress", () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    const report = vi.fn();
    const view = (id: number) => (
        <ScrollerBase onProgressChange={(p) => report(id, p)}>
            <p>Step</p>
        </ScrollerBase>
    );
    const { rerender } = render(view(1));
    report.mockClear();
    rerender(view(2));
    expect(report).not.toHaveBeenCalled();
    fireEvent.scroll(window);
    expect(report).toHaveBeenCalledWith(2, expect.any(Number));
});
