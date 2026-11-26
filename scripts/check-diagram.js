// Self-check for public/diagram.js — run: node scripts/check-diagram.js
const assert = require('assert');
const { render } = require('../public/diagram');
const f = render('steps', 'A | sub a\nB | sub b\nC | sub c ! repeat <me>');
assert.strictEqual((f.match(/class="dg-step/g) || []).length, 3);
assert.strictEqual((f.match(/dg-arrow/g) || []).length, 2);
assert(/dg-step dg-last"><b>C<\/b><span>sub c<\/span>/.test(f));
assert(f.includes('<div class="dg-note">repeat &lt;me&gt;</div>'));
const m = render('map', 'One | desc 1 | tag 1\nTwo | desc 2');
assert(m.includes('<i>01</i>') && m.includes('<i>02</i>') && m.includes('<small>tag 1</small>'));
assert.strictEqual((m.match(/<small>/g) || []).length, 1);
assert(!render('map', '<script>x</script>').includes('<script>'));
assert.strictEqual(render('steps', ''), '');
assert.strictEqual(render('nope', 'x'), '');
console.log('diagram ok');
