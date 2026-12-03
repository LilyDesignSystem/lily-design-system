// The chat interface (tasks.md P22-T29), as an Alpine component. Scripted content only: nothing is sent to any service. The HTML
// catalog's chat-composer ships markup only, so this component adds what it leaves to the page: Enter sends, Shift+Enter keeps a
// new line, Enter during IME composition is ignored, the textarea grows with its lines (1 to 8), and the one button is Send
// (submit, disabled when empty) or, while a reply streams, Stop. A reply streams a word at a time; Stop keeps the words that
// arrived and says the reply was stopped. e2e/chat-interface.spec.ts checks it.

const REPLIES = [
    "This is a scripted example, so I cannot look anything up. In a real service, my answer would arrive here a few words at a time, and a screen reader would hear it once, when it is complete.",
    "Still scripted. You can stop a reply while it streams: the words that have arrived stay, and the message says it was stopped.",
    "One more scripted reply. Press Shift and Enter for a new line in your message; Enter on its own sends it.",
];
const WORD_MS = 120;

export default (Alpine) =>
    Alpine.data("lilyChatInterface", () => ({
        messages: [],
        draft: "",
        busy: false,
        replyIndex: 0,
        nextId: 0,
        words: [],
        timer: undefined,
        ready: false,
        init() {
            this.ready = true;
        },
        rows() {
            return Math.min(8, Math.max(1, this.draft.split("\n").length));
        },
        enter(event) {
            if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
            // IME: Enter that confirms a composition must not send.
            if (event.isComposing || event.keyCode === 229) return;
            event.preventDefault();
            this.send();
        },
        streaming() {
            return this.messages.find((m) => m.streaming);
        },
        send() {
            if (this.busy || this.draft.trim() === "") return;
            this.messages.push({
                id: this.nextId++,
                author: "you",
                name: "You",
                text: this.draft.trim(),
            });
            this.draft = "";
            this.words = REPLIES[this.replyIndex++ % REPLIES.length].split(/(?<= )/);
            this.messages.push({
                id: this.nextId++,
                author: "assistant",
                name: "Assistant (scripted)",
                text: "",
                streaming: true,
                stopped: false,
            });
            this.busy = true;
            this.timer = setTimeout(() => this.step(), WORD_MS);
        },
        step() {
            const word = this.words.shift();
            if (word === undefined) return this.finish(false);
            this.streaming().text += word;
            this.timer = setTimeout(() => this.step(), WORD_MS);
        },
        finish(stopped) {
            clearTimeout(this.timer);
            const m = this.streaming();
            if (!m) return;
            m.streaming = false;
            m.stopped = stopped;
            this.words = [];
            this.busy = false;
        },
    }));
