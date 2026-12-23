// Capture focus before a consumer callback. After the DOM update, focus
// the response only if the consumer has not chosen another destination.
export function responseFocus(response: HTMLElement | undefined) {
    if (!response) return;
    const root = response.getRootNode() as Document | ShadowRoot;
    const doc = response.ownerDocument;
    const previous = root.activeElement ?? doc.activeElement;
    return () => {
        const current = root.activeElement ?? doc.activeElement;
        if (current && current !== previous && current !== doc.body) return;
        if (response.isConnected && !response.closest("[hidden], [inert]")) response.focus();
    };
}
