const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Search real Tamil Nadu chess tournaments using Gemini + Google Search grounding
router.get('/tournaments', async (req, res) => {
  const { district, format, query } = req.query;

  const districtText = district && district !== 'All' ? `in ${district} district` : 'across Tamil Nadu';
  const formatText = format && format !== 'All' ? `${format} format` : '';
  const extraQuery = query ? `about "${query}"` : '';

  const prompt = `Search the web and find upcoming chess tournaments ${districtText} ${formatText} ${extraQuery} in 2025 and 2026.

Look for tournaments on: chessbase.in, tamilnaduchess.org, chess-results.com, indianchess.org, and any other chess websites.

For each upcoming tournament found, extract these details:
- name: full tournament name
- district: which Tamil Nadu district (Chennai, Coimbatore, Madurai, Salem, Tiruchirappalli, Tirunelveli, Erode, Vellore, Thoothukudi, Dindigul, Thanjavur, Ranipet, Kanchipuram, Namakkal, Cuddalore, Krishnagiri, Villupuram, Pudukottai)
- date: tournament start date in YYYY-MM-DD format
- format: Blitz, Rapid, or Classical
- venue: venue name and location
- prize: prize fund amount
- entryFee: entry fee (say "Free" if free)
- organizer: organizing club or association
- description: 1-2 sentence description
- ageCategory: open, u7, u9, u11, u13, u15, u17, u19, u25, senior
- minAge: minimum age (0 if open)
- maxAge: maximum age (99 if open)
- registrationLink: registration URL if available
- source: the URL where you found this tournament

STRICT: Return ONLY a valid JSON array. No explanation, no markdown code blocks, no text before or after. Just the raw JSON array like this example:
[{"name":"Chennai Open 2025","district":"Chennai","date":"2025-05-10","format":"Rapid","venue":"Chennai Club","prize":"50000","entryFee":"500","organizer":"TNCA","description":"Annual rapid tournament","ageCategory":"open","minAge":0,"maxAge":99,"registrationLink":"https://example.com","source":"chessbase.in"}]

If no tournaments found, return exactly: []`;

  try {
    // Use Gemini with Google Search grounding for real web results
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      tools: [{ googleSearch: {} }],
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    console.log('[WebSearch] Gemini raw response (first 300 chars):', text.slice(0, 300));

    // Parse JSON — try multiple strategies
    let tournaments = [];
    let parseError = null;

    try {
      // Strategy 1: Remove markdown code blocks and trim
      let clean = text.replace(/```json\n?|```\n?/g, '').trim();

      // Strategy 2: Extract JSON array if wrapped in text
      const jsonMatch = clean.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const jsonStr = jsonMatch[0];
        tournaments = JSON.parse(jsonStr);
        console.log(`[WebSearch] ✅ Parsed ${tournaments.length} tournaments`);
      } else {
        parseError = 'No JSON array found in response';
        console.warn('[WebSearch] ⚠️ No JSON array detected:', clean.slice(0, 200));
      }
    } catch (e) {
      parseError = e.message;
      console.error('[WebSearch] ❌ JSON parse failed:', e.message, '\nRaw text:', text.slice(0, 300));
    }

    // Validate tournament array
    if (!Array.isArray(tournaments)) {
      tournaments = [];
      parseError = 'Response is not an array';
    }

    // Filter out invalid tournaments (missing required fields)
    tournaments = tournaments.filter(t => t.name && t.district && t.date);

    res.json({
      tournaments,
      count: tournaments.length,
      parseError: parseError && tournaments.length === 0 ? parseError : undefined
    });
  } catch (err) {
    console.error('[WebSearch] ❌ Gemini API error:', err.message);
    res.status(500).json({
      message: `Search error: ${err.message}`,
      tournaments: [],
      error: err.message
    });
  }
});

module.exports = router;
