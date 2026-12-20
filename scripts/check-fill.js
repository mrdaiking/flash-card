// Self-check for POST /api/fill with every outside service stubbed — run: node scripts/check-fill.js
const assert = require('assert');
const express = require('express');
const app = express().use(express.json()).use('/api', require('./../routes/fill'));

const realFetch = global.fetch;
const calls = [];
let down = new Set(); // hostnames that should fail
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const SERVICES = {
  'translate.googleapis.com': u => json([[[{ 'leverage': 'đòn bẩy', '曖昧': 'mơ hồ', 'xyzzy': 'xyzzy' }[u.searchParams.get('q')] ?? 'Tôi dịch câu này', u.searchParams.get('q')]]]),
  'api.mymemory.translated.net': u => json({ responseData: { translatedText: 'đòn bẩy (mm)' } }),
  'jisho.org': () => json({ data: [{ japanese: [{ word: '曖昧', reading: 'あいまい' }], senses: [{ english_definitions: ['vague', 'ambiguous', 'unclear', 'fuzzy'] }] }] }),
  'api.datamuse.com': u => json(u.searchParams.has('rel_jjb')
    ? [{ word: 'financial' }, { word: 'more' }, { word: 'political' }, { word: 'high' }]
    : [{ word: '.' }, { word: 'over' }, { word: 'the' }, { word: 'in' }, { word: 'of' }]),
  'api.tatoeba.org': u => json({ data: u.searchParams.get('lang') === 'jpn'
    ? [{ text: '彼の説明は曖昧だ。', translations: [{ lang: 'vie', text: 'Lời giải thích mơ hồ.' }] }]
    : [{ text: 'A very long sentence about leverage that goes on and on and on and on and on and on and on and on and on and on and on and on and on and on forever and ever.', translations: [{ lang: 'vie', text: 'dài' }] },
       { text: 'We can use leverage here.', translations: [{ lang: 'vie', text: 'Ở đây ta dùng được đòn bẩy.' }] },
       { text: 'No translation about leverage.', translations: [] }] }),
  'api.dictionaryapi.dev': () => json([{ meanings: [{ definitions: [{ definition: 'x', example: 'It is an example.' }] }] }]),
  'yomi.onrender.com': () => json(JSON.stringify({ words: [{ surface: '曖昧', reading_raw: 'あいまい' }, { surface: 'だ', reading_raw: 'だ' }] })), // double-encoded like the real service
};
global.fetch = async (url, opts) => {
  const u = new URL(String(url));
  const svc = SERVICES[u.hostname];
  if (!svc) return realFetch(url, opts); // our own test server
  calls.push(u.hostname);
  if (down.has(u.hostname)) return json({}, 500);
  return svc(u);
};

const server = app.listen(0, async () => {
  const post = async body => {
    const r = await realFetch(`http://127.0.0.1:${server.address().port}/api/fill`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  try {
    for (const bad of ['   ', 'a'.repeat(101), 'two\nlines', undefined]) assert.strictEqual((await post({ word: bad })).status, 400);

    // English: meaning, filtered chunks, the ~40 char sentence that HAS a translation
    let r = await post({ word: 'leverage' });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.front, 'leverage');
    assert.strictEqual(r.body.back, 'đòn bẩy\n\n- financial leverage\n- political leverage\n- leverage over\n- leverage of');
    assert.strictEqual(r.body.example, 'We can use leverage here.\n\n→ Ở đây ta dùng được đòn bẩy.');
    assert.ok(!calls.includes('jisho.org') && !calls.includes('yomi.onrender.com')); // Japanese-only services stay out of English words

    // Japanese: furigana on the word and the sentence, Jisho gloss capped at 3
    r = await post({ word: '曖昧' });
    assert.strictEqual(r.body.front, '曖昧[あいまい]だ'); // the Yomi stub returns this reading string for any input
    assert.ok(r.body.back.startsWith('mơ hồ (vague, ambiguous, unclear)'));
    assert.ok(!r.body.back.includes('fuzzy'));
    assert.strictEqual(r.body.example, '曖昧[あいまい]だ\n\n→ Lời giải thích mơ hồ.');

    // Sources go down one by one: the card still comes back with what is left
    down = new Set(['api.datamuse.com', 'api.tatoeba.org', 'api.dictionaryapi.dev']);
    r = await post({ word: 'leverage' });
    assert.deepStrictEqual(r.body, { front: 'leverage', back: 'đòn bẩy', example: '' });
    down = new Set(['translate.googleapis.com']);
    assert.ok((await post({ word: 'leverage' })).body.back.startsWith('đòn bẩy (mm)')); // MyMemory fallback
    down = new Set(['yomi.onrender.com']);
    r = await post({ word: '曖昧' });
    assert.strictEqual(r.body.front, '曖昧'); // no readings, but not an error
    down = new Set();

    // Unknown word: translate echoes it back, so that is a miss, not a card
    r = await post({ word: 'xyzzy' });
    assert.strictEqual(r.status, 502);
    console.log('fill checks passed');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
