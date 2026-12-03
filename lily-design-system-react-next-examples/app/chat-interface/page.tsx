"use client";

// A chat interface (tasks.md P22-T29, spec/coss-ui-lessons item 6), ported from the SvelteKit reference. Scripted content only:
// nothing is sent to any service. The conversation is a ChatNav of ChatMessages; an earlier tool call failed and says so in
// words, with its error as an alert; a reply streams in word by word inside StreamingText, busy while it moves and announced once
// when it settles; and the ChatComposer sends on Enter and becomes Stop while a reply streams. Stopping keeps what had arrived
// and says it was stopped. e2e/chat-interface.spec.ts checks it by keyboard alone.

import { useEffect, useRef, useState } from "react";
import BackLink from "@lily/BackLink";
import ChatNav from "@lily/ChatNav";
import ChatList from "@lily/ChatList";
import ChatListItem from "@lily/ChatListItem";
import ChatMessage from "@lily/ChatMessage";
import ChatComposer from "@lily/ChatComposer";
import StreamingText from "@lily/StreamingText";
import ToolCall from "@lily/ToolCall";
import ToolCallName from "@lily/ToolCallName";
import ToolCallStatus from "@lily/ToolCallStatus";
import ToolCallInput from "@lily/ToolCallInput";
import ToolCallError from "@lily/ToolCallError";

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

const START: Message[] = [
    { id: 1, author: "you", text: "When does the Riverside pharmacy (invented) open on Saturday?" },
    {
        id: 2,
        author: "assistant",
        text: "I tried to check the pharmacy's opening hours, but the opening-hours service did not answer, so I cannot tell you. Please call the pharmacy, or try again later.",
    },
];

export default function ChatInterfacePage() {
    const [messages, setMessages] = useState<Message[]>(START);
    const [draft, setDraft] = useState("");
    const [streaming, setStreaming] = useState(false);
    const [streamed, setStreamed] = useState("");
    const [ready, setReady] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const words = useRef<string[]>([]);
    const sofar = useRef("");
    const replyIndex = useRef(0);
    const nextId = useRef(3);
    useEffect(() => setReady(true), []);
    useEffect(() => () => clearTimeout(timer.current), []);

    function finish(stopped: boolean) {
        clearTimeout(timer.current);
        const text = sofar.current;
        setMessages((list) => [
            ...list,
            { id: nextId.current++, author: "assistant", text, stopped },
        ]);
        sofar.current = "";
        setStreamed("");
        setStreaming(false);
    }

    function step() {
        const word = words.current.shift();
        if (word === undefined) return finish(false);
        sofar.current += word;
        setStreamed(sofar.current);
        timer.current = setTimeout(step, WORD_MS);
    }

    function send(text: string) {
        setMessages((list) => [
            ...list,
            { id: nextId.current++, author: "you", text: text.trim() },
        ]);
        setDraft("");
        words.current = REPLIES[replyIndex.current++ % REPLIES.length].split(/(?<= )/);
        sofar.current = "";
        setStreamed("");
        setStreaming(true);
        timer.current = setTimeout(step, WORD_MS);
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Chat interface</h1>
            <p>
                A scripted conversation with an invented assistant. Nothing you type is sent
                anywhere, and the replies are fixed text.
            </p>

            <ChatNav label="Conversation">
                <ChatList label="Messages">
                    {messages.map((message) => (
                        <ChatListItem key={message.id}>
                            <ChatMessage
                                label={AUTHOR[message.author]}
                                data-author={message.author}
                            >
                                <h2 className="chat-message-author">{AUTHOR[message.author]}</h2>
                                {message.id === 2 && (
                                    // The tool call that failed, before the reply that explains it.
                                    <ToolCall
                                        status="error"
                                        open
                                        summary={
                                            <>
                                                <ToolCallName>opening_hours</ToolCallName>
                                                <ToolCallStatus status="error">
                                                    Failed
                                                </ToolCallStatus>
                                            </>
                                        }
                                    >
                                        <ToolCallInput label="Input">
                                            <pre>
                                                {
                                                    '{ "place": "Riverside pharmacy", "day": "Saturday" }'
                                                }
                                            </pre>
                                        </ToolCallInput>
                                        <ToolCallError>
                                            The opening-hours service did not answer within 10
                                            seconds.
                                        </ToolCallError>
                                    </ToolCall>
                                )}
                                <p className="chat-message-text">{message.text}</p>
                                {message.stopped && (
                                    <p className="chat-message-stopped">
                                        Stopped before the reply was complete.
                                    </p>
                                )}
                            </ChatMessage>
                        </ChatListItem>
                    ))}
                    {streaming && (
                        <ChatListItem current>
                            <ChatMessage
                                label={AUTHOR.assistant}
                                data-author="assistant"
                            >
                                <h2 className="chat-message-author">{AUTHOR.assistant}</h2>
                                <StreamingText
                                    label="Reply"
                                    streaming={streaming}
                                >
                                    <p className="chat-message-text">{streamed}</p>
                                </StreamingText>
                            </ChatMessage>
                        </ChatListItem>
                    )}
                </ChatList>
            </ChatNav>

            <ChatComposer
                label="Message"
                sendLabel="Send"
                stopLabel="Stop"
                value={draft}
                onChange={setDraft}
                busy={streaming}
                disabled={!ready}
                onSend={send}
                onStop={() => finish(true)}
            />
        </main>
    );
}
