// The measured block size (height in a horizontal writing mode) of an element, border included, reported each time it
// changes (tasks.md P96-T13, P96-T14). An attachment: `<div {@attach blockSize((size) => (footer = size))}>`.
//
// The app owns the numbers: it measures its own bars with this and hands the sizes to the layout (AppShell) or to the
// root custom properties the themes read (`--lily-fixed-bar-block-start`, `--lily-fixed-bar-block-end`). An element
// that is not rendered (display: none, as an empty StickyFooter is) measures 0.
export function blockSize(report: (size: number) => void) {
    return (node: HTMLElement) => {
        const observer = new ResizeObserver(() => report(node.offsetHeight));
        observer.observe(node, { box: "border-box" });
        report(node.offsetHeight);
        return () => observer.disconnect();
    };
}
