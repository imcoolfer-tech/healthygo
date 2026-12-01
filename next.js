
const API_URL =
    "https://healthygo-c4gh.netlify.app/.netlify/functions/chat";

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const typingIndicator = document.getElementById("typingIndicator");
const clearChat = document.getElementById("clearChat");

// Menampilkan pesan pada halaman chat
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

    // Mencegah pesan dibaca sebagai HTML
    bubble.textContent = message;

    content.appendChild(name);
    content.appendChild(bubble);

    messageElement.appendChild(avatar);
    messageElement.appendChild(content);

    chatMessages.appendChild(messageElement);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageElement;
}

// Mengirim pesan ke AI melalui Netlify
chatForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const message = userInput.value.trim();

    if (!message) return;

    // Tampilkan pesan pengguna
    addMessage(message, "user");

    userInput.value = "";

    // Tampilkan indikator AI sedang berpikir
    typingIndicator.classList.add("active");

    try {

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "AI gagal memberikan respons."
            );
        }

        if (!data.reply) {
            throw new Error("Jawaban AI kosong.");
        }

        // Tampilkan jawaban AI
        addMessage(data.reply, "ai");

    } catch (error) {

        console.error("Healthy AI Error:", error);

        addMessage(
            "Maaf, Healthy AI sedang mengalami gangguan. Silakan coba kembali beberapa saat lagi.",
            "ai"
        );

    } finally {

        // Hilangkan indikator berpikir
        typingIndicator.classList.remove("active");

    }

});

// Membersihkan percakapan
clearChat.addEventListener("click", function() {

    chatMessages.innerHTML = "";

    addMessage(
        "Hello again! I'm ready to help you explore health information. What would you like to ask?",
        "ai"
    );

});
