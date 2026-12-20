const express = require('express');
const { furiganize } = require('./furigana');
const router = express.Router();

// "✨ Fill": draft a card (Vietnamese meaning, chunks, example) from a bare word.
// No API key, no LLM: it stitches together free public sources, and each one
// is optional, so a source being down just leaves that part empty.
//   meaning  Google Translate web endpoint (unofficial, may break) -> MyMemory fallback;
//            Japanese also gets Jisho's English glosses
//   chunks   Datamuse (English only): common adjective + word, word + preposition
//   example  Tatoeba: a real human sentence with a Vietnamese translation
//            -> dictionaryapi.dev example + translation (English fallback)
//   readings Yomi (the same service as the ふ✨ button) for Japanese
// Only the typed word is sent to those services.
const TIMEOUT = 8000;
const JA_RE = /[\u3040-\u30ff\u4e00-\u9fff]/;
const KANJI_RE = /[\u4e00-\u9fff]/;
const q = encodeURIComponent;

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), headers: { Accept: 'application/json', 'User-Agent': 'flashcard-app/1.0' } }); // Jisho 403s Node's default UA
  if (!r.ok) throw new Error(`${new URL(url).hostname} ${r.status}`);
  return r.json();
}

async function toVi(text, sl) {
  try {
    const d = await getJson(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=vi&dt=t&q=${q(text)}`);
    const out = (d?.[0] ?? []).map(x => x?.[0] ?? '').join('').trim();
    if (out) return out;
  } catch { /* fall through */ }
  const d = await getJson(`https://api.mymemory.translated.net/get?q=${q(text)}&langpair=${sl}|vi`);
  return String(d?.responseData?.translatedText ?? '').trim();
}

async function jishoGloss(word) {
  const d = await getJson(`https://jisho.org/api/v1/search/words?keyword=${q(word)}`);
  const hit = (d?.data ?? []).find(e => e.japanese?.some(j => j.word === word || j.reading === word));
  return (hit?.senses?.[0]?.english_definitions ?? []).slice(0, 3).join(', ');
}

const PREPS = new Set(['at', 'by', 'of', 'on', 'for', 'with', 'from', 'about', 'over', 'into', 'against', 'between']);
const WEAK_ADJ = new Set(['more', 'most', 'less', 'least', 'greater', 'greatest', 'much', 'many', 'such', 'very', 'other', 'same', 'new', 'good', 'great']);
async function englishChunks(word) {
  const [adj, after] = await Promise.allSettled([
    getJson(`https://api.datamuse.com/words?rel_jjb=${q(word)}&max=8`),
    getJson(`https://api.datamuse.com/words?rel_bga=${q(word)}&max=8`),
  ]);
  const out = [];
  for (const x of (adj.value ?? []).filter(x => /^[a-z]+$/.test(x.word) && !WEAK_ADJ.has(x.word)).slice(0, 2)) out.push(`${x.word} ${word}`);
  for (const x of (after.value ?? []).filter(x => PREPS.has(x.word)).slice(0, 2)) out.push(`${word} ${x.word}`);
  return out;
}

// Tatoeba sentence (about 40 chars) that contains the word and has a Vietnamese translation.
async function tatoebaExample(word, isJa) {
  const lang = isJa ? 'jpn' : 'eng';
  const d = await getJson(`https://api.tatoeba.org/unstable/sentences?lang=${lang}&q=${q(word)}&trans:lang=vie&showtrans:lang=vie&sort=relevance&limit=10`);
  const lower = word.toLowerCase();
  const rows = (d?.data ?? [])
    .map(s => ({ text: String(s.text ?? '').trim(), vi: String(s.translations?.find(t => t.lang === 'vie')?.text ?? '').trim() }))
    .filter(s => s.text && s.vi && s.text.length <= 160 && s.text.toLowerCase().includes(lower))
    // Short enough to glance at, long enough to show the word in use.
    .sort((a, b) => Math.abs(a.text.length - 40) - Math.abs(b.text.length - 40));
  return rows[0] ?? null;
}

async function dictionaryExample(word) {
  const d = await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${q(word)}`);
  const ex = (d?.[0]?.meanings ?? []).flatMap(m => m.definitions ?? []).map(x => x.example).find(Boolean);
  if (!ex) return null;
  return { text: ex.trim(), vi: await toVi(ex, 'en') };
}

const clip = (s, n) => String(s ?? '').trim().slice(0, n);
const ok = p => (p.status === 'fulfilled' ? p.value : undefined);

async function draft(word) {
  const isJa = JA_RE.test(word);
  const single = !/\s/.test(word);
  const [vi, gloss, chunks, tato, front] = (await Promise.allSettled([
    toVi(word, isJa ? 'ja' : 'en'),
    isJa && single ? jishoGloss(word) : '',
    !isJa && single ? englishChunks(word) : [],
    tatoebaExample(word, isJa),
    isJa && KANJI_RE.test(word) ? furiganize(word) : word,
  ])).map(ok);

  let example = tato;
  if (!example && !isJa && single) example = await dictionaryExample(word).catch(() => null);

  // Translate echoes unknown input back unchanged: that is "not found", not a meaning.
  const viOk = vi && vi.toLowerCase() !== word.toLowerCase() ? vi : '';
  const meaning = clip(viOk && gloss ? `${viOk} (${gloss})` : viOk || gloss, 200);
  if (!meaning) return null;
  const list = (chunks ?? []).filter(Boolean);
  let exText = '';
  if (example) {
    const ja = isJa ? await furiganize(example.text).catch(() => example.text) : example.text;
    exText = `${clip(ja, 400)}\n\n→ ${clip(example.vi, 400)}`;
  }
  return {
    front: front || word,
    back: list.length ? `${meaning}\n\n${list.map(c => `- ${c}`).join('\n')}` : meaning,
    example: exText,
  };
}

router.post('/fill', async (req, res) => {
  const word = String(req.body?.word ?? '').trim();
  if (!word || word.length > 100 || /\n/.test(word)) return res.status(400).json({ error: 'Type a single word or short term (max 100 chars).' });
  try {
    const card = await draft(word);
    if (!card) return res.status(502).json({ error: 'No meaning found. Check the spelling or try again.' });
    res.json(card);
  } catch (e) {
    console.error('Fill error:', e.message);
    res.status(502).json({ error: 'Could not draft the card. Try again.' });
  }
});

module.exports = router;
