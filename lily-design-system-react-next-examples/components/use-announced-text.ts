import { useEffect, useState } from "react";

/** Announce a burst of edits once. Clear obsolete messages immediately. */
export function useAnnouncedText(text: string, delay: number) {
    const [announced, setAnnounced] = useState(text);
    useEffect(() => {
        if (text === announced) return;
        if (!text || delay <= 0) {
            setAnnounced(text);
            return;
        }
        const timer = setTimeout(() => setAnnounced(text), delay);
        return () => clearTimeout(timer);
    }, [text, announced, delay]);
    return announced;
}
