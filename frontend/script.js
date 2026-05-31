/* --- Intersection Observer Framework for Scroll Animations --- */
document.addEventListener("DOMContentLoaded", function () {
    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    revealElements.forEach(element => observer.observe(element));
});

// App State Management
let userProfileState = null;
let chatHistoryState = [];
let generatedResultData = null; // Store for copy function

/* --- Dynamic AI Generation System Logic --- */
async function generateFutureMe(event) {
    event.preventDefault();

    // Element Node Mappings
    const form = document.getElementById("futureForm");
    const generateBtn = document.getElementById("generateBtn");
    const loading = document.getElementById("loadingState");
    const result = document.getElementById("resultState");
    const errorElement = document.getElementById("formError");

    // Form inputs
    const nameInput = document.getElementById("userName");
    const ageInput = document.getElementById("userAge");
    const goalInput = document.getElementById("userGoal");
    const struggleInput = document.getElementById("userStruggle");
    const horizonInput = document.getElementById("userHorizon");
    const toneInput = document.querySelector('input[name="tone"]:checked');

    // Values
    const name = nameInput.value.trim();
    const age = ageInput.value.trim();
    const goal = goalInput.value.trim();
    const struggle = struggleInput.value.trim();
    const oneYearVision = horizonInput.value.trim();
    const tone = toneInput ? toneInput.value : "Motivational";

    // Simple validation validation
    if (!name || !age || !goal || !struggle || !oneYearVision) {
        showError("Please complete all parameters to synchronize metrics.");
        return;
    }
    errorElement.style.display = "none";

    // Disable form interactions & show loader
    setFormLoading(true);

    try {
        const response = await fetch("/api/generate-futureme", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                age,
                goal,
                struggle,
                oneYearVision,
                tone
            })
        });

        const resultData = await response.json();

        if (!response.ok || !resultData.success) {
            throw new Error(resultData.error || "FutureMe could not respond right now. Try again.");
        }

        const data = resultData.data;
        generatedResultData = data; // Cache for copying
        
        // Save profile state for chat context
        userProfileState = {
            name,
            age,
            goal,
            struggle,
            oneYearVision,
            tone
        };

        // Populate Result Card DOM
        document.getElementById("outputMessage").innerHTML = `“${data.message}”`;
        document.getElementById("outputIdentity").textContent = data.futureIdentity;
        document.getElementById("outputHabit").textContent = data.habit;
        document.getElementById("outputWarning").textContent = data.warning;
        document.getElementById("outputMantra").textContent = data.mantra;

        // Populate Moves List
        const movesList = document.getElementById("outputMoves");
        movesList.innerHTML = ""; // Clear existing
        if (data.nextMoves && Array.isArray(data.nextMoves)) {
            data.nextMoves.forEach(move => {
                const li = document.createElement("li");
                li.textContent = move;
                movesList.appendChild(li);
            });
        }

        // State Transitions
        loading.style.display = "none";
        result.style.display = "block";
        
        // Unlock Chat Interface
        unlockChatInterface();

        // Enable Share Button
        const shareBtn = document.getElementById("shareResultBtn");
        if (shareBtn) shareBtn.removeAttribute("disabled");

        // Scroll smoothly to results
        result.scrollIntoView({ behavior: "smooth", block: "nearest" });
        showToast("Temporal Anchor Established.");

    } catch (error) {
        console.error("Generation Error:", error);
        showError(error.message || "FutureMe could not respond right now. Try again.");
        setFormLoading(false);
    }
}

// Control loading states during submission
function setFormLoading(isLoading) {
    const form = document.getElementById("futureForm");
    const loading = document.getElementById("loadingState");
    const generateBtn = document.getElementById("generateBtn");

    if (isLoading) {
        form.style.display = "none";
        loading.style.display = "block";
        generateBtn.setAttribute("disabled", "true");
    } else {
        form.style.display = "block";
        loading.style.display = "none";
        generateBtn.removeAttribute("disabled");
    }
}

function showError(msg) {
    const errorElement = document.getElementById("formError");
    errorElement.textContent = msg;
    errorElement.style.display = "block";
    errorElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Reset form and UI state for new generation
function resetFutureMeForm() {
    const form = document.getElementById("futureForm");
    const result = document.getElementById("resultState");
    const generateBtn = document.getElementById("generateBtn");

    // Reset State
    userProfileState = null;
    chatHistoryState = [];
    generatedResultData = null;

    // Reset Elements
    form.reset();
    form.style.display = "block";
    result.style.display = "none";
    generateBtn.removeAttribute("disabled");

    // Lock chat back down
    lockChatInterface();

    // Disable share button
    const shareBtn = document.getElementById("shareResultBtn");
    if (shareBtn) shareBtn.setAttribute("disabled", "true");

    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    showToast("Mirror Parameters Reset.");
}

// Enable chat controls after user identity is generated
function unlockChatInterface() {
    const chatInput = document.getElementById("chatInput");
    const sendChatBtn = document.getElementById("sendChatBtn");
    const chatStatus = document.getElementById("chatStatusText");
    const chatStream = document.getElementById("chatStream");

    chatInput.removeAttribute("disabled");
    chatInput.placeholder = "Ask your FutureMe anything...";
    sendChatBtn.removeAttribute("disabled");

    if (userProfileState) {
        chatStatus.textContent = `Connected to ${userProfileState.name}'s Future Self (${userProfileState.tone} tone).`;
    }

    // Set first greeting message in chat
    chatStream.innerHTML = "";
    appendChatBubble("future", `Hello ${userProfileState.name}. I am the version of you who achieved our vision of ${userProfileState.oneYearVision}. Let's discuss how you'll bridge the gap. What is on your mind?`);
}

// Disable chat controls
function lockChatInterface() {
    const chatInput = document.getElementById("chatInput");
    const sendChatBtn = document.getElementById("sendChatBtn");
    const chatStatus = document.getElementById("chatStatusText");
    const chatStream = document.getElementById("chatStream");

    chatInput.setAttribute("disabled", "true");
    chatInput.placeholder = "Generate FutureMe first to unlock chat...";
    sendChatBtn.setAttribute("disabled", "true");
    chatStatus.textContent = "Synchronize your temporal profile above to open the dialogue.";

    chatStream.innerHTML = `<div class="chat-bubble future italic">“Awaiting quantum anchor link... Configure your mirror parameters above to initiate contact.”</div>`;
}

// Transition focus from results to Chat Section
function startChatWithFutureMe() {
    const chatSection = document.getElementById("chat");
    const chatInput = document.getElementById("chatInput");

    chatSection.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
        chatInput.focus();
    }, 800);
}

/* --- Chat Protocol Engine --- */
async function sendChatMessage() {
    const chatInput = document.getElementById("chatInput");
    const sendBtn = document.getElementById("sendChatBtn");
    const query = chatInput.value.trim();

    if (!query || !userProfileState) return;

    // Clear input
    chatInput.value = "";
    
    // Disable inputs during transmission
    chatInput.setAttribute("disabled", "true");
    sendBtn.setAttribute("disabled", "true");

    // Render User Message
    appendChatBubble("user", query);

    // Show Typing Indicator
    const typingIndicator = showTypingIndicator();

    try {
        const response = await fetch("/api/chat-futureme", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userProfile: userProfileState,
                chatHistory: chatHistoryState,
                question: query
            })
        });

        const data = await response.json();

        // Remove Typing Indicator
        typingIndicator.remove();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "FutureMe could not respond right now. Try again.");
        }

        // Render response
        appendChatBubble("future", data.reply);

        // Update history cache
        chatHistoryState.push({ role: "user", message: query });
        chatHistoryState.push({ role: "futureme", message: data.reply });

    } catch (error) {
        console.error("Chat Error:", error);
        typingIndicator.remove();
        appendChatBubble("future", "Temporal transmission interrupted. FutureMe could not respond right now. Try again.");
    } finally {
        // Re-enable input
        chatInput.removeAttribute("disabled");
        sendBtn.removeAttribute("disabled");
        chatInput.focus();
    }
}

// Add message bubble to stream
function appendChatBubble(role, message) {
    const chatStream = document.getElementById("chatStream");
    const bubble = document.createElement("div");
    bubble.classList.add("chat-bubble", role);
    
    // Replace newlines with break tags for simple formatting
    const formattedMessage = message.replace(/\n/g, "<br>");
    bubble.innerHTML = formattedMessage;
    
    chatStream.appendChild(bubble);
    chatStream.scrollTop = chatStream.scrollHeight;
}

// Show a beautiful glowing dot typing indicator
function showTypingIndicator() {
    const chatStream = document.getElementById("chatStream");
    const indicator = document.createElement("div");
    indicator.classList.add("chat-bubble", "future", "typing-bubble");
    indicator.id = "typingIndicator";

    indicator.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;

    chatStream.appendChild(indicator);
    chatStream.scrollTop = chatStream.scrollHeight;
    return indicator;
}

function handleChatKeyDown(event) {
    if (event.key === "Enter") {
        sendChatMessage();
    }
}

/* --- Copy & Share Infrastructure --- */
function copyFutureMeResult() {
    if (!generatedResultData || !userProfileState) return;

    const data = generatedResultData;
    const profile = userProfileState;

    const copyText = `==============================
FUTUREME AI REFLECTION TRANSMISSION
==============================
Name: ${profile.name} (Age: ${profile.age})
Goal: ${profile.goal}
Tone: ${profile.tone}

[MESSAGE FROM YOUR FUTURE SELF]
"${data.message}"

[YOUR FUTURE IDENTITY]
${data.futureIdentity}

[TACTICAL NEXT STEPS]
1. ${data.nextMoves[0] || ""}
2. ${data.nextMoves[1] || ""}
3. ${data.nextMoves[2] || ""}

[HIGH IMPACT DAILY HABIT]
${data.habit}

[CRITICAL WARNING]
${data.warning}

[DAILY MANTRA]
${data.mantra}

------------------------------
Generated at FutureMe (Founder Labs)
==============================`;

    navigator.clipboard.writeText(copyText)
        .then(() => {
            showToast("Transmission copied to clipboard.");
        })
        .catch(err => {
            console.error("Clipboard Copy Failed:", err);
            // Fallback for older browsers or permission denials
            const tempTextarea = document.createElement("textarea");
            tempTextarea.value = copyText;
            document.body.appendChild(tempTextarea);
            tempTextarea.select();
            document.execCommand("copy");
            document.body.removeChild(tempTextarea);
            showToast("Transmission copied to clipboard.");
        });
}

/* --- Toast System Implementation --- */
let toastTimeout;
function showToast(message) {
    const toast = document.getElementById("toastNotification");
    const toastText = document.getElementById("toastText");

    if (toastText) {
        toastText.textContent = message;
    }

    toast.classList.add("show");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 4000);
}

function triggerToast() {
    showToast("Sharing profile connection link...");
}
