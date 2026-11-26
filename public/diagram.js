// Flow / learning-map blocks for card backs. Fenced blocks:
//   ```steps            ```map
//   Title | sub         Title | description | tag
//   Last | sub ! note
// render(kind, body) → HTML string (all cell text escaped).
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rows = body => body.split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split('|').map(s => s.trim()));

  function steps(body) {
    const r = rows(body);
    if (!r.length) return '';
    let note = '';
    const last = r[r.length - 1];
    const bang = last[last.length - 1].indexOf(' ! ');
    if (bang >= 0) { note = last[last.length - 1].slice(bang + 3).trim(); last[last.length - 1] = last[last.length - 1].slice(0, bang).trim(); }
    const items = r.map((c, i) =>
      `<div class="dg-step${i === r.length - 1 && r.length > 1 ? ' dg-last' : ''}"><b>${esc(c[0])}</b>${c[1] ? `<span>${esc(c.slice(1).join(' | '))}</span>` : ''}</div>`);
    return `<div class="dg-flow">${items.join('<div class="dg-arrow">↓</div>')}${note ? `<div class="dg-note">${esc(note)}</div>` : ''}</div>`;
  }

  function map(body) {
    const items = rows(body).map((c, i) =>
      `<div class="dg-row"><i>${String(i + 1).padStart(2, '0')}</i><div><b>${esc(c[0])}</b>${c[1] ? `<span>${esc(c[1])}</span>` : ''}${c[2] ? `<small>${esc(c[2])}</small>` : ''}</div></div>`);
    return items.length ? `<div class="dg-map">${items.join('')}</div>` : '';
  }

  const api = { render: (kind, body) => (kind === 'steps' ? steps(body) : kind === 'map' ? map(body) : '') };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Diagram = api;
})(this);
