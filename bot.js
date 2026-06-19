/**
 * Rule-Based Chatbot NLP Engine
 */

// Define the rule database
const CHAT_RULES = [
    {
        id: "greeting",
        category: "Conversation",
        patterns: [/\b(hello|hi|hey|greetings|hola|wasup|yo)\b/i, /\b(good\s+(morning|afternoon|evening))\b/i],
        keywords: ["hello", "hi", "hey", "greetings", "good morning", "good afternoon", "good evening"],
        responses: [
            "Hello there! I'm RuleBot, your friendly neighborhood rule-based assistant. How can I help you today? 👋",
            "Hi! Great to connect with you. What can I do for you today? 😊",
            "Hey! Hope you are having a wonderful day. How can I assist you? ✨"
        ],
        action: null
    },
    {
        id: "how_are_you",
        category: "Conversation",
        patterns: [/\b(how\s+are\s+you|how's\s+it\s+going|how\s+do\s+you\s+do|howdy)\b/i],
        keywords: ["how are you", "how's it going", "how do you do"],
        responses: [
            "I'm running at peak efficiency! Thanks for asking. How are you doing? ⚡",
            "As an AI, I don't have feelings, but my code is compiling perfectly! How are things with you? 💻",
            "Doing great! Ready to parse inputs and match some rules. How's your day going? 🚀"
        ],
        action: null
    },
    {
        id: "identity",
        category: "Project Info",
        patterns: [/\b(who\s+are\s+you|what\s+is\s+your\s+name|your\s+name|who\s+built\s+you|creator)\b/i],
        keywords: ["who are you", "what is your name", "creator", "built"],
        responses: [
            "I am RuleBot, a rule-based conversational agent! I was built to demonstrate how pattern matching and if-else logic can power simple, structured conversations. 🤖"
        ],
        action: null
    },
    {
        id: "nlp_info",
        category: "Educational",
        patterns: [/\b(nlp|natural\s+language\s+processing|how\s+do\s+you\s+work|explain\s+logic|pattern\s+match)\b/i],
        keywords: ["nlp", "how do you work", "logic", "pattern match"],
        responses: [
            "I use Regular Expressions (Regex) and keyword scoring to process your inputs! I analyze your message, look for matching patterns in my database, score them, and execute the best matching rule. It's deterministic, fast, and simple! 🧠"
        ],
        action: null
    },
    {
        id: "project_info",
        category: "Project Info",
        patterns: [/\b(project|about\s+this\s+app|demo|features|what\s+can\s+you\s+do)\b/i],
        keywords: ["project", "about this app", "demo", "features", "what can you do"],
        responses: [
            "This project is a Rule-Based Chatbot. Features include:\n1. 🔍 **Pattern Matching**: Using Regex and keyword scoring.\n2. 📊 **Live Visualizer**: Watch the matching logic execute in real-time!\n3. 🎨 **Custom Themes**: Change themes instantly.\n4. 📋 **Presenter Mode**: A built-in guide for a 2-minute video demo!"
        ],
        action: null
    },
    {
        id: "time_check",
        category: "Utility",
        patterns: [/\b(time|date|what\s+day\s+is\s+it|clock)\b/i],
        keywords: ["time", "date", "clock"],
        responses: [
            "Accessing internal clock... The current date and time is: **{time}** ⏰"
        ],
        action: "getTime"
    },
    {
        id: "joke",
        category: "Conversation",
        patterns: [/\b(joke|laugh|tell\s+me\s+a\s+joke|funny)\b/i],
        keywords: ["joke", "tell me a joke", "funny"],
        responses: [
            "Why do programmers wear glasses? Because they can't C#! 🤓\n\nDid you find that funny?",
            "There are 10 types of people in the world: those who understand binary, and those who don't. 😂\n\nWas that one funny?",
            "Why did the database administrator leave his wife? She had one-to-many relationships. 💔\n\nDid you like that joke?"
        ],
        action: "setJokeContext"
    },
    {
        id: "theme_changer",
        category: "Utility",
        patterns: [/\b(theme|change\s+theme|dark\s+mode|light\s+mode|cyberpunk)\b/i],
        keywords: ["theme", "change theme", "dark mode", "light mode", "cyberpunk"],
        responses: [
            "Theme preferences matched! Changing UI mood for you... 🎨"
        ],
        action: "changeTheme"
    },
    {
        id: "help_rules",
        category: "Utility",
        patterns: [/\b(help|commands|how\s+to\s+use|list\s+rules|what\s+to\s+say)\b/i],
        keywords: ["help", "commands", "rules"],
        responses: [
            "Here are some things you can ask me:\n- 💬 *\"Hi\"* or *\"How are you?\"* (Greetings)\n- 🤖 *\"Explain your NLP logic\"* (Educational)\n- ⏰ *\"What is the current time?\"* (Utility)\n- 🎭 *\"Tell me a joke\"* (Contextual Flow)\n- 🎨 *\"Switch to cyberpunk theme\"* (Interactive Action)"
        ],
        action: null
    },
    {
        id: "clear_chat",
        category: "Utility",
        patterns: [/\b(clear|reset|wipe\s+chat|empty)\b/i],
        keywords: ["clear", "reset", "clear chat"],
        responses: [
            "Clearing chat history... 🧹"
        ],
        action: "clearChat"
    },
    {
        id: "appreciation",
        category: "Conversation",
        patterns: [/\b(cool|awesome|great|nice|thank\s+you|thanks|good\s+job|love\s+it)\b/i],
        keywords: ["cool", "awesome", "thanks", "thank you", "nice"],
        responses: [
            "Aw, thank you! I aim to please. 🌟",
            "You're welcome! Glad I could help. Let me know if you need anything else! 👍",
            "Awesome! That matches my 'happiness' rule output. 😊"
        ],
        action: null
    }
];

// Contextual Rules (triggered only when specific context is set)
const CONTEXTUAL_RULES = {
    "waiting_for_joke_feedback": [
        {
            patterns: [/\b(yes|yeah|yup|haha|funny|it\s+was|loved\s+it)\b/i],
            keywords: ["yes", "yeah", "haha", "funny"],
            responses: [
                "Haha, awesome! Glad I could make you smile. Programmers have the best humor, right? 😎"
            ],
            clearContext: true
        },
        {
            patterns: [/\b(no|nope|not\s+really|bad|lame|terrible|unfunny)\b/i],
            keywords: ["no", "nope", "bad", "lame"],
            responses: [
                "Ouch! Tough crowd. I'll make sure to update my database with better jokes. 🤖💨"
            ],
            clearContext: true
        }
    ]
};

// Global conversation state
let chatContext = null;

// Custom action implementations
const ACTIONS = {
    getTime: (response) => {
        const timeStr = new Date().toLocaleString();
        return response.replace("{time}", timeStr);
    },
    setJokeContext: (response) => {
        chatContext = "waiting_for_joke_feedback";
        return response;
    },
    changeTheme: (response, input) => {
        let theme = "dark";
        if (input.toLowerCase().includes("light")) {
            theme = "light";
        } else if (input.toLowerCase().includes("cyberpunk") || input.toLowerCase().includes("neon")) {
            theme = "cyberpunk";
        } else if (input.toLowerCase().includes("dark")) {
            theme = "dark";
        } else {
            // cycle theme
            const bodyClass = document.body.className;
            if (bodyClass === "theme-dark") theme = "light";
            else if (bodyClass === "theme-light") theme = "cyberpunk";
            else theme = "dark";
        }

        // Trigger UI theme update
        setTimeout(() => {
            if (typeof window.setAppTheme === "function") {
                window.setAppTheme(theme);
            }
        }, 300);

        return `${response} Theme set to **${theme.toUpperCase()}** mode.`;
    },
    clearChat: (response) => {
        setTimeout(() => {
            if (typeof window.clearChatUI === "function") {
                window.clearChatUI();
            }
        }, 500);
        return response;
    }
};

/**
 * Core function to find a matching rule for a user input
 * @param {string} input - Cleaned user message
 * @returns {object} Match result details for the UI visualizer
 */
function findMatch(input) {
    const cleanInput = input.trim();
    
    // 1. Check Contextual Rules first
    if (chatContext && CONTEXTUAL_RULES[chatContext]) {
        const rules = CONTEXTUAL_RULES[chatContext];
        for (const rule of rules) {
            for (const pattern of rule.patterns) {
                if (pattern.test(cleanInput)) {
                    // Match found in context!
                    const oldContext = chatContext;
                    chatContext = null; // Clear context since rule handled it
                    const randIndex = Math.floor(Math.random() * rule.responses.length);
                    return {
                        ruleMatched: {
                            id: `joke_feedback`,
                            category: "Contextual Feedback",
                            pattern: pattern.toString(),
                            keywords: rule.keywords
                        },
                        responseText: rule.responses[randIndex],
                        isContextual: true,
                        score: 1.0,
                        matchType: "Context Match",
                        matchedPattern: pattern.toString()
                    };
                }
            }
        }
    }

    // Reset context if user says something else during context window
    chatContext = null;

    let bestRule = null;
    let maxScore = 0;
    let matchedPatternStr = "";
    let matchType = "";

    // 2. Loop through all rules to find the best match based on keywords and regex
    for (const rule of CHAT_RULES) {
        let ruleScore = 0;
        let patternMatched = null;

        // Try exact regex matching first (weight = 2)
        for (const pattern of rule.patterns) {
            if (pattern.test(cleanInput)) {
                ruleScore += 2.0;
                patternMatched = pattern;
            }
        }

        // Check keyword presence (weight = 0.5 per matched keyword)
        let keywordsMatchedCount = 0;
        for (const keyword of rule.keywords) {
            const regex = new RegExp(`\\b${keyword}\\b`, "i");
            if (regex.test(cleanInput)) {
                ruleScore += 0.5;
                keywordsMatchedCount++;
            }
        }

        // Choose rule with the highest score
        if (ruleScore > maxScore) {
            maxScore = ruleScore;
            bestRule = rule;
            matchedPatternStr = patternMatched ? patternMatched.toString() : `Keywords: [${rule.keywords.join(", ")}]`;
            matchType = patternMatched ? "Regex Match + Keywords" : "Keyword Match";
        }
    }

    // 3. Fallback logic if no rules match (score == 0)
    if (!bestRule || maxScore === 0) {
        return {
            ruleMatched: null,
            responseText: "I couldn't find a direct rule matching that. Can you try rephrasing, or check out my list of commands? Type 'help' to see what I can do! 🤖🔍",
            isContextual: false,
            score: 0.0,
            matchType: "Fallback (No Match)",
            matchedPattern: "N/A"
        };
    }

    // 4. Formulate response and execute actions if any
    const randIndex = Math.floor(Math.random() * bestRule.responses.length);
    let finalResponse = bestRule.responses[randIndex];

    if (bestRule.action && ACTIONS[bestRule.action]) {
        finalResponse = ACTIONS[bestRule.action](finalResponse, cleanInput);
    }

    return {
        ruleMatched: bestRule,
        responseText: finalResponse,
        isContextual: false,
        score: maxScore,
        matchType: matchType,
        matchedPattern: matchedPatternStr
    };
}

// Export functions to global scope for use in app.js
window.findMatch = findMatch;
window.CHAT_RULES = CHAT_RULES;
window.CONTEXTUAL_RULES = CONTEXTUAL_RULES;
window.getChatContext = () => chatContext;
window.setChatContext = (ctx) => { chatContext = ctx; };
