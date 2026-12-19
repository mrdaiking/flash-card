const express = require('express');
const router = express.Router();

// Proxy to Yomi API to avoid CORS issues
router.post('/furigana', async (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "text" field' });
  }

  try {
    const response = await fetch('https://yomi.onrender.com/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `text=${encodeURIComponent(text)}&mode=furigana&to=hiragana`,
      signal: AbortSignal.timeout(25000) // Render free tier can cold-start slowly
    });

    if (!response.ok) {
      return res.status(502).json({ error: `Yomi API error: ${response.status}` });
    }

    let data = await response.json();
    // Yomi sometimes returns the JSON object double-encoded as a string.
    if (typeof data === 'string') data = JSON.parse(data);
    res.json(data);
  } catch (e) {
    console.error('Furigana proxy error:', e);
    res.status(502).json({ error: 'Failed to fetch furigana from Yomi API' });
  }
});

module.exports = router;
