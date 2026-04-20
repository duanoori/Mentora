document.getElementById("user-input").addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});

function addMessage(text, sender) {
    let chatBox = document.getElementById("chat-box");

    let wrapper = document.createElement("div");
    wrapper.style.display = "flex";
    wrapper.style.alignItems = "flex-end";
    wrapper.style.gap = "8px";
    wrapper.style.justifyContent = sender === "user" ? "flex-end" : "flex-start";

    let msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.innerText = text;

    let avatar = document.createElement("div");
    avatar.innerText = sender === "user" ? "🧑" : "🤖";
    avatar.style.fontSize = "18px";

    if (sender === "user") {
        wrapper.appendChild(msg);
        wrapper.appendChild(avatar);
    } else {
        wrapper.appendChild(avatar);
        wrapper.appendChild(msg);
    }

    chatBox.appendChild(wrapper);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function showTyping() {
    let chatBox = document.getElementById("chat-box");

    let typing = document.createElement("div");
    typing.classList.add("message", "bot", "typing");
    typing.innerText = "Mentora is thinking...";

    typing.id = "typing";
    chatBox.appendChild(typing);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTyping() {
    let typing = document.getElementById("typing");
    if (typing) typing.remove();
}

async function sendMessage() {
    let input = document.getElementById("user-input");
    let message = input.value;

    if (!message) return;

    addMessage(message, "user");
    input.value = "";

    showTyping();

    const response = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: message })
    });

    const data = await response.json();

    removeTyping();
    addMessage(data.response, "bot");
}