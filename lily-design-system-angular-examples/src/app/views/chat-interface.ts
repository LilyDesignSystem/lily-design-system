import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { ChatNav } from "../components/ChatNav";
import { ChatList } from "../components/ChatList";
import { ChatListItem } from "../components/ChatListItem";
import { ChatMessage } from "../components/ChatMessage";
import { ChatComposer } from "../components/ChatComposer";
import { StreamingText } from "../components/StreamingText";
import { ToolCall } from "../components/ToolCall";
import { ToolCallName } from "../components/ToolCallName";
import { ToolCallStatus } from "../components/ToolCallStatus";
import { ToolCallInput } from "../components/ToolCallInput";
import { ToolCallError } from "../components/ToolCallError";

// A chat interface (tasks.md P22-T29, spec/coss-ui-lessons item 6), ported from the SvelteKit reference. Scripted content only:
// nothing is sent to any service. The conversation is a ChatNav of ChatMessages; an earlier tool call failed and says so in
// words, with its error as an alert; a reply streams in word by word inside StreamingText, busy while it moves and announced once
// when it settles; and the ChatComposer sends on Enter and becomes Stop while a reply streams. Stopping keeps what had arrived
// and says it was stopped. e2e/chat-interface.spec.ts checks it by keyboard alone.

type Message = { id: number; author: "you" | "assistant"; text: string; stopped?: boolean };

const AUTHOR = { you: "You", assistant: "Assistant (scripted)" };
// The scripted replies, used in turn. A real service supplies its own; this page invents nothing about the question asked.
const REPLIES = [
    "This is a scripted example, so I cannot look anything up. In a real service, my answer would arrive here a few words at a time, and a screen reader would hear it once, when it is complete.",
    "Still scripted. You can stop a reply while it streams: the words that have arrived stay, and the message says it was stopped.",
    "One more scripted reply. Press Shift and Enter for a new line in your message; Enter on its own sends it.",
];
// One word every so often; a real stream arrives at the network's pace.
const WORD_MS = 120;

@Component({
    selector: "lily-chat-interface-page",
    standalone: true,
    imports: [
        BackLink,
        ChatNav,
        ChatList,
        ChatListItem,
        ChatMessage,
        ChatComposer,
        StreamingText,
        ToolCall,
        ToolCallName,
        ToolCallStatus,
        ToolCallInput,
        ToolCallError,
    ],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Chat interface</h1>
            <p>
                A scripted conversation with an invented assistant. Nothing you type is sent anywhere, and the replies are
                fixed text.
            </p>

            <lily-chat-nav label="Conversation">
                <lily-chat-list label="Messages">
                    @for (message of messages(); track message.id) {
                        <li lily-chat-list-item>
                            <lily-chat-message [label]="author[message.author]">
                                <h2 class="chat-message-author">{{ author[message.author] }}</h2>
                                @if (message.id === 2) {
                                    <!-- The tool call that failed, before the reply that explains it. -->
                                    <lily-tool-call status="error" [open]="true">
                                        <span toolCallSummary>
                                            <lily-tool-call-name>opening_hours</lily-tool-call-name>
                                            <lily-tool-call-status status="error">Failed</lily-tool-call-status>
                                        </span>
                                        <lily-tool-call-input label="Input"><pre>{{ toolInput }}</pre></lily-tool-call-input>
                                        <lily-tool-call-error>The opening-hours service did not answer within 10 seconds.</lily-tool-call-error>
                                    </lily-tool-call>
                                }
                                <p class="chat-message-text">{{ message.text }}</p>
                                @if (message.stopped) {
                                    <p class="chat-message-stopped">Stopped before the reply was complete.</p>
                                }
                            </lily-chat-message>
                        </li>
                    }
                    @if (streaming()) {
                        <li lily-chat-list-item [current]="true">
                            <lily-chat-message [label]="author.assistant">
                                <h2 class="chat-message-author">{{ author.assistant }}</h2>
                                <lily-streaming-text label="Reply" [streaming]="streaming()">
                                    <p class="chat-message-text">{{ streamed() }}</p>
                                </lily-streaming-text>
                            </lily-chat-message>
                        </li>
                    }
                </lily-chat-list>
            </lily-chat-nav>

            <lily-chat-composer
                label="Message"
                sendLabel="Send"
                stopLabel="Stop"
                [(value)]="draft"
                [busy]="streaming()"
                [disabled]="!ready()"
                (send)="send($event)"
                (stop)="finish(true)"
            />
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ChatInterfacePage implements OnInit, OnDestroy {
    protected readonly author = AUTHOR;
    protected readonly toolInput = '{ "place": "Riverside pharmacy", "day": "Saturday" }';
    readonly messages = signal<Message[]>([
        {
            id: 1,
            author: "you",
            text: "When does the Riverside pharmacy (invented) open on Saturday?",
        },
        {
            id: 2,
            author: "assistant",
            text: "I tried to check the pharmacy's opening hours, but the opening-hours service did not answer, so I cannot tell you. Please call the pharmacy, or try again later.",
        },
    ]);
    readonly draft = signal("");
    readonly streaming = signal(false);
    readonly streamed = signal("");
    readonly ready = signal(false);
    private timer: ReturnType<typeof setTimeout> | undefined;
    private words: string[] = [];
    private replyIndex = 0;
    private nextId = 3;

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    ngOnDestroy() {
        clearTimeout(this.timer);
    }

    finish(stopped: boolean) {
        clearTimeout(this.timer);
        const text = this.streamed();
        this.messages.update((list) => [
            ...list,
            { id: this.nextId++, author: "assistant", text, stopped },
        ]);
        this.streamed.set("");
        this.streaming.set(false);
    }

    private step = () => {
        const word = this.words.shift();
        if (word === undefined) return this.finish(false);
        this.streamed.update((s) => s + word);
        this.timer = setTimeout(this.step, WORD_MS);
    };

    send(text: string) {
        this.messages.update((list) => [
            ...list,
            { id: this.nextId++, author: "you", text: text.trim() },
        ]);
        this.draft.set("");
        this.words = REPLIES[this.replyIndex++ % REPLIES.length].split(/(?<= )/);
        this.streamed.set("");
        this.streaming.set(true);
        this.timer = setTimeout(this.step, WORD_MS);
    }
}
