// Tierbuch (plan.md 7b): zeigt die Sammlung und wie vollständig sie ist, keine einzelnen Tiere (die gibt es an der
// Holo-Tafel). Knopf unten links (überall: Lichtung, Arche, Zuflucht) oder Taste I. Reiter Arten, Rufe, Endlinge, Fische.
// Solange es offen ist, stehen die laufenden Szenen still. Schließen: ✕, Esc, I oder neben die Tafel tippen;
// A/D oder Pfeile wechseln den Reiter, 1–4 springen hin.
import { t, LANG } from '../text.js';
import { coll, namedOf, BOOK_SPECIES, BOOK_TOOLS, TOOL_WORKS, ENDLINGS, SPECIES_BIOME, bookProgress, bookSeen } from '../collection.js';
import { CLUE_SETS } from '../clue.js';
import { FISH, TIER_HEX, fishSvg } from '../fishing.js';
import { ICONS } from './icons.js';
import { sfx, ANIMAL_SOUND, CALL_DETUNE } from '../sound.js';

const TABS = ['species', 'calls', 'endlings', 'fish'];
const BLOCKERS = '.askname, .route, .biomes, .supply, .ref, .news, .confirm, .gmenu, #menu:not(.gone), #loading:not(.gone)';
const BOOK_ICON = `<svg viewBox="0 0 40 40" width="34" height="34">
  <path d="M7 9 C13 6 17 7 20 10 C23 7 27 6 33 9 L33 32 C27 29 23 30 20 33 C17 30 13 29 7 32 Z" fill="#2E7C74"/>
  <path d="M9 10 C14 8 17 9 19 11 L19 30 C17 28 14 27 9 29 Z M21 11 C23 9 26 8 31 10 L31 29 C26 27 23 28 21 30 Z" fill="#FFF7EA"/>
  <path d="M11 14 L17 15 M11 18 L17 19 M11 22 L16 23 M23 15 L29 14 M23 19 L29 18 M23 23 L28 22" stroke="#9CC9BF" stroke-width="1.6" stroke-linecap="round"/></svg>`;

let btn = null, el = null, tab = 0, paused = [];
const game = () => window.__game;
const art = () => game()?.registry.get('art') || { variants: {} };
const name = (sp) => t(`name_${sp}`);
// Varianten einer Art in fester Reihenfolge: normal, die seltenen, die epischen
function variantsOf(sp) {
  const all = art().variants[sp] || {}, ids = Object.keys(all);
  return [{ id: 'N', tier: 'normal', name: name(sp), img: `art/icon-${sp}.svg` },
    ...['rare', 'epic'].flatMap((tier) => ids.filter((id) => all[id].tier === tier)
      .map((id) => ({ id, tier, name: all[id].name[LANG] || all[id].name.en, img: `art/icon-${sp}${id}.svg` })))];
}
const caught = (sp) => coll.book.caught[sp] || {};
const total = (sp) => Object.values(caught(sp)).reduce((s, n) => s + n, 0);
const isFresh = (sp) => coll.book.fresh.includes(sp);

export function setupBook() {
  btn = document.createElement('div');
  btn.className = 'bookbtn';
  btn.innerHTML = `<div class="shadow"></div><div class="box"></div><span class="ico">${BOOK_ICON}</span><i class="dot"></i>`;
  btn.title = `${t('book')} (I)`;
  btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
  document.getElementById('ui').append(btn);
  window.addEventListener('keydown', (e) => {
    if (el || e.code !== 'KeyI' || e.repeat || /INPUT|TEXTAREA/.test(e.target?.tagName || '')) return;   // beim Tippen eines Namens nicht
    if (document.querySelector(BLOCKERS)) return;
    e.stopPropagation(); e.preventDefault();
    openBook();
  }, true);
  setInterval(markButton, 1000);   // Punkt am Knopf: etwas Neues seit dem letzten Aufschlagen
  markButton();
}
function markButton() { if (btn) btn.classList.toggle('new', coll.book.fresh.length > 0); }
function toggle() { if (el) closeBook(); else if (!document.querySelector(BLOCKERS)) openBook(); }

// start: Reiter, auf dem das Buch aufgeht (das Aquarium-Pult öffnet die Fische)
export function openBook(start) {
  if (el) return;
  // neu Entdecktes zuerst zeigen: steht es nur bei den Endlingen, dort aufschlagen
  const f = coll.book.fresh;
  tab = start !== undefined ? start : f.length && f.every((sp) => ENDLINGS.includes(sp)) ? 2 : 0;
  paused = (game()?.scene.getScenes(true) || []);
  for (const s of paused) s.scene.pause();
  el = document.createElement('div');
  el.className = 'book';
  el.innerHTML = `<div class="book-in"><button class="bk-x" title="${t('bookClose')}">✕</button><div class="bk-tabs"></div><div class="bk-page"></div></div>`;
  document.getElementById('ui').append(el);
  el.fresh = new Set(f);   // „Neu“ bleibt sichtbar, solange das Buch offen ist
  bookSeen(); markButton();
  render();
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('keydown', onKey, true);
}
function closeBook() {
  if (!el) return;
  window.removeEventListener('keydown', onKey, true);
  el.remove(); el = null;
  for (const s of paused) if (s.sys.isPaused()) s.scene.resume();
  paused = [];
}
function onKey(e) {
  const k = e.code;
  if (k === 'Escape' || k === 'KeyI') closeBook();
  else if (k === 'KeyA' || k === 'ArrowLeft') { tab = (tab + TABS.length - 1) % TABS.length; render(); }
  else if (k === 'KeyD' || k === 'ArrowRight' || k === 'Tab') { tab = (tab + 1) % TABS.length; render(); }
  else if (+e.key >= 1 && +e.key <= TABS.length) { tab = +e.key - 1; render(); }
  else if (k === 'KeyW' || k === 'ArrowUp' || k === 'KeyS' || k === 'ArrowDown') {
    el.querySelector('.bk-page').scrollBy({ top: (k === 'KeyW' || k === 'ArrowUp' ? -1 : 1) * 160, behavior: 'smooth' });
  }
  e.stopPropagation(); e.preventDefault();
}
function onDown(e) {
  const tb = e.target.closest('[data-tab]');
  if (tb) { e.preventDefault(); tab = +tb.dataset.tab; render(); return; }
  const play = e.target.closest('[data-call]');
  if (play) { e.preventDefault(); sfx(ANIMAL_SOUND[play.dataset.call], { detune: CALL_DETUNE[play.dataset.call] || 0 }); play.classList.remove('ping'); void play.offsetWidth; play.classList.add('ping'); return; }
  if (e.target.closest('.bk-x') || !e.target.closest('.book-in')) { e.preventDefault(); closeBook(); }
}

function render() {
  el.querySelector('.bk-tabs').innerHTML = TABS.map((id, i) => {
    const dot = (id === 'species' && [...el.fresh].some((sp) => BOOK_SPECIES.includes(sp))) || (id === 'endlings' && [...el.fresh].some((sp) => ENDLINGS.includes(sp)));
    return `<button class="bk-tab${i === tab ? ' on' : ''}" data-tab="${i}">${t(`bookTab${id[0].toUpperCase()}${id.slice(1)}`)}${dot ? '<i class="dot"></i>' : ''}</button>`;
  }).join('');
  const page = el.querySelector('.bk-page');
  page.innerHTML = [speciesPage, callsPage, endlingsPage, fishPage][tab]();
  page.scrollTop = 0;
}

function summary() {
  const sps = BOOK_SPECIES;
  const met = sps.filter((sp) => coll.book.found.includes(sp)).length;
  let v = 0, V = 0;
  for (const sp of sps) { const vs = variantsOf(sp); V += vs.length; v += vs.filter((x) => caught(sp)[x.id]).length; }
  const e = ENDLINGS.filter((sp) => total(sp) > 0).length;
  return `<p class="bk-sum">${t('bookSum', met, sps.length, v, V, e, ENDLINGS.length)}</p>`;
}

function toolCell(sp, tool) {
  const tried = (coll.book.tools[sp] || []).includes(tool), works = TOOL_WORKS[sp].includes(tool);
  const st = !tried ? 'no' : works ? 'ok' : 'not';
  const label = `${t('bookToolNames')[tool]}: ${t('bookToolState')[st]}`;
  return `<span class="bk-tool s-${st}" title="${label}">${ICONS[tool]}<i>${st === 'no' ? '?' : st === 'ok' ? '✓' : '✕'}</i></span>`;
}

function speciesCard(sp) {
  const met = coll.book.found.includes(sp) || total(sp) > 0;
  const fresh = el.fresh.has(sp) ? `<span class="bk-new">${t('bookNew')}</span>` : '';
  if (!met) {
    return `<div class="bk-card unknown">${fresh}<div class="bk-head"><img class="bk-pic sil" src="art/icon-${sp}.svg" alt=""><div><b>?</b><small>${t('bookUnknown')}</small></div></div></div>`;
  }
  const vs = variantsOf(sp), c = caught(sp);
  const [n, of] = bookProgress(sp, vs.slice(1).map((x) => x.id));
  const vars = vs.map((x) => `<span class="bk-var t-${x.tier}${c[x.id] ? ' got' : ''}" title="${c[x.id] ? x.name : '?'}">
    <img class="${c[x.id] ? '' : 'sil'}" src="${x.img}" alt=""><small>${c[x.id] ? `×${c[x.id]}` : '–'}</small></span>`).join('');
  const call = coll.book.calls.includes(sp)
    ? `<button class="bk-play" data-call="${sp}">▶ ${t('bookListen')}</button>` : `<span class="bk-none">${t('bookNoCall')}</span>`;
  const named = namedOf(sp);
  return `<div class="bk-card${n === of ? ' done' : ''}${fresh ? ' new' : ''}">${fresh}
    <div class="bk-head"><img class="bk-pic" src="art/icon-${sp}.svg" alt=""><div><b>${name(sp)}</b><small>${t(`biome_${SPECIES_BIOME[sp] || 'islands'}`)} · ${t('bookSaved', total(sp))}${(coll.bornFree || {})[sp] ? ` · ${t('bookBornFree', coll.bornFree[sp])}` : ''}</small></div>
      <span class="bk-prog">${n}/${of}</span></div>
    <span class="bk-bar"><i style="width:${Math.round((100 * n) / of)}%"></i></span>
    <div class="bk-row"><span class="bk-lbl">${t('bookVariants')}</span><span class="bk-vars">${vars}</span></div>
    <div class="bk-row"><span class="bk-lbl">${t('bookCall')}</span>${call}</div>
    <div class="bk-row"><span class="bk-lbl">${t('bookTools')}</span><span class="bk-tools">${BOOK_TOOLS.map((tl) => toolCell(sp, tl)).join('')}</span></div>
    ${named ? `<div class="bk-row"><span class="bk-lbl">${t('bookName')}</span><b class="bk-named">${LANG === 'de' ? `„${named.name}“` : `“${named.name}”`}</b></div>` : ''}
    <p class="bk-fact">${t(`fact_${sp}`)}</p>
  </div>`;
}
function speciesPage() {
  // neu Entdecktes vorne, sonst feste Reihenfolge
  const order = [...BOOK_SPECIES.filter((sp) => el.fresh.has(sp)), ...BOOK_SPECIES.filter((sp) => !el.fresh.has(sp))];
  return `${summary()}<div class="bk-cards">${order.map(speciesCard).join('')}</div>`;
}

function callsPage() {
  const tiles = [...BOOK_SPECIES, ...ENDLINGS].map((sp) => {
    const has = ENDLINGS.includes(sp) ? total(sp) > 0 : coll.book.calls.includes(sp);
    return has
      ? `<button class="bk-call" data-call="${sp}"><img src="art/icon-${sp}.svg" alt=""><b>${name(sp)}</b><span>▶</span></button>`
      : `<div class="bk-call off"><img class="sil" src="art/icon-${sp}.svg" alt=""><b>?</b></div>`;
  }).join('');
  return `<p class="bk-sum">${t('bookCallsLine')}</p><div class="bk-calls">${tiles}</div>`;
}

function endlingsPage() {
  return ENDLINGS.map((sp) => {
    const n = total(sp), clues = coll.book.clues, CLUES = CLUE_SETS[sp === 'bear' ? 'iceage' : 'islands'];   // Höhlenbärin: Spur der Eiszeit
    const rows = CLUES.map((k) => clues.includes(k)
      ? `<div class="bk-clue got"><img src="art/icon-clue-${k}.svg" alt=""><span>${[].concat(t(`clueFound_${k}`)).join(' ')}</span></div>`
      : `<div class="bk-clue"><img class="sil" src="art/icon-clue-${k}.svg" alt=""><span>?</span></div>`).join('');
    const fresh = el.fresh.has(sp) ? `<span class="bk-new">${t('bookNew')}</span>` : '';
    return `<div class="bk-end${n ? ' done' : ''}">${fresh}
      <img class="bk-endpic${n ? '' : ' sil'}" src="art/icon-${sp}.svg" alt="">
      <div class="bk-endinfo"><b>${n ? name(sp) : '?'}</b><small>${t(sp === 'bear' ? 'place_cave' : 'place_madagascar')}</small>
        <h4>${t('bookClues')} · ${CLUES.filter((k) => clues.includes(k)).length}/${CLUES.length}</h4>${rows}
        ${n ? `<p class="bk-eggs">${t(sp === 'bear' ? 'bookCubs' : 'bookEggs', n)}</p><button class="bk-play" data-call="${sp}">▶ ${t('bookListen')}</button><p class="bk-fact">${t(`fact_${sp}`)}</p>`
          : `<p class="bk-none">${t(sp === 'bear' ? 'bookEndlingLockedBear' : 'bookEndlingLocked')}</p>`}
      </div></div>`;
  }).join('');
}

// Fische (plan.md 5.7): je Gewässer alle Arten; gefangene mit Bild, Seltenheit, Zahl und größtem Fisch, ausgestorbene mit der
// Zahl im Aquarium; ungefangene als dunkler Umriss
function fishPage() {
  const book = coll.fish.book, ids = Object.keys(FISH);
  const inTank = (id) => coll.fish.tank.filter((f) => f.id === id).length;
  const card = (id) => {
    const b = book[id], tier = FISH[id].tier;
    if (!b) return `<div class="bk-fish">${fishSvg(id, true, 84)}<b>?</b></div>`;
    return `<div class="bk-fish got" style="--tc:${TIER_HEX[tier]}">${fishSvg(id, false, 84)}<b>${t(`fish_${id}`)}</b>
      <span class="ft-tier" style="background:${TIER_HEX[tier]}">${t(`fishTier_${tier}`)}</span>
      <small>${t('bookFishLine', b.n, b.best)}</small>${FISH[id].extinct ? `<small>${t('bookFishTank', inTank(id))}</small>` : ''}</div>`;
  };
  const pools = [...new Set(ids.map((id) => FISH[id].pool))];
  return `<p class="bk-sum">${t('bookFishSum', ids.filter((id) => book[id]).length, ids.length, coll.fish.tank.length)}</p>`
    + pools.map((pl) => `<h4 class="bk-water">${t(`water_${pl}`)}</h4><div class="bk-fishes">${ids.filter((id) => FISH[id].pool === pl).map(card).join('')}</div>`).join('');
}
