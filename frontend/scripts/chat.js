
const chatArea = document.getElementById("chatArea");
const messageInput = document.getElementById("messageInput");
const chatSendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");

let welcome = document.getElementById("welcome");

const conversation = [];

let isBusy = false;
let activeRequest = null;
let animationTimers = [];


// =====================================
// MESSAGE DISPLAY
// =====================================

function createMessage(text, sender, isError = false) {

    const messageDiv = document.createElement("div");
    messageDiv.className = "message " + sender;

    const bubble = document.createElement("div");

    bubble.className =
        "message-bubble" + (isError ? " error" : "");

    bubble.textContent = text;

    messageDiv.appendChild(bubble);
    chatArea.appendChild(messageDiv);

    chatArea.scrollTop = chatArea.scrollHeight;

    return messageDiv;
}


// =====================================
// BUTTON ANIMATIONS
// =====================================

function clearAnimationTimers() {

    animationTimers.forEach(clearTimeout);
    animationTimers = [];

}


function resetSendButton() {

    clearAnimationTimers();

    chatSendBtn.classList.remove(
        "sending",
        "loading",
        "generating"
    );

    chatSendBtn.setAttribute(
        "aria-label",
        "Send message"
    );

    isBusy = false;

}


function startSendAnimation() {

    clearAnimationTimers();

    isBusy = true;

    chatSendBtn.classList.remove(
        "sending",
        "loading",
        "generating"
    );

    chatSendBtn.classList.add("sending");

    animationTimers.push(setTimeout(() => {

        if (!isBusy) return;

        chatSendBtn.classList.remove("sending");
        chatSendBtn.classList.add("loading");

    }, 350));


    animationTimers.push(setTimeout(() => {

        if (!isBusy) return;

        chatSendBtn.classList.remove("loading");
        chatSendBtn.classList.add("generating");

        chatSendBtn.setAttribute(
            "aria-label",
            "Stop generating"
        );

    }, 1350));

}


// =====================================
// STOP GENERATION
// =====================================

function stopGeneration() {

    if (activeRequest) {

        activeRequest.abort();
        activeRequest = null;

    }

    resetSendButton();

}


// =====================================
// SEND MESSAGE
// =====================================

async function sendMessage() {

    const text = messageInput.value.trim();

    if (!text || isBusy) return;

    if (welcome) {

        welcome.remove();
        welcome = null;

    }

    const userMessage = {
        role: "user",
        content: text
    };

    conversation.push(userMessage);

    createMessage(text, "user");

    messageInput.value = "";
    messageInput.style.height = "auto";
    messageInput.style.overflowY = "hidden";

    startSendAnimation();

    const controller = new AbortController();

    activeRequest = controller;

    try {

        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                messages: conversation
            }),

            signal: controller.signal

        });


        const data = await response.json().catch(() => ({}));


        if (!response.ok) {

            throw new Error(
                data.error || `Server error (${response.status})`
            );

        }


        if (controller.signal.aborted) return;


        if (
            typeof data.response !== "string" ||
            !data.response.trim()
        ) {

            throw new Error(
                "CODEX AI returned an empty response."
            );

        }


        const answer = data.response;

        conversation.push({
            role: "assistant",
            content: answer
        });

        createMessage(answer, "assistant");


    } catch (error) {

        if (error.name === "AbortError") return;

        // Remove the failed user message from conversation history.
        if (conversation[conversation.length - 1] === userMessage) {
            conversation.pop();
        }

        createMessage(
            error.message ||
            "I couldn't connect to the CODEX AI server.",
            "assistant",
            true
        );

        console.error("CODEX AI:", error);


    } finally {

        if (activeRequest === controller) {

            activeRequest = null;

            resetSendButton();

        }

    }

}


// =====================================
// SEND / STOP BUTTON
// =====================================

chatSendBtn.addEventListener("click", () => {

    if (isBusy) {

        stopGeneration();
        return;

    }

    sendMessage();

});


// =====================================
// ENTER TO SEND
// =====================================

messageInput.addEventListener("keydown", event => {

    if (
        event.key === "Enter" &&
        !event.shiftKey
    ) {

        event.preventDefault();

        chatSendBtn.click();

    }

});


// =====================================
// SUGGESTION BUTTONS
// =====================================

function setupSuggestions() {

    document.querySelectorAll(".suggestion").forEach(button => {

        button.addEventListener("click", () => {

            messageInput.value =
                button.dataset.prompt || "";

            messageInput.focus();

            messageInput.dispatchEvent(
                new Event("input")
            );

        });

    });

}

setupSuggestions();


// =====================================
// NEW CHAT
// =====================================

newChatBtn.addEventListener("click", () => {

    if (activeRequest) {

        stopGeneration();

    }

    conversation.length = 0;

    chatArea.innerHTML = "";

    const section = document.createElement("section");

    section.className = "welcome";
    section.id = "welcome";

    section.innerHTML = `
        <div class="welcome-mark">✦</div>

        <h1>What are we building today?</h1>

        <p>
            Ask me about coding, game development,
            or anything else.
        </p>

        <div class="suggestions">

            <button
                class="suggestion"
                type="button"
                data-prompt="Teach me JavaScript step by step."
            >
                Teach me JavaScript
            </button>

            <button
                class="suggestion"
                type="button"
                data-prompt="Help me build a Roblox game system."
            >
                Build a Roblox system
            </button>

            <button
                class="suggestion"
                type="button"
                data-prompt="Help me create a Minecraft Bedrock add-on."
            >
                Minecraft add-ons
            </button>

        </div>
    `;

    chatArea.appendChild(section);

    welcome = section;

    setupSuggestions();

    messageInput.value = "";
    messageInput.focus();

});
