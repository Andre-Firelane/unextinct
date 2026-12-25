// Wahl der nächsten Lichtung (plan.md 4.3): türkiser Hintergrund, 2 Karten. Jede zeigt die Belohnung oben, darunter Kartentyp,
// Wetter und beide Arten mit Anzahl. Antippen oder 1/2 wählt, R würfelt neu (dieselben Würfel wie in der Kapsel).
// Oben der Tank (Zeitenergie) mit den Kosten dieses Sprungs, unten die bisher geretteten Tiere.
// Dazu die Schlusstafel des Durchlaufs (Tank leer: erreichte Lichtung, Rekord).
import { edge } from '../view.js';
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { run, REROLLS } from '../supply.js';
import { exp, rollCards, nextCost, costOf, minCost, RIVER, swapHere, swapUsed, swapCard, canJump, breathFor, secondReady, useSecond, leaveCards } from '../expedition.js';
import { biomeOf } from '../maps.js';
import { isWinter, isAustralia } from '../collection.js';
import { tankHtml } from './tank.js';
import { cluesNow } from '../clue.js';
import { askAbort } from './abort.js';

// Dürre-Stufe (Australien, src/drought.js): drei Sonnen, so viele kräftig, wie heiß es ist (Trocken 1, Dürre 2, Glut 3)
const sunsSvg = (dry) => `<svg class="suns" viewBox="0 0 66 22">${[0, 1, 2].map((i) => {
  const cx = 11 + i * 22, on = i <= dry, col = on ? '#F0A33A' : '#E3D3BC';
  const rays = Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, c = Math.cos(a), d = Math.sin(a);
    return `M${(cx + c * 6.5).toFixed(1)} ${(11 + d * 6.5).toFixed(1)}L${(cx + c * 9.5).toFixed(1)} ${(11 + d * 9.5).toFixed(1)}`; }).join('');
  return `<circle cx="${cx}" cy="11" r="4.6" fill="${col}"/><path d="${rays}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
}).join('')}</svg>`;
const wxHtml = (c) => (c.dry == null ? `${ICONS[c.weather] || ''}${t(`weather_${c.weather}`)}`
  : `${c.weather === 'sun' ? '' : ICONS[c.weather] || ''}${sunsSvg(c.dry)}${t(`dry_${c.dry}`)}`);

const animalImg = (sp, cls = '') => `<img class="${cls}" src="art/icon-${sp}.svg" alt="">`;

function rewardHtml(c) {
  if (c.reward === 'endling') {   // Endling: sein Umriss im Dunst, darunter die 3 gefundenen Hinweise
    return `<div class="rw endling"><div class="big">${animalImg(c.sp, 'ghost')}</div>
      <span class="tag">${t('rewardEndling')}</span><small>${t(c.sp === 'bear' ? 'endlingCardNameBear' : 'endlingCardName')}</small></div>`;
  }
  if (c.reward === 'drop') {
    return `<div class="rw drop"><div class="big">${ICONS.drop}</div><span class="tag">${t('rewardDrop')}</span><small>${t('rewardDropText')}</small></div>`;
  }
  if (c.reward === 'rare') {
    return `<div class="rw ${c.tier}"><div class="big">${animalImg(c.sp)}<i class="star">★</i></div>
      <span class="tag">${t(c.tier === 'epic' ? 'rewardEpic' : 'rewardRare')}</span><small>${t(`name_${c.sp}`)}</small></div>`;
  }
  return `<div class="rw animals"><div class="big">${animalImg(c.sp)}</div>
    <span class="tag">${t('rewardAnimals')}</span><small>${t('count', c.sp, c.counts[c.sp])}</small></div>`;
}

function cardHtml(c, i) {
  if (c.reward === 'endling') {
    const clues = cluesNow().map((k) => `<img src="art/icon-clue-${k}.svg" alt="">`).join('');
    return `<button class="rcard r-endling" data-i="${i}"><kbd>${i + 1}</kbd>
    ${rewardHtml(c)}
    <div class="place"><b>${t(`map_${c.map}`)}</b><span class="eclues">${clues}</span></div>
    <div class="elast">${t('endlingLast')}</div></button>`;
  }
  // Keine Aufteilung der Tiere mehr (Andre, 25. Dezember 2026): die Karte sagt nur, was garantiert ist; wer sonst noch da ist,
  // zeigt erst die Lichtung. Nur ein Köder (Bonus) bleibt sichtbar: die Art mit ihrem „+1“
  const beasts = Object.entries(c.lured || {}).filter(([, n]) => n > 0)
    .map(([sp, n]) => `<span class="beast" title="${t('bonus_lure')}">${animalImg(sp)}<i class="lure">+${n}</i></span>`).join('');
  // Hinweis auf den Endling (plan.md 4.8): Bild des nächsten Hinweises in der Ecke
  const clue = c.clue ? `<span class="rclue"><img src="art/icon-clue-${cluesNow()[Math.min(exp.clues, cluesNow().length - 1)]}.svg" alt="">${t('clueTag')}</span>` : '';
  const second = c.second ? `<span class="rsecond">${t('perk_second')}</span>` : '';
  return `<button class="rcard r-${c.reward}${c.tier ? ` t-${c.tier}` : ''}${c.clue ? ' has-clue' : ''}${c.second ? ' is-second' : ''}" data-i="${i}"><kbd>${i + 1}</kbd>${clue}${second}
    ${rewardHtml(c)}
    <div class="place"><b>${t(`map_${c.map}`)}</b><span class="wx">${wxHtml(c)}</span></div>
    ${beasts ? `<div class="beasts">${beasts}</div>` : ''}${swapTag(i)}${c.map === RIVER && exp.boni.riverJump ? `<div class="rpath">${t('riverPath', costOf(c))}</div>`
      : biomeOf(c.map) === 'iceage' && exp.boni.iceJump ? `<div class="rpath">${t('icePath', costOf(c))}</div>`
      : biomeOf(c.map) === 'australia' && exp.boni.ausJump ? `<div class="rpath">${t('ausPath', costOf(c))}</div>` : ''}</button>`;
}

// Beuteblick (Säbelzahnkatze): Tausch-Knopf unten an jeder Karte; benutzt wird er grau (für diese Reling)
function swapTag(i) {
  if (!swapHere()) return '';
  return `<span class="rswap${swapUsed() ? ' used' : ''}" data-s="${i}" title="${t('sb_smilodon')}">${animalImg('smilodon')}${t('swapBtn')}<kbd>T</kbd></span>`;
}

function savedHtml() {
  if (!exp.saved.length) return '';
  const icons = exp.saved.map((a) => `<span class="sv${a.tier ? ` ${a.tier}` : ''}">${animalImg(a.sp + (a.variant || ''))}</span>`).join('');   // Bild der Variante
  return `<div class="saved"><span class="lbl">${t('routeSaved')}</span>${icons}</div>`;
}

// Passt die Tafel in den Bildschirm (wie die Kapsel-Tafel); bottom: unten am Rand (Reling der Arche), sonst in der Mitte
function fitter(el, w, h, bottom = false) {
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 16 - edge()) / w, (window.innerHeight - 16 - edge()) / h);
    el.querySelector('.route-in').style.transform = `translate(-50%, ${bottom ? 0 : -50}%) scale(${k})`;
    // an der Reling: Heimfliegen unter den Tank der Arche (er wächst mit der Spur)
    const tk = bottom && document.querySelector('#ui > .hud-r .tank'), ab = el.querySelector('.abort');
    if (tk && ab) ab.style.top = `${(tk.getBoundingClientRect().bottom + 16) / (+getComputedStyle(ab).zoom || 1)}px`;
  };
  window.addEventListener('resize', fit);
  return { fit, off: () => window.removeEventListener('resize', fit) };
}

// onAbort: Durchlauf abbrechen (Knopf oben rechts, nach Rückfrage; ohne onClose auch Esc)
// onClose: an der Reling der Arche: Tafel schließen und weiter an Deck herumlaufen (Knopf „Zurück“ oder Esc). Die Karten
// bleiben dann für diese Lichtung dieselben (exp.offer), sonst wäre Schließen und neu Öffnen ein Würfeln umsonst.
// onSelect (Reling, Andre 7. Dezember 2026): kein türkiser Hintergrund, die Karten liegen als Leiste unten, oben sieht man
// das Wolkenloch. Antippen (oder 1/2/3) wählt eine Karte aus und das Loch zeigt ihre Lichtung; erst „Hinfliegen“ (Enter) bestätigt.
export function openRoute(onPick, onAbort, onClose, onSelect) {
  const rail = !!onSelect;
  let sel = 0;
  let cards = exp.offer && exp.offer.step === exp.step ? exp.offer.cards : rollCards();
  exp.offer = { step: exp.step, cards };
  const el = document.createElement('div');
  el.className = rail ? 'route rail' : 'route';
  document.getElementById('ui').append(el);
  const wide = cards.length > 2;          // Ralle (episch): 3 Karten (nach den Karten selbst: unterwegs umgesteckt zählt erst ab der nächsten Wahl)
  const { fit, off } = rail ? fitter(el, cards.length > 3 ? 1260 : wide ? 1000 : 720, 360, true) : fitter(el, cards.length > 3 ? 1200 : wide ? 940 : 660, 640);
  const select = (i) => {
    if (!cards[i]) return;
    sel = i;
    el.querySelectorAll('.rcard').forEach((b) => b.classList.toggle('sel', +b.dataset.i === i));
    onSelect(cards[i]);
    // Flusspfad: der Sprung zum Endling kann billiger sein als die anderen, also je Karte prüfen
    const go = el.querySelector('.go');
    if (go) {
      const short = !canJump(cards[i]), breath = breathFor(cards[i]);   // Letzter Atem: springt trotzdem (plan.md 3b.12b)
      go.disabled = short;
      go.classList.toggle('breath', breath);
      go.innerHTML = short ? t('routeShort') : breath ? `${t('routeBreath')}<kbd>Enter</kbd>` : `${t('routeGo')}<kbd>Enter</kbd>`;
    }
  };
  const render = () => {
    el.classList.toggle('three', cards.length === 3);   // Neu würfeln nach dem Umstecken kann die Zahl ändern
    el.classList.toggle('four', cards.length > 3);     // Ralle (episch) und Endling-Karte
    const dots = Array.from({ length: exp.step + 1 }, (_, i) => `<i class="${i < exp.step ? 'past' : 'now'}"></i>`).join('');
    const dice = Array.from({ length: run.maxRerolls || REROLLS }, (_, i) => `<span class="${i < run.rerolls ? '' : 'used'}">${ICONS.die}</span>`).join('');
    const rerollBtn = `<button class="reroll"${run.rerolls > 0 ? '' : ' disabled'}><span class="dice">${dice}</span>${t('reroll')}<kbd>R</kbd></button>`
      + (secondReady() ? `<button class="reroll second" title="${t('perkText_second')}">${t('perk_second')}<kbd>Z</kbd></button>` : '');
    el.innerHTML = (rail ? `<div class="route-in">
      <div class="rcards">${cards.map(cardHtml).join('')}</div>
      <div class="rbar">${rerollBtn}<button class="go">${t('routeGo')}<kbd>Enter</kbd></button></div></div>` : `<div class="route-in">
      <div class="steps">${dots}</div>
      <h1>${t('routeTitle', exp.step + 1)}</h1><p>${t('routePick')}</p>
      <div class="rtank"><div class="tank in">${tankHtml(exp.energy, isWinter() || isAustralia() ? minCost() : nextCost(), exp.amber)}</div>
        ${exp.record ? `<span>${t('recordLine', exp.record)}</span>` : ''}</div>
      <div class="rcards">${cards.map(cardHtml).join('')}</div>
      ${rerollBtn}
      ${savedHtml()}</div>`) + `
      ${onAbort ? `<button class="abort">${t('abortBtn')}${onClose ? '' : '<kbd>Esc</kbd>'}</button>` : ''}
      ${onClose ? `<button class="back">${t('routeBack')}<kbd>Esc</kbd></button>` : ''}`;
    const bk = el.querySelector('.back');
    if (bk) bk.addEventListener('pointerdown', (e) => { e.preventDefault(); close(); onClose(); });
    const ab = el.querySelector('.abort');
    if (ab) ab.addEventListener('pointerdown', (e) => { e.preventDefault(); abort(); });
    el.querySelectorAll('.rcard').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (rail) select(+b.dataset.i); else pick(+b.dataset.i); }));
    el.querySelectorAll('.rswap').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); swap(+b.dataset.s); }));
    el.querySelector('.reroll:not(.second)').addEventListener('pointerdown', (e) => { e.preventDefault(); reroll(); });
    const sec = el.querySelector('.reroll.second');
    if (sec) sec.addEventListener('pointerdown', (e) => { e.preventDefault(); second(); });
    const go = el.querySelector('.go');
    if (go) go.addEventListener('pointerdown', (e) => { e.preventDefault(); pick(sel); });
    if (rail) select(Math.min(sel, cards.length - 1));
    fit();
  };
  const reroll = () => {
    if (run.rerolls <= 0) return;
    run.rerolls--;
    cards = rollCards();
    if (exp.secondStep === exp.step && exp.secondCard) cards.push(exp.secondCard);   // die zweite Chance bleibt liegen
    exp.offer = { step: exp.step, cards };
    sel = 0;
    render();
    el.querySelector('.rcards').classList.add('roll');
  };
  // Zweite Chance (Vogelkundler): die liegengelassene Karte der letzten Wahl kommt dazu
  const second = () => {
    if (!useSecond(cards)) return;
    exp.offer = { step: exp.step, cards };
    sel = cards.length - 1;
    render();
    const b = el.querySelector(`.rcard[data-i="${sel}"]`);
    if (b) b.classList.add('swapped');
  };
  const swap = (i) => {
    if (!swapCard(cards, i)) return;
    exp.offer = { step: exp.step, cards };
    sel = i;
    render();
    const b = el.querySelector(`.rcard[data-i="${i}"]`);
    if (b) b.classList.add('swapped');
  };
  const pick = (i) => {
    const c = cards[i];
    if (!c || (rail && !canJump(c))) return;   // an der Reling: erst Bernstein in den Zeitkern
    leaveCards(cards, c);                      // für die Zweite Chance
    exp.offer = null;
    close();
    onPick(c);
  };
  const abort = () => {
    window.removeEventListener('keydown', onKey, true);   // solange die Rückfrage offen ist, keine Kartenwahl per Taste
    askAbort(false, () => { close(); onAbort(); }, () => window.addEventListener('keydown', onKey, true));
  };
  const onKey = (e) => {
    if (e.code === 'Escape' && onClose) { e.stopPropagation(); e.preventDefault(); close(); onClose(); return; }
    if (e.code === 'Escape' && onAbort) { e.stopPropagation(); e.preventDefault(); abort(); return; }
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
    if (n !== undefined) { if (rail) select(n); else pick(n); }
    else if (rail && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space')) pick(sel);
    else if (e.code === 'KeyR') reroll();
    else if (e.code === 'KeyZ') second();
    else if (rail && e.code === 'KeyT') swap(sel);
    e.stopPropagation(); e.preventDefault();
  };
  const close = () => { window.removeEventListener('keydown', onKey, true); off(); el.remove(); };
  window.addEventListener('keydown', onKey, true);
  render();
}

// Ende des Durchlaufs (Tank leer): erreichte Lichtung, Rekord, alle geretteten Tiere, „Neue Expedition“
export function showRunDone(onNew) {
  const el = document.createElement('div');
  el.className = 'route';
  document.getElementById('ui').append(el);
  const { fit, off } = fitter(el, 660, 420);
  el.innerHTML = `<div class="route-in end">
    <div class="steps">${Array.from({ length: exp.step }, () => '<i class="past"></i>').join('')}</div>
    <h1>${t('runDoneTitle')}</h1><p>${t('runDoneLine', exp.step, exp.saved.length)}</p>
    <p class="rec">${exp.newRecord ? `<b>${t('newRecord')}</b>` : t('recordLine', exp.record)}</p>
    ${savedHtml()}
    <button class="go">${t('toRefuge')}</button></div>`;
  const go = (e) => { e.preventDefault(); window.removeEventListener('keydown', onKey, true); off(); el.remove(); onNew(); };
  const onKey = (e) => { if (e.code === 'Enter' || e.code === 'Space') go(e); };
  el.querySelector('.go').addEventListener('click', go);
  window.addEventListener('keydown', onKey, true);
  fit();
}
