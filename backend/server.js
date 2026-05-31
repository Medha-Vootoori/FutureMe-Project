const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let genAI;
if (apiKey && apiKey !== "replace_with_your_gemini_api_key") {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn("WARNING: GEMINI_API_KEY is not set or using the default template key. AI features will fail until a valid key is set in .env.");
}

// 1. POST /api/generate-futureme
app.post("/api/generate-futureme", async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    // Validate inputs
    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters in request body."
      });
    }

    if (!genAI) {
      return res.status(500).json({
        success: false,
        error: "FutureMe could not respond right now. (API Key not configured on server)"
      });
    }

    const systemPrompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();

    // Clean and parse JSON safely
    let parsedData;
    try {
      parsedData = cleanAndParseJSON(responseText);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", responseText, parseError);
      return res.status(500).json({
        success: false,
        error: "FutureMe returned an invalid response structure. Try again."
      });
    }

    res.json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    console.error("Error in /api/generate-futureme:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// 2. POST /api/chat-futureme
app.post("/api/chat-futureme", async (req, res) => {
  try {
    const { userProfile, chatHistory, question } = req.body;

    if (!userProfile || !question) {
      return res.status(400).json({
        success: false,
        error: "Missing required profile or question parameters."
      });
    }

    if (!genAI) {
      return res.status(500).json({
        success: false,
        error: "FutureMe could not respond right now. (API Key not configured on server)"
      });
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;

    // Format chat history
    let formattedHistory = "";
    if (chatHistory && chatHistory.length > 0) {
      formattedHistory = chatHistory
        .map(h => {
          const roleLabel = h.role === "user" ? name : "FutureMe";
          return `${roleLabel}: ${h.message}`;
        })
        .join("\n");
    } else {
      formattedHistory = "No recent interactions. This is the start of the conversation.";
    }

    // Tone explanation helper
    let toneStyle = "";
    if (tone === "Motivational") {
      toneStyle = "warm, inspiring, supportive, encouraging";
    } else if (tone === "Brutally Honest") {
      toneStyle = "direct, sharp, no excuses, laser-focused on harsh truths";
    } else if (tone === "Calm Mentor") {
      toneStyle = "peaceful, wise, grounded, patient, reflective";
    } else if (tone === "CEO Mode") {
      toneStyle = "strategic, focused, execution-heavy, business-minded, metric-driven";
    }

    const prompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${name}
Age: ${age}
Goal: ${goal}
Struggle: ${struggle}
One-year vision: ${oneYearVision}
Tone: ${tone} (Please make your response feel ${toneStyle})

Recent chat history:
${formattedHistory}

Current question:
${question}

Reply in 2-5 short paragraphs. Give at least one clear action.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const replyText = result.response.text().trim();

    res.json({
      success: true,
      reply: replyText
    });

  } catch (error) {
    console.error("Error in /api/chat-futureme:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// Helper function to safely clean markdown wrappers and parse JSON
function cleanAndParseJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
}

// Start the server only if run directly (e.g. node server.js)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(` FutureMe Backend Server is running on port ${PORT}`);
    console.log(` Access the app at: http://localhost:${PORT}`);
    console.log(`==================================================`);
  });
}

// Export app for serverless deployment
module.exports = app;
