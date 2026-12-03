// The chat interface page (tasks.md P22-T29), the HTML app's script, in a file so a strict Content Security Policy needs no 'unsafe-inline'. Scripted
// content only: nothing is sent to any service. The HTML catalog's chat-composer ships markup only, so this script adds what it
// leaves to the page: Enter sends, Shift+Enter keeps a new line, Enter during IME composition is ignored, the textarea grows
// with its lines (1 to 8), and the one button is Send (submit, disabled when empty) or, while a reply streams, Stop. A reply
// streams a word at a time inside a StreamingText live region, aria-busy while it moves, so it is announced once when it
// settles; Stop keeps the words that arrived and says the reply was stopped. Text is set with textContent.
(function () {
    "use strict";

    var REPLIES = [
        "This is a scripted example, so I cannot look anything up. In a real service, my answer would arrive here a few words at a time, and a screen reader would hear it once, when it is complete.",
        "Still scripted. You can stop a reply while it streams: the words that have arrived stay, and the message says it was stopped.",
        "One more scripted reply. Press Shift and Enter for a new line in your message; Enter on its own sends it.",
    ];
    var ASSISTANT = "Assistant (scripted)";
    var WORD_MS = 120;
    var list = document.getElementById("chat-messages");
    var form = document.getElementById("chat-composer");
    var input = form.querySelector(".chat-composer-input");
    var button = form.querySelector(".chat-composer-button");
    var label = button.querySelector(".chat-composer-button-label");
    var busy = false;
    var timer;
    var words = [];
    var replyIndex = 0;
    var streaming = null; // { item, text, region }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function message(author, name, text) {
        var item = el("li", "chat-list-item");
        var article = el("article", "chat-message");
        article.setAttribute("aria-label", name);
        article.setAttribute("data-author", author);
        article.appendChild(el("h2", "chat-message-author", name));
        if (text !== undefined) article.appendChild(el("p", "chat-message-text", text));
        item.appendChild(article);
        list.appendChild(item);
        return { item: item, article: article };
    }

    function draw() {
        var lines = input.value.split("\n").length;
        input.rows = Math.min(8, Math.max(1, lines));
        button.type = busy ? "button" : "submit";
        button.setAttribute("data-state", busy ? "stop" : "send");
        label.textContent = busy ? "Stop" : "Send";
        button.disabled = !busy && input.value.trim() === "";
    }

    function finish(stopped) {
        clearTimeout(timer);
        var done = streaming;
        streaming = null;
        busy = false;
        // The settled reply replaces the live region with plain text, so nothing more is announced.
        var text = done.text.textContent;
        done.region.remove();
        done.item.removeAttribute("aria-current");
        done.article.appendChild(el("p", "chat-message-text", text));
        if (stopped)
            done.article.appendChild(
                el("p", "chat-message-stopped", "Stopped before the reply was complete."),
            );
        draw();
    }

    function step() {
        var word = words.shift();
        if (word === undefined) return finish(false);
        streaming.text.textContent += word;
        timer = setTimeout(step, WORD_MS);
    }

    function send() {
        if (busy || input.value.trim() === "") return;
        message("you", "You", input.value.trim());
        input.value = "";
        words = REPLIES[replyIndex++ % REPLIES.length].split(/(?<= )/);
        var reply = message("assistant", ASSISTANT);
        reply.item.setAttribute("aria-current", "true");
        var region = el("div", "streaming-text");
        region.setAttribute("role", "status");
        region.setAttribute("aria-live", "polite");
        region.setAttribute("aria-atomic", "true");
        region.setAttribute("aria-label", "Reply");
        region.setAttribute("aria-busy", "true");
        region.setAttribute("data-streaming", "true");
        var text = el("p", "chat-message-text", "");
        region.appendChild(text);
        reply.article.appendChild(region);
        streaming = { item: reply.item, article: reply.article, region: region, text: text };
        busy = true;
        draw();
        timer = setTimeout(step, WORD_MS);
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        send();
    });
    button.addEventListener("click", function (event) {
        if (!busy) return;
        event.preventDefault();
        finish(true);
    });
    input.addEventListener("input", draw);
    input.addEventListener("keydown", function (event) {
        if (event.key !== "Enter") return;
        if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
        // IME: Enter that confirms a composition must not send.
        if (event.isComposing || event.keyCode === 229) return;
        event.preventDefault();
        send();
    });

    input.disabled = false;
    draw();
})();
