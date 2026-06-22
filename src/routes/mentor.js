const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});




// console.log(response.text);



// Apply auth middleware to mentor route
router.use(auth);

// Helper function to stream text back to client in SSE format
function sendSSE(res, type, data) {
  res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
}

// POST /api/mentor - Streams response using SSE
router.post('/', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required.' });
  }

  // Set headers for SSE streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    // 1. Fetch user's skills to inject into prompt
    const skills = await prisma.skill.findMany({
      where: { userId: req.userId },
      orderBy: { name: 'asc' }
    });

    const skillsListStr = skills.length > 0
      ? skills.map(s => `${s.name} (${s.proficiency})`).join(', ')
      : 'No skills added yet';







    const systemPrompt = `You are SkillForge AI Mentor. You are a world-class developer coach. The user's current skills are: ${skillsListStr}. Give personalized, actionable advice on what to learn next, how to level up specific skills, project ideas, and learning resources. Be encouraging, specific, and concise.`;


    const lastMessage = messages[messages.length - 1]?.content || "";

    const prompt = `
${systemPrompt}

User Question:
${lastMessage}
`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });

    const replyText = result.text;

    // Stream word by word
    const words = replyText.split(" ");

    for (const word of words) {
      await new Promise(resolve => setTimeout(resolve, 25));

      sendSSE(res, "message", {
        text: word + " "
      });
    }

    sendSSE(res, "end", {});
    res.end();

    return;



  } catch (error) {
    console.error("Mentor streaming error:", error);

    try {
      sendSSE(res, "error", {
        message: "Internal server error while streaming feedback."
      });
      sendSSE(res, "end", {});
      res.end();

    } catch (e) { }
  }
});

module.exports = router;


