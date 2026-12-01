const API_URL =
  "https://healthygo-c4gh.netlify.app/.netlify/functions/chat";
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const typingIndicator = document.getElementById("typingIndicator");
const clearChat = document.getElementById("clearChat");

function addMessage(message, sender) {

    const messageElement = document.createElement("div");

    messageElement.className = `message ${sender}-message`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = sender === "ai" ? "✦" : "U";

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("span");
    name.className = "sender-name";
    name.textContent = sender === "ai" ? "Healthy AI" : "You";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    // Prevent user input from being interpreted as HTML
    bubble.textContent = message;

    content.appendChild(name);
    content.appendChild(bubble);

    messageElement.appendChild(avatar);
    messageElement.appendChild(content);

    chatMessages.appendChild(messageElement);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


function getDemoResponse(message) {

    const question = message.toLowerCase();

    if (question.includes("heart")) {
        return "Heart rate refers to the number of times your heart beats per minute. It can change depending on your activity, emotions, and other factors.";
    }

    if (question.includes("sleep")) {
        return "Sleep is important for physical recovery, brain function, and overall wellbeing. Maintaining a consistent sleep schedule can support better health.";
    }

    if (question.includes("water")) {
        return "Water helps regulate body temperature, transport nutrients, and maintain normal body functions. Your hydration needs depend on several factors.";
    }

    if (question.includes("hello") || question.includes("hi")) {
        return "Hello! It's nice to have you here. What would you like to explore about health today?";
    }

    return "That's an interesting question! I'm currently running in demonstration mode. Once the AI backend is connected, I'll be able to provide more relevant and detailed answers.";
}


chatForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const message = userInput.value.trim();

    if (!message) return;

    addMessage(message, "user");

    userInput.value = "";

    typingIndicator.classList.add("active");

    setTimeout(function() {

        typingIndicator.classList.remove("active");

        const response = getDemoResponse(message);

        addMessage(response, "ai");

    }, 1200);

});


clearChat.addEventListener("click", function() {

    chatMessages.innerHTML = "";

    addMessage(
        "Hello again! I'm ready to help you explore health information. What would you like to ask?",
        "ai"
    );

});
