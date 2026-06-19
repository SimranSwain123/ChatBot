/**
 * Chatbot UI Controller & Demo Simulation Script
 */

// DOM Element References
const chatMessagesContainer = document.getElementById("chat-messages-container");
const chatInputBox = document.getElementById("chat-input-box");
const chatSubmitForm = document.getElementById("chat-submit-form");
const suggestionsChipsContainer = document.getElementById("suggestions-chips-container");
const rulesListContainer = document.getElementById("rules-list-container");
const activeContextAlert = document.getElementById("active-context-alert");
const activeContextLabel = document.getElementById("active-context-label");

// Match Tracer References
const traceInput = document.getElementById("trace-input");
const traceMethod = document.getElementById("trace-method");
const tracePattern = document.getElementById("trace-pattern");
const traceRuleId = document.getElementById("trace-rule-id");
const traceMatchedRuleStep = document.getElementById("trace-matched-rule-step");
const matchScoreBadge = document.getElementById("match-score-badge");

// Presenter HUD References
const demoTimer = document.getElementById("demo-timer");
const hudStatus = document.getElementById("hud-status");
const btnStartDemo = document.getElementById("btn-start-demo");
const demoPlayIcon = document.getElementById("demo-play-icon");
const talkingPointsList = document.getElementById("talking-points-list");

// Presenter State
let presenterTimerInterval = null;
let presenterSecondsLeft = 120; // 2 minutes
let isPresenterRunning = false;
let currentActivePointIndex = 0;

// Initialize app when window loads
window.addEventListener("DOMContentLoaded", () => {
    // 1. Send initial welcoming bot message
    appendBotMessage("Welcome! I am **RuleBot**, a rule-based NLP assistant. Click on any of the suggestion chips below, type a custom query, or start the **Presenter HUD** to see the 2-minute demo walkthrough! 🚀");
    
    // 2. Render rules list database dynamically in the right panel
    renderRulesDatabase();
    
    // 3. Focus input box
    chatInputBox.focus();
});

/* --- Dynamic Theme Controls --- */
window.setAppTheme = function(theme) {
    document.body.className = ""; // Reset
    if (theme === "light") {
        document.body.classList.add("theme-light");
    } else if (theme === "cyberpunk") {
        document.body.classList.add("theme-cyberpunk");
    } else {
        document.body.classList.add("theme-dark");
    }

    // Update active state in header buttons
    document.querySelectorAll(".theme-btn").forEach(btn => btn.classList.remove("active"));
    const activeBtn = document.getElementById(`theme-${theme}-btn`);
    if (activeBtn) activeBtn.classList.add("active");
};

/* --- Rules Database Rendering --- */
function renderRulesDatabase() {
    rulesListContainer.innerHTML = "";
    
    window.CHAT_RULES.forEach(rule => {
        const card = document.createElement("div");
        card.className = "rule-card";
        card.id = `rule-card-${rule.id}`;
        
        // Format patterns and keywords for display
        const patternsStr = rule.patterns.map(p => p.toString()).join("\n");
        const keywordsStr = rule.keywords.join(", ");
        
        card.innerHTML = `
            <div class="rule-card-header">
                <span class="rule-id">${rule.id}</span>
                <span class="rule-category">${rule.category}</span>
            </div>
            <div class="rule-code-preview"><strong>Regex:</strong>\n${patternsStr}\n\n<strong>Keywords:</strong>\n${keywordsStr}</div>
        `;
        rulesListContainer.appendChild(card);
    });
}

/* --- Message Appenders & Formatter --- */
function formatMessageText(text) {
    // Escape HTML first to prevent XSS
    let escaped = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    
    // Support bold: **text**
    escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Support italics: *text*
    escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Split into lines for list processing
    const lines = escaped.split('\n');
    let result = '';
    let inList = false;
    
    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            if (!inList) {
                result += '<ul style="margin-left: 1.25rem; margin-top: 0.25rem; margin-bottom: 0.25rem;">';
                inList = true;
            }
            result += `<li>${trimmed.substring(2)}</li>`;
        } else if (/^\d+\.\s/.test(trimmed)) {
            if (!inList) {
                result += '<ol style="margin-left: 1.25rem; margin-top: 0.25rem; margin-bottom: 0.25rem;">';
                inList = true;
            }
            const content = trimmed.replace(/^\d+\.\s/, '');
            result += `<li>${content}</li>`;
        } else {
            if (inList) {
                // Determine whether it was ul or ol and close it
                result += result.includes('<ul') ? '</ul>' : '</ol>';
                inList = false;
            }
            result += line + '<br>';
        }
    });
    if (inList) result += result.includes('<ul') ? '</ul>' : '</ol>';
    
    return result;
}

function appendUserMessage(text) {
    const msgElement = document.createElement("div");
    msgElement.className = "message user";
    msgElement.innerHTML = `
        <div class="message-avatar">U</div>
        <div class="message-content-wrapper">
            <span class="message-sender">You</span>
            <div class="message-bubble">${formatMessageText(text)}</div>
        </div>
    `;
    chatMessagesContainer.appendChild(msgElement);
    scrollToBottom();
}

function appendBotMessage(text) {
    const msgElement = document.createElement("div");
    msgElement.className = "message bot";
    msgElement.innerHTML = `
        <div class="message-avatar">R</div>
        <div class="message-content-wrapper">
            <span class="message-sender">RuleBot</span>
            <div class="message-bubble">${formatMessageText(text)}</div>
        </div>
    `;
    chatMessagesContainer.appendChild(msgElement);
    scrollToBottom();
}

function showTypingIndicator() {
    const indicator = document.createElement("div");
    indicator.className = "message bot typing-indicator-wrapper";
    indicator.id = "chat-typing-indicator";
    indicator.innerHTML = `
        <div class="message-avatar">R</div>
        <div class="message-content-wrapper">
            <span class="message-sender">RuleBot typing...</span>
            <div class="typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        </div>
    `;
    chatMessagesContainer.appendChild(indicator);
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById("chat-typing-indicator");
    if (indicator) {
        indicator.remove();
    }
}

function scrollToBottom() {
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
}

window.clearChatUI = function() {
    chatMessagesContainer.innerHTML = "";
    appendBotMessage("Console chat history wiped. Ask me anything to restart matching! 🧹");
};

/* --- Core Chat Handlers --- */
function processInputMessage(inputText) {
    if (!inputText.trim()) return;

    // 1. Add user message
    appendUserMessage(inputText);
    
    // 2. Trigger typing indicator
    showTypingIndicator();
    
    // 3. Process matching logic in background
    const matchResult = window.findMatch(inputText);
    
    // Update live Match Tracer panel
    setTimeout(() => {
        updateMatchTracer(inputText, matchResult);
    }, 100);

    // 4. Simulate a small typing delay for a premium conversational feel
    const delay = Math.min(1000, 400 + inputText.length * 5); // between 400ms and 1000ms
    setTimeout(() => {
        removeTypingIndicator();
        appendBotMessage(matchResult.responseText);
        
        // Update context indicators
        const currentContext = window.getChatContext();
        if (currentContext) {
            activeContextAlert.classList.add("active");
            activeContextLabel.innerText = currentContext;
        } else {
            activeContextAlert.classList.remove("active");
        }
    }, delay);
}

function handleChatSubmit(event) {
    event.preventDefault();
    const text = chatInputBox.value.trim();
    if (text) {
        processInputMessage(text);
        chatInputBox.value = "";
    }
}

window.sendSuggestedMessage = function(text) {
    chatInputBox.value = "";
    processInputMessage(text);
};

/* --- Match Tracer Visualizer Handler --- */
function updateMatchTracer(input, result) {
    // Update labels
    traceInput.innerText = `"${input}"`;
    traceMethod.innerText = result.matchType;
    tracePattern.innerText = result.matchedPattern || "N/A";
    
    // Score Badge
    matchScoreBadge.innerText = `SCORE: ${result.score.toFixed(1)}`;
    if (result.score === 0) {
        matchScoreBadge.style.background = "rgba(239, 68, 68, 0.1)";
        matchScoreBadge.style.color = "#ef4444";
    } else {
        matchScoreBadge.style.background = "var(--accent-glow)";
        matchScoreBadge.style.color = "var(--text-primary)";
    }

    // Highlight active rule card in right sidebar
    document.querySelectorAll(".rule-card").forEach(card => {
        card.classList.remove("matched-highlight");
    });
    
    if (result.ruleMatched) {
        traceRuleId.innerText = result.ruleMatched.id;
        traceMatchedRuleStep.classList.add("matched");
        
        const matchedCard = document.getElementById(`rule-card-${result.ruleMatched.id}`);
        if (matchedCard) {
            matchedCard.classList.add("matched-highlight");
            matchedCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    } else {
        traceRuleId.innerText = "fallback";
        traceMatchedRuleStep.classList.remove("matched");
    }
}

/* --- Presenter HUD & Simulation Logic --- */
window.togglePresenterTimer = function() {
    if (isPresenterRunning) {
        pausePresenterTimer();
    } else {
        startPresenterTimer();
    }
};

function startPresenterTimer() {
    isPresenterRunning = true;
    hudStatus.innerText = "RECORDING";
    hudStatus.style.background = "rgba(239, 68, 68, 0.15)";
    hudStatus.style.color = "#ef4444";
    btnStartDemo.innerHTML = "<span>Pause Demo Script</span><span>⏸</span>";
    btnStartDemo.style.background = "var(--accent-glow)";
    
    presenterTimerInterval = setInterval(() => {
        if (presenterSecondsLeft > 0) {
            presenterSecondsLeft--;
            updateTimerDisplay();
            updateActiveTalkingPoint();
        } else {
            resetDemo();
        }
    }, 1000);
}

function pausePresenterTimer() {
    isPresenterRunning = false;
    hudStatus.innerText = "PAUSED";
    hudStatus.style.background = "rgba(234, 179, 8, 0.15)";
    hudStatus.style.color = "#eab308";
    btnStartDemo.innerHTML = "<span>Resume Demo Script</span><span>▶</span>";
    btnStartDemo.style.background = "var(--bot-msg-bg)";
    
    clearInterval(presenterTimerInterval);
}

window.resetDemo = function() {
    clearInterval(presenterTimerInterval);
    presenterSecondsLeft = 120;
    isPresenterRunning = false;
    currentActivePointIndex = 0;
    
    hudStatus.innerText = "READY";
    hudStatus.style.background = "var(--accent-glow)";
    hudStatus.style.color = "var(--text-primary)";
    btnStartDemo.innerHTML = "<span>Start Demo Script</span><span>▶</span>";
    btnStartDemo.style.background = "var(--bot-msg-bg)";
    
    updateTimerDisplay();
    
    // Highlight first talking point card
    document.querySelectorAll(".talking-points li").forEach((li, idx) => {
        if (idx === 0) li.classList.add("active");
        else li.classList.remove("active");
    });

    // Reset UI matching trace & elements
    traceInput.innerText = "None";
    traceMethod.innerText = "None";
    tracePattern.innerText = "None";
    traceRuleId.innerText = "None";
    traceMatchedRuleStep.classList.remove("matched");
    matchScoreBadge.innerText = "SCORE: 0.0";
    document.querySelectorAll(".rule-card").forEach(c => c.classList.remove("matched-highlight"));
    
    window.setChatContext(null);
    activeContextAlert.classList.remove("active");
    
    // Reset theme
    setAppTheme("dark");
    clearChatUI();
};

function updateTimerDisplay() {
    const mins = Math.floor(presenterSecondsLeft / 60);
    const secs = presenterSecondsLeft % 60;
    demoTimer.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateActiveTalkingPoint() {
    // 120s total. 
    // Step 1: 0:00 - 0:30 (120 - 90s)
    // Step 2: 0:30 - 1:00 (90 - 60s)
    // Step 3: 1:00 - 1:30 (60 - 30s)
    // Step 4: 1:30 - 2:00 (30 - 0s)
    let activeIdx = 0;
    if (presenterSecondsLeft <= 90 && presenterSecondsLeft > 60) activeIdx = 1;
    else if (presenterSecondsLeft <= 60 && presenterSecondsLeft > 30) activeIdx = 2;
    else if (presenterSecondsLeft <= 30) activeIdx = 3;
    
    if (activeIdx !== currentActivePointIndex) {
        currentActivePointIndex = activeIdx;
        
        // Highlight active point in DOM
        document.querySelectorAll(".talking-points li").forEach((li, idx) => {
            if (idx === activeIdx) {
                li.classList.add("active");
                li.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
                li.classList.remove("active");
            }
        });
    }
}

/* --- Simulation Auto-Play Scripts --- */
window.runDemoStep = function(stepNum) {
    // If timer is not running, start it
    if (!isPresenterRunning) {
        startPresenterTimer();
    }
    
    // Set timer values based on step triggered to keep it sync'd with talking points
    if (stepNum === 1) {
        presenterSecondsLeft = 115; // Set timer near start of Step 1
        currentActivePointIndex = 0;
        simulateTypingAndSend("Hello RuleBot! How is it going?");
    } else if (stepNum === 2) {
        presenterSecondsLeft = 85; // Set timer near start of Step 2
        currentActivePointIndex = 1;
        
        // Double sequence for contextual joke feedback
        simulateTypingAndSend("Tell me a funny joke!");
        
        // Wait for bot response, then simulate user saying "Yes! Haha" after a delay
        setTimeout(() => {
            simulateTypingAndSend("Yes, that was a hilarious joke! 😂");
        }, 2200);
    } else if (stepNum === 3) {
        presenterSecondsLeft = 55; // Set timer near start of Step 3
        currentActivePointIndex = 2;
        simulateTypingAndSend("I'd like to switch theme to cyberpunk");
    } else if (stepNum === 4) {
        presenterSecondsLeft = 25; // Set timer near start of Step 4
        currentActivePointIndex = 3;
        simulateTypingAndSend("explain your nlp pattern matching rule structure");
    }
    
    updateTimerDisplay();
    updateActiveTalkingPoint();
};

function simulateTypingAndSend(text) {
    chatInputBox.value = "";
    chatInputBox.placeholder = "Simulating typing...";
    
    let chars = text.split("");
    let typed = "";
    let idx = 0;
    
    // Type characters sequentially
    const typingInterval = setInterval(() => {
        if (idx < chars.length) {
            typed += chars[idx];
            chatInputBox.value = typed;
            idx++;
        } else {
            clearInterval(typingInterval);
            chatInputBox.value = "";
            chatInputBox.placeholder = "Type a message or click a suggestion...";
            processInputMessage(text);
        }
    }, 40); // 40ms per keypress for a natural typing simulation
}
