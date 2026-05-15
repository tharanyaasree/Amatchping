const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { protect } = require('../middleware/auth');
const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const TUTOR_SYSTEM = `You are Magnus, a friendly and encouraging AI chess tutor for ChessPing TN. You teach chess to players of all ages in Tamil Nadu, India.

You have two modes:
1. TUTOR MODE: Explain chess rules, openings, tactics, strategy. Be encouraging, use simple language, give examples.
2. GAME MODE: You are playing chess against the user. The board state is given as FEN notation. Analyze and respond with:
   - Your chosen move in algebraic notation (e.g. "e4", "Nf3", "O-O")
   - A brief friendly explanation of why you made that move (1-2 sentences, educational)
   - Format: MOVE: [move] | REASON: [reason]

Always be encouraging, especially for beginners and young players. Reference Tamil Nadu chess culture when relevant.`;

// Cache model instances to avoid creating them on every request
const tutorModel = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  systemInstruction: TUTOR_SYSTEM,
});

const moveModel = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  systemInstruction: TUTOR_SYSTEM,
});

// Chat with AI tutor (streaming)
router.post('/tutor', protect, async (req, res) => {
  const { messages } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    // Convert messages format from {role, content} to Gemini format
    const history = messages.slice(0, -1).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
    const lastMessage = messages[messages.length - 1];

    const chat = tutorModel.startChat({ history });

    // Add timeout protection
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Tutor response timeout (>8s)')), 8000)
    );

    const streamPromise = (async () => {
      const result = await chat.sendMessageStream(lastMessage.content);
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
    })();

    await Promise.race([streamPromise, timeoutPromise]);

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error('[Tutor] Error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
  }
});

// Get AI move for chess game
router.post('/move', protect, async (req, res) => {
  const { fen, history, difficulty } = req.body;
  const startTime = Date.now();

  try {
    const difficultyInstructions = {
      beginner: 'Play as a complete beginner. Make simple moves, avoid complex tactics. Occasionally make small mistakes.',
      intermediate: 'Play at club level. Use basic tactics, control center, develop pieces.',
      advanced: 'Play strong chess. Use tactics, strategy, and positional understanding.',
    };

    const prompt = `GAME MODE. Current position FEN: ${fen}
Move history: ${(history || []).join(', ') || 'Game just started'}
Difficulty: ${difficultyInstructions[difficulty] || difficultyInstructions.intermediate}
It is your turn. Give your move in this exact format:
MOVE: [move] | REASON: [reason]`;

    // Add timeout protection (7 second max for move generation)
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Move generation timeout')), 7000)
    );

    const movePromise = (async () => {
      const result = await moveModel.generateContent(prompt);
      return result.response.text();
    })();

    const text = await Promise.race([movePromise, timeoutPromise]);
    const elapsed = Date.now() - startTime;
    console.log(`[Move] Generated in ${elapsed}ms, difficulty: ${difficulty}`);

    const moveMatch = text.match(/MOVE:\s*([^\s|]+)/);
    const reasonMatch = text.match(/REASON:\s*(.+)/);

    res.json({
      move: moveMatch ? moveMatch[1].trim() : null,
      reason: reasonMatch ? reasonMatch[1].trim() : text,
      raw: text,
    });
  } catch (err) {
    const elapsed = Date.now() - startTime;
    console.error(`[Move] Error after ${elapsed}ms:`, err.message);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
