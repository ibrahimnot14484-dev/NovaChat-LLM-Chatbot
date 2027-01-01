'use strict';
const $ = id => document.getElementById(id);
const ask = (what, data = {}) => window.ClipperApp?.call(what, JSON.stringify(data));
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const keep = { get: (k, d) => localStorage.getItem(k) ?? d, set: (k, v) => localStorage.setItem(k, v) };
let state = { clips: [], readers: {} }, file = false, resume = false, jump = false;

// ------------------------------------------------------------ choices

/** A row of buttons of which one is pressed. */
function choice(box, name, options, value, changed = () => {}) {
  const set = v => { box.dataset.value = v; [...box.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  box.replaceChildren(...options.map(([v, label]) => { const b = make('button', { type: 'button' }, ...[label].flat()); b.dataset.v = v; b.onclick = () => { set(v); if (name) keep.set(name, v); changed(v); }; return b; }));
  set(value); return set;
}
const look = (kind, ...inside) => make('span', { className: 'look ' + kind }, ...inside);
const styles = () => [['POP', look('', 'Big ', make('b', {}, 'pop'))], ['BOX', look('bx', make('b', {}, 'Box'))], ['CLEAN', look('cl', 'Clean')], ['NONE', 'None']];
choice($('count'), 'count', ['1', '2', '3', '5', '8'].map(n => [n, n]), keep.get('count', '3'));
choice($('length'), 'length', ['20', '30', '45', '60'].map(n => [n, n + ' s']), keep.get('length', '30'));
choice($('style'), 'style', styles(), keep.get('style', 'POP'), first);
let readerSet;

function first() {
  // The accurate reader may have come with the app: then there is nothing to download or to decide.
  const r = $('reader').dataset.value, inside = state.readers.inside, need = $('style').dataset.value !== 'NONE' && state.readers.suggested && !state.readers[r === 'BEST' ? 'best' : 'small'] && !(r === 'BEST' && inside);
  $('first').hidden = !need; if (!need) return;
  $('first').replaceChildren(r === 'BEST' ? 'The first time, the app downloads a 480 MB speech reader, so use Wi-Fi. ' : 'The first time, the app downloads a 108 MB speech reader. ');
  const b = make('button', { type: 'button', className: 'plain' }, r === 'BEST' ? 'Use a 108 MB one that makes more mistakes' : inside ? 'Use the more accurate one, without a download' : 'Use the more accurate 480 MB one');
  b.onclick = () => { const v = r === 'BEST' ? 'SMALL' : 'BEST'; keep.set('reader', v); readerSet(v); first(); }; $('first').append(b);
}

// ------------------------------------------------------------ asking for clips

$('pick').onclick = () => ask('pick');
$('unpick').onclick = () => { file = false; chosen(); };
function chosen(name) { $('chosen').hidden = !file; $('linkbox').hidden = file; $('pick').hidden = file; if (name) $('name').textContent = name; }
window.picked = name => { file = true; chosen(name); };
window.link = l => { file = false; chosen(); $('link').value = l; scrollTo({ top: 0 }); };
$('form').onsubmit = e => {
  e.preventDefault(); document.activeElement?.blur(); const link = file ? '' : $('link').value.trim();
  if (!file && !/^https?:\/\/\S+$/i.test(link)) { toast('Paste a full link starting with https://, or choose a video.'); return; }
  resume = false; ask('make', { link, count: +$('count').dataset.value, length: +$('length').dataset.value, style: $('style').dataset.value, headline: $('headline').value, tighten: $('tighten').checked, reader: $('reader').dataset.value });
  jump = true;                                    // to the progress, as soon as there is some
};
// Back in the app, or back on a fresh page, while clips are being made: show how far they are, not the form.
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.busy && scrollY < 80) jump = true; });
$('cancel').onclick = () => ask('cancel');
$('ok').onclick = () => ask('forget');
$('signin').onclick = () => { resume = true; ask('signIn'); };
$('signout').onclick = () => ask('signOut');
window.signedIn = yes => { if (yes && resume && $('link').value) { ask('forget'); $('form').requestSubmit(); } resume = false; };

let hide;
function toast(text) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(hide); hide = setTimeout(() => { $('toast').hidden = true; }, 5000); }
window.toast = toast;

// ------------------------------------------------------------ one clip

const FRAMES = [['AUTO', 'Automatic'], ['FACE', 'Follow the person'], ['CENTER', 'Middle of the picture'], ['FULL', 'Whole picture, blurred edges'], ['CAM_TL', 'Webcam top left, game below'], ['CAM_TR', 'Webcam top right, game below'], ['CAM_BL', 'Webcam bottom left, game below'], ['CAM_BR', 'Webcam bottom right, game below']];
const cards = new Map();

function card(id) {
  const c = { id, seen: '', playing: null, editing: null };
  c.screen = make('button', { className: 'screen', type: 'button' }); c.acts = make('div', { className: 'acts' }); c.el = make('article', { className: 'card clip' }, c.screen, c.acts);
  c.screen.onclick = async () => {
    if (!c.data.ready || c.data.busy || c.playing) return;
    const blob = await (await fetch(`/clip/${id}/video.mp4`)).blob(); stopOthers(c); c.playing = URL.createObjectURL(blob);
    const v = make('video', { src: c.playing, controls: true, playsInline: true, loop: true, poster: poster(c.data) }); c.el.classList.add('open');
    const box = make('div', { className: 'screen' }, v); c.screen.replaceWith(box); c.box = box; v.play().catch(() => {});
  };
  c.stop = () => { if (!c.playing) return; URL.revokeObjectURL(c.playing); c.playing = null; c.box.replaceWith(c.screen); if (!c.editing) c.el.classList.remove('open'); };
  return c;
}
const stopOthers = me => cards.forEach(c => { if (c !== me) c.stop(); });
const poster = k => `/clip/${k.id}/thumb.jpg?v=${k.version}`;

function draw(c, k) {
  c.data = k; const n = k.id.split('-')[1], now = JSON.stringify([k.busy, k.ready, k.version, k.failed, k.saved, k.editable, k.note, k.busy && k.step, k.busy && Math.round(k.share * 100)]);
  if (now === c.seen) return; c.seen = now; if (k.busy) c.stop();
  if (k.busy || !k.ready) { c.screen.style.backgroundImage = ''; c.screen.replaceChildren(make('div', { className: 'wait' }, k.failed ? '' : make('b', {}, Math.round(k.share * 100) + '%'), k.failed ? 'This one did not work' : k.step)); c.screen.ariaLabel = k.step; }
  else { c.screen.style.backgroundImage = `url("${poster(k)}")`; c.screen.replaceChildren(make('i')); c.screen.ariaLabel = `Play clip ${n}`; }
  const button = (text, cls, go) => { const b = make('button', { type: 'button', className: cls }, text); b.onclick = go; return b; };
  const parts = [make('h2', {}, `Clip ${n}`)];
  if (k.ready && !k.busy) parts.push(make('p', { className: 'small dim' }, `${Math.round(k.seconds)} seconds${k.saved ? ' · saved' : ''}`),
    button('Save', 'hot', () => { toast('Saving…'); ask('save', { id: k.id }); }), button('Share', '', () => ask('share', { id: k.id })));
  if (k.ready && !k.busy && k.editable) parts.push(button('Edit', '', () => c.editing ? closeEdit(c) : openEdit(c)));
  if (k.note) parts.push(make('p', { className: 'small bad' }, k.note)); if (k.failed) parts.push(make('p', { className: 'small bad' }, k.failed));
  if (!k.busy) { let sure = false; const b = button('Delete', 'plain dim', () => { if (sure) return ask('remove', { id: k.id }); sure = true; b.textContent = 'Tap again to delete'; setTimeout(() => { sure = false; b.textContent = 'Delete'; }, 3000); }); parts.push(b); }
  c.acts.replaceChildren(...parts); if (k.busy) closeEdit(c);
}

function closeEdit(c) { if (!c.editing) return; c.editing.remove(); c.editing = null; if (!c.playing) c.el.classList.remove('open'); }
function openEdit(c) {
  const k = c.data, text = make('textarea', { value: k.text, spellcheck: false }), head = make('input', { value: k.headline, maxLength: 90, placeholder: 'None' }), frame = make('select'), tight = make('input', { type: 'checkbox', checked: k.tighten });
  FRAMES.forEach(([v, l]) => frame.append(make('option', { value: v }, l))); frame.value = k.framing; const style = make('div', { className: 'seg' }); choice(style, '', styles(), k.captions ? k.style : 'NONE');
  const ideas = make('div', { className: 'chips' }, ...[...k.quotes, k.title].filter((q, i, a) => q && q.length <= 90 && a.indexOf(q) === i).map(q => { const b = make('button', { type: 'button' }, q); b.onclick = () => { head.value = q; }; return b; }));
  const move = { earlier: 0, later: 0 }, length = make('p', { className: 'small dim' });
  const tell = () => { length.textContent = `Starts ${move.earlier ? Math.abs(move.earlier) + ' s ' + (move.earlier > 0 ? 'earlier' : 'later') : 'as now'}, ends ${move.later ? Math.abs(move.later) + ' s ' + (move.later > 0 ? 'later' : 'earlier') : 'as now'}.`; }; tell();
  const nudge = (t, key, by) => { const b = make('button', { type: 'button' }, t); b.onclick = () => { move[key] = Math.max(key === 'earlier' ? -15 : -15, Math.min(key === 'earlier' ? Math.floor(k.start - k.from) : Math.floor(k.to - k.end), move[key] + by)); tell(); }; return b; };
  const apply = make('button', { type: 'button', className: 'hot' }, 'Apply changes'); const field = (l, ...x) => make('label', {}, l, ...x);
  apply.onclick = () => ask('edit', { id: k.id, text: text.value, headline: head.value, framing: frame.value, tighten: tight.checked, captions: style.dataset.value !== 'NONE', ...(style.dataset.value !== 'NONE' && { style: style.dataset.value }), ...move });
  c.editing = make('div', { className: 'edit stack' }, field('Words in the captions', text), field('Headline', head), ideas, make('div', { className: 'label' }, 'Caption look', style), field('Framing', frame),
    make('div', { className: 'label' }, 'Start and end', make('div', { className: 'pair' }, nudge('Start 1 s earlier', 'earlier', 1), nudge('Start 1 s later', 'earlier', -1), nudge('End 1 s earlier', 'later', -1), nudge('End 1 s later', 'later', 1)), length),
    make('label', { className: 'tick' }, tight, 'Cut out silent gaps'), apply);
  c.el.append(c.editing); c.el.classList.add('open');
}

// ------------------------------------------------------------ what the app is doing

window.show = s => {
  const fresh = !state.readers.suggested; state = s;
  if (fresh) { if (s.readers.tooBig) keep.set('reader', 'SMALL'); readerSet = choice($('reader'), 'reader', [['BEST', 'Best'], ['SMALL', 'Quick']], keep.get('reader', s.readers.suggested), first); }
  first(); $('make').disabled = s.busy; $('make').textContent = s.busy ? 'Making clips…' : 'Make clips'; $('account').hidden = !s.signedIn;
  const mine = s.clips.filter(k => k.busy); $('work').hidden = !s.busy; $('step').textContent = s.step;
  if (jump && s.busy) { jump = false; requestAnimationFrame(() => $('work').scrollIntoView({ behavior: 'smooth', block: 'start' })); }
  if (mine.length) { const job = mine[0].id.split('-')[0], all = s.clips.filter(k => k.id.startsWith(job)); $('bar').value = all.reduce((a, k) => a + (k.busy ? k.share : 1), 0) / all.length; } else if (s.share >= 0) $('bar').value = s.share; else $('bar').removeAttribute('value');
  $('extra').textContent = s.reading >= 0 ? `${s.readers.inside && $('reader').dataset.value === 'BEST' ? 'Unpacking' : 'Downloading'} the speech reader, first time only: ${Math.round(s.reading * 100)}%` : ''; $('extra').hidden = s.reading < 0;
  $('trouble').hidden = !s.error && !s.signIn; $('signin').hidden = !s.signIn;
  $('what').textContent = s.signIn ? 'YouTube wants proof that you are a person' : 'That did not work';
  $('why').textContent = s.signIn ? 'Sign in to YouTube and the clips start by themselves. Use a spare Google account: YouTube does not allow this kind of download and can limit accounts that do it. Your password goes only to Google.' : s.error;
  const ids = new Set(s.clips.map(k => k.id)); cards.forEach((c, id) => { if (!ids.has(id)) { c.stop(); c.el.remove(); cards.delete(id); } });
  s.clips.forEach((k, i) => { let c = cards.get(k.id); if (!c) cards.set(k.id, c = card(k.id)); draw(c, k); const at = $('clips').children[i]; if (at !== c.el) $('clips').insertBefore(c.el, at ?? null); });
  $('empty').hidden = s.clips.length > 0 || s.busy; $('times').hidden = !s.details || s.busy; $('details').textContent = s.details;
};
