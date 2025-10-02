const voiceButton = document.querySelector("#fa-microphone");
const sendMessageButton = document.querySelector(".fa-paper-plane");
const userPrompt = document.querySelector("#userPrompt");
const messageBody = document.querySelector("#messageBody");
const deleteChats = document.querySelector("#deleteChats");
const apiKey = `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`;
const url = `https://openrouter.ai/api/v1/chat/completions`;
let isEmpty = false;

sendMessageButton.addEventListener("click", () => {
    sendMessage();
});

const sendMessage = async () => {

    const userMessage = userPrompt.value.trim();

    if (userMessage === "") {
        isEmpty = true;
        return;
    };

    if (!isEmpty) {

        appendMessage("user", userMessage);
        inputEmpty();
        appendMessage("AI", "Typing...");

        try {

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'content-Type': "application/json",
                },
                body: JSON.stringify({
                    model: "openai/gpt-3.5-turbo",
                    messages: [
                        { role: "user", content: userMessage }
                    ]
                })
            });

            const OPEN_AI_DATA = await response.json();
            const AI_REPLY = OPEN_AI_DATA.choices[0].message.content;

            deletePreviousMessage();
            appendMessage("AI", AI_REPLY);

        } catch (error) {
            deletePreviousMessage();
            appendMessage("AI", "Error getting response, Try again");
        }

    }

}

const appendMessage = (sender, message, skipSave = false) => {
    const createMessage = document.createElement("div");
    createMessage.classList.add("message_box", sender);
    createMessage.textContent = message;
    messageBody.appendChild(createMessage);
    messageBody.scrollTop = messageBody.scrollHeight;

    if (!skipSave) {
        saveMessageHistory(sender, message);
    }
}

const deletePreviousMessage = () => {
    const AI_MESSAGES = document.querySelectorAll(".message_box.ai");

    if (AI_MESSAGES.length > 0) {
        AI_MESSAGES[AI_MESSAGES.length - 1].remove();
    }
}

const inputEmpty = () => {
    document.querySelector("#userPrompt").value = "";
}

const saveMessageHistory = (sender, message) => {
    if (!sender || !message) return;

    const messages = JSON.parse(localStorage.getItem("AL_CHAT_MESSAGES")) || [];

    messages.push({ sender, message });

    localStorage.setItem("AL_CHAT_MESSAGES", JSON.stringify(messages));
}

const loadMessages = () => {
    const saveMessages = JSON.parse(localStorage.getItem("AL_CHAT_MESSAGES")) || [];

    saveMessages.forEach((message) => {
        appendMessage(message.sender, message.message, true);
    });
}

deleteChats.addEventListener("click", () => {

    const confirmToDeleteChats = confirm("Are you sure you wanto delete this message");

    if (confirmToDeleteChats) {
        localStorage.removeItem("AL_CHAT_MESSAGES");
        location.reload();
    }
});

userPrompt.addEventListener("keypress", (e) => {
    if (e.key.toLowerCase() === "enter") {
        sendMessage();
    }
});

const deleteSelectedMessage = () => {
    messageBody.addEventListener("contextmenu", (e) => {
        const targetElem = e.target;

        if (targetElem.classList.contains("message_box")) {
            const confirmToDeleteSelectedMessage = confirm("Are you sure you want to delete this message?");

            if (confirmToDeleteSelectedMessage) {
                targetElem.remove();

                const messages = JSON.parse(localStorage.getItem("AL_CHAT_MESSAGES")) || [];

                const updateMessages = messages.filter((message) => {
                    return message.message !== targetElem.textContent;
                });

                localStorage.setItem("AL_CHAT_MESSAGES", JSON.stringify(updateMessages));
            }
        }
    });
}

deleteSelectedMessage();

loadMessages();