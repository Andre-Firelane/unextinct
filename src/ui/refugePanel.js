// Tafeln der Zuflucht (plan.md 3b, 7.0). Jede gehört zu einem Ort in der begehbaren Zuflucht:
// - Holo-Globus und Abflug (openRefuge, mode 'plan' / 'go'): Plätze der Arche (Antippen: Forscher wählen, die Zuflucht hat beliebig viele),
//   Boni für den nächsten Durchlauf, alle Tiere als Karten; Tiere zieht man auf einen Forscher. „Aufbrechen“ startet.
// - Pinnwand (openRefuge, mode 'board'): Postkarten der Partner-Zufluchten, Ansehen, Bewerbungen (Brief: einen von 3 nehmen),
//   alle Forscher der Zuflucht.
// - Rückkehr (openArrivals): je neu gerettetem Tier behalten oder abgeben (Ansehen); hier gibt man meistens ab.
// - Holo-Tafel einer Art (openSpecies): die Tiere dieser Art, einzelne abgeben.
// Ziehen: mit der Maus sofort, auf Touch nach kurzem Halten (sonst scrollt die Liste).
import { edge } from '../view.js';
import { t, LANG } from '../text.js';
import { ICONS } from './icons.js';
import { confirmBox } from './confirm.js';
import { coll, ensureVariants, POINTS, FAME, crewBoni, chirpKey, speciesValue, traitValue, byId, rById, usedPoints, ownerOf, fits,
  assign, unassign, seat, unseat, isBest, randomName, boardAnimals, seated, nextXp, giveAway, hire, threshold, arrivals, settleArrivals, randomPlace, openSeats, nameAnimal, namedOf, NAME_MAX, shownOf, NEEDS, hasInsight, isEndling, seatSlots, companions, companion, setCompanion, isHome, dupHint, resting, friendLevel, friendHearts, friendNext, FRIEND_ARK, releaseAnimal, stageOf, CAREER, CAREER_TOP, FAREWELL_AT, isRetired, activeTeam, teamFull, TEAM_MAX } from '../collection.js';
import { tankSize, exp } from '../expedition.js';
import { NEU_CATCH } from '../collection.js';
const nk = (sp) => (NEU_CATCH && (sp === 'dodo' || sp === 'skink' || sp === 'hippo' || sp === 'mammoth' || sp === 'rail' || sp === 'deer' || sp === 'smilodon' || sp === 'rhino' || sp === 'pika' || sp === 'duck' || sp === 'megalania' || sp === 'meiolania' || sp === 'thunderbird' || sp === 'echidna') ? 'Neu' : '');   // neues Fangsystem: Vielfraß, Tarnfarbe, Weicher Tritt, Trampelpfad (neu)
import { lookIndex, R_LOOKS } from '../looks.js';

const ORDER = { epic: 0, rare: 1, normal: 2 };
const REP = { reptiles: 'skink', birds: 'parrot', mammals: 'lemur' };   // Tierbild im Platzhalter-Porträt

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function animalName(a) {
  const art = window.__game && window.__game.registry.get('art');
  const v = a.variant && art && art.variants[a.sp] && art.variants[a.sp][a.variant];
  return a.egg ? t('ebEgg') : v ? v.name[LANG] : t(`name_${a.sp}`);
}
// Bild der Variante (icon-dodoS1.svg), sonst das der Art
const iconSrc = (a) => (a.egg ? 'art/icon-ebegg.svg' : `art/icon-${a.sp}${a.variant || ''}.svg`);
const dots = (n, of, cls = '') => Array.from({ length: of }, (_, i) => `<i class="${i < n ? `on ${cls}` : ''}"></i>`).join('');
const short = (r) => (r.id === 'ez' ? r.name : `Dr. ${r.name.split(' ').slice(-1)[0]}`);
const fieldName = (r) => `${t('fieldLbl')}: ${t(r.field ? `field_${r.field}` : 'field_all')}`;   // „Fachgebiet: Säugetiere“ (Andre)
const sorted = (list) => list.slice().sort((a, b) => ORDER[a.tier] - ORDER[b.tier] || a.sp.localeCompare(b.sp) || a.id - b.id);

// Porträt: Prof. Noah aus seinem Bildbogen, alle anderen nach ihrem Aussehen (wie die Figur in der Zuflucht, src/looks.js);
// Hintergrund in der Farbe des Fachgebiets, unten rechts ein Tier des Fachgebiets
// Zeile im Bogen = Stufe der Laufbahn (Kittelfarbe, Abzeichen; 4 = Ruhestand mit Hut, plan.md 3b.12b)
export function portrait(r, stage = stageOf(r)) {
  if (r.id === 'ez') return '<span class="portrait"><i class="s"></i><i class="f"></i></span>';
  const x = (lookIndex(r) / (R_LOOKS.length - 1)) * 100, y = stage * 25;
  return `<span class="portrait rp f-${r.field}"><i class="s"></i><i class="f" style="background-position:${x}% ${y}%"><img src="art/icon-${REP[r.field]}.svg" alt=""></i></span>`;
}
// Laufbahn als Balken 0–60 Erfahrung mit Marken an den Stufen (Kittelfarbe der Stufe); x: Erfahrung, ab: Wert vor dem Durchlauf.
// Der Ruhestand zählt Lichtungen (plan.md 3b.17) und steht als Zeile darunter, nicht mehr auf dem Balken.
export const CAREER_MARKS = CAREER.slice(1);
export function careerBar(x, ab = x) {
  const k = (v) => Math.min(100, (100 * v) / CAREER_TOP), pc = (v) => `${k(v).toFixed(1)}%`;
  const ticks = CAREER_MARKS.map((m, i) => `<i class="tick st${i + 1}${x >= m ? ' on' : ''}" style="left:${pc(m)}"></i>`).join('');
  return `<span class="cbar"><i class="old" style="width:${pc(Math.min(ab, x))}"></i><i class="new" style="left:${pc(Math.min(ab, x))};width:${Math.max(0, k(x) - k(Math.min(ab, x))).toFixed(1)}%"></i>${ticks}</span>`;
}

// ark: am Kartentisch der Arche: neue Tiere tragen „neu“, Tank und Würfel wirken erst ab der nächsten Expedition
// drag: Karte lässt sich ziehen (nur Globus/Abflug/Arche); sonst kein data-drag, damit man auf Touch über die Karte scrollen kann
function cardHtml(a, better = false, ark = false, drag = false) {
  const owner = ownerOf(a.id);
  // Gezwitscher (Paradiessittich): Tiere auf der Arche, deren Arten-Bonus oder Nebeneigenschaft auf der nächsten Lichtung auf
  // höchster Stufe läuft. Nur an Bord: vor der Reise ist noch nichts gewürfelt (je Lichtung neu)
  const ch = ark && owner && seated().includes(owner) ? crewBoni(exp.step).chirp : null;
  const boostSp = !!(ch && ch.species.has(a.sp));
  const sv = speciesValue(boostSp ? { ...a, tier: 'epic' } : a);
  const chirpTag = `<i class="chirp-tag">${t('chirpTag')}</i>`;
  // Stufe der Hauptfähigkeit (Arten-Bonus) 1–3 = Seltenheit, mit Sittich-Boost 3; Punkte wie bei den Nebenfähigkeiten (Andre, 22. Dezember 2026)
  const sbLv = boostSp ? 3 : { normal: 1, rare: 2, epic: 3 }[a.tier] || 1;
  const sb = a.egg ? `<span class="sb">${t('ebEggText')}</span>` : isEndling(a) ? `<span class="sb"><b>${t({ ebchick: 'ebChickTag', bearcub: 'bearCubTag' }[a.sp] || 'endlingTag')}</b> ${t({ ebchick: 'ebChickText', bearcub: 'bearCubText' }[a.sp] || 'endlingCardText')}</span>` : sv === null ? `<span class="sb none">${t('sbLater')}</span>`
    : `<span class="sb lv${sbLv}${boostSp ? ' chirp' : ''}">${boostSp ? chirpTag : ''}<span class="lvd" title="${t('trLv', sbLv)}">${dots(sbLv, 3)}</span><b>${t(`sb_${a.sp}${nk(a.sp)}`)}</b> ${t(`sbText_${a.sp}${nk(a.sp)}`, sv)}${ark && (a.sp === 'tortoise' || sv.dice) ? `<em class="later">${t('nextRunOnly')}</em>` : ''}</span>`;
  // Stufe 1–3 als Punkte vor dem Namen (Stufe 3 lila wie episch)
  const traits = a.traits.map((tr0) => { const up = !!(ch && ch.traits.has(chirpKey(a, tr0))), tr = up ? { ...tr0, lv: 3 } : tr0;
    return `<li class="lv${tr.lv}${up ? ' chirp' : ''}">${up ? chirpTag : ''}<span class="lvd" title="${t('trLv', tr.lv)}">${dots(tr.lv, 3)}</span><b>${t(`tr_${tr.id}`)}</b> ${t(`trText_${tr.id}`, traitValue(tr))}</li>`; }).join('');
  const rest = resting(a);
  return `<div class="acard t-${a.tier}${owner ? ' in' : ''}${rest ? ' rest' : ''}"${drag ? ` data-drag="a:${a.id}"` : ''}>
    ${isEndling(a) ? '' : `<span class="cost">${dots(POINTS[a.tier], POINTS[a.tier])}</span>`}
    ${better ? `<span class="better" title="${t('betterTip')}">▲ ${t('better')}</span>` : ''}
    ${rest ? `<span class="who resting">${t('restTag', rest)}</span>` : owner ? `<span class="who">${t('withR', short(owner))}${a.trips ? ` · ${t('lastTrip')}` : ''}</span>` : ark && coll.arrivals.includes(a.id) ? `<span class="who fresh">${t('freshTag')}</span>` : ''}
    <span class="pic"><img src="${iconSrc(a)}" alt="" draggable="false">${a.tier !== 'normal' ? '<i class="star">★</i>' : ''}</span>
    <span class="nm">${a.raised ? `<i class="egm" title="${t('raisedTip')}">${ICONS.eggMark}</i>` : ''}${a.name ? `${esc(a.name)} <i class="fh${friendLevel(a) >= FRIEND_ARK ? ' gold' : ''}" title="${t('friendUp', esc(a.name), friendLevel(a))}">${friendHearts(friendLevel(a))}</i> <small>· ${animalName(a)}</small>` : animalName(a)}</span>
    ${a.tier !== 'normal' ? `<span class="tier">${t(a.tier === 'epic' ? 'tierEpic' : 'tierRare')}</span>` : ''}
    ${sb}
    ${traits ? `<ul class="tr">${traits}</ul>` : ''}
  </div>`;
}

// Boni der Crew als kurze Zeilen
function summary(b, ark = false) {
  const L = [];
  const add = (k, ...v) => L.push(`<li>${t(k, ...v)}</li>`);
  if (b.sun) add('sumSun', b.sun);
  if (b.weatherPlus) add('sumWeather', b.weatherPlus);
  if (b.mounds) add('sumMounds', b.mounds);
  if (b.bigAmber) add('sumBigAmber');
  if (b.dice) add('sumDice', b.dice);
  if (b.freezeK > 1) add('sumChase', b.freezeK);
  if (b.cards > 2) add('sumCards', b.cards);
  if (b.luck) add('sumLuck', Math.round(b.luck * 100));
  if (b.amberPlus || b.amberBigPlus) add('sumAmber', b.amberPlus, b.amberBigPlus);
  if (b.insectMul > 1) add('sumInsect', b.insectMul);
  if (b.gentleEvery) add('sumGentle', b.gentleEvery);
  if (b.completePlus) add('sumComplete', b.completePlus);
  if (b.rarePlus || b.epicPlus) add('sumRadiant', b.rarePlus, b.epicPlus);
  if (b.clueBoth) add('sumClueBoth', Math.round(b.clueBoth * 100), b.clueStart);
  if (b.warmKeep) add('sumWarm', b.warmKeep, b.warmPlus);
  if (b.riverJump) add('sumRiver', b.riverJump);
  if (b.iceJump) add('sumIce', b.iceJump);
  if (b.herdEvery) add('sumHerd', b.herdEvery);
  if (b.ausJump) add('sumAus', b.ausJump);
  if (b.iceComplete) add('sumIceComplete', b.iceComplete);
  if (b.headstrong) add('sumHeadstrong', b.headstrong);
  if (b.fishEnergy) add('sumFish', b.fishEnergy);
  if (b.fillK < 1) add('sumFill', b.fillK);
  else if (b.calm > 1) add('sumCalm', b.calm);
  if (b.swapEvery) add('sumSwap', b.swapEvery);
  if (b.ambush) add('sumAmbush', b.ambush);
  if (b.prey) add('sumPrey', b.prey);
  if (b.chainT) add('sumChainT', b.chainT);
  if (b.callEvery) add('sumCall', b.callEvery);
  if (b.hayN) add('sumHay', b.hayEvery, b.hayN);
  if (b.hoard) add('sumHoard', b.hoard);
  if (b.lure > 1) add('sumLure', b.lure);
  if (b.chirp && b.chirp.n) L.push(`<li class="chirp">${t('sumChirp', b.chirp.n)}</li>`);
  // an Bord: statt der Tankgröße (zählt erst beim nächsten Aufbruch) die Lichtung, ab der die Boni gelten
  return `<div class="tk">${ICONS.energy}<b>${ark ? t('crewFrom') : t('sumTank', tankSize(b))}</b></div>
    ${L.length ? `<ul>${L.join('')}</ul>` : `<p class="none">${t('sumNone')}</p>`}`;
}

// Reiter Expedition: ein Platz der Arche mit Forscher und seinen Tieren (Ablage für Tiere)
function seatHtml(r, i) {
  // noch nicht gebaut: gesperrt, mit Hinweis auf Q (beschriftet, nicht antippbar)
  if (i >= openSeats()) return `<div class="seat locked"><span class="lk">${ICONS.lock}</span><b>${t('seatLocked')}</b><span>${t('seatLockedText')}</span></div>`;
  if (!r) return `<div class="seat free" data-tap="pick:${i}"><b>+ ${t('seatFree')}</b><span>${t(coll.team.some((x) => !isHome(x)) ? 'seatFreeText' : 'seatNoTeam')}</span></div>`;
  const used = usedPoints(r);
  const slots = r.animals.map(byId).filter(Boolean)
    .map((a) => `<span class="slot t-${a.tier}" data-drag="a:${a.id}" data-tap="off:${a.id}"><img src="${iconSrc(a)}" alt="" draggable="false"></span>`).join('');
  return `<div class="seat t-${r.tier}" data-drop="r:${r.id}">
    <span class="who-tap" data-tap="pick:${i}">${portrait(r)}</span>
    <div class="info" data-tap="pick:${i}"><span class="tag">${short(r)}</span><span class="fld">${fieldName(r)}</span>
      <span class="pts">${dots(used, r.points, 'pt')}</span>${xpHtml(r)}</div>
    <div class="slots">${slots || `<span class="add big" data-tap="addHint"><i>+</i><span>${t('dropHere')}</span></span>`}${slots && used < r.points ? '<span class="add" data-tap="addHint"><i>+</i></span>' : ''}</div>
  </div>`;
}

// Erfahrung des Forschers: Lichtungen bis zum nächsten Punkt (plan.md 3b.12)
// Laufbahn (plan.md 3b.12b): Titel als farbiges Schild, Balken mit den Stufen, Eigenschaft, letzte Fahrt
function xpHtml(r) {
  if (isHome(r)) return `<span class="xp">${t('homeOnly')}</span>`;   // Startteam (plan.md 8c.1): fährt nie mit
  const st = stageOf(r), x = r.xp || 0, next = CAREER_MARKS.find((m) => m > x);
  if (isRetired(r)) return `<span class="xp"><b class="stg st4">${t('stage_4')}</b> ${r.deep ? t('retiredStats', r.runs ?? x, r.deep) : t('careerXp', x)}${r.favSp ? ` · ${t('retiredFav', t(`name_${r.favSp}`))}` : ''}${r.movedTo ? `<small>${t('movedTo', t(`place_${r.movedTo}`))}</small>` : ''}</span>`;
  return `<span class="xp"><b class="stg st${st}">${t(`stage_${st}`)}</b>${r.perk ? `<b class="perk" title="${t(`perkText_${r.perk}`)}">${t(`perk_${r.perk}`)}</b>` : ''}${r.farewell != null ? `<b class="last">${t('careerFarewellTag')}</b>` : ''}
    ${careerBar(x)}<small>${t('careerXp', x)}${next ? ` · ${t('careerNextAt', next)}` : ''}</small><small>${t('careerRuns', r.runs || 0, FAREWELL_AT)}</small></span>`;
}

// Forscher als kleine Karte (Team-Reiter und Brief)
function rcardHtml(r, extra = '') {
  if (r.of) extra = `<span class="saw">${t('studentOf', `Dr. ${r.of.split(' ').slice(-1)[0]}`)}</span>${extra}`;   // Schüler eines Ruheständlers
  return `<div class="rcd t-${r.tier}${isRetired(r) ? ' retired' : ''}">
    ${portrait(r)}
    <div class="info"><span class="tag">${short(r)}</span><span class="fld">${fieldName(r)}</span>
      <span class="pts">${dots(r.points, r.points, 'pt')}</span>${xpHtml(r)}${extra}</div>
  </div>`;
}


function giveHtmlUnused(a) {
  const owner = ownerOf(a.id);
  return `<div class="gtile t-${a.tier}${owner ? ' in' : ''}" ${owner ? '' : `data-drag="a:${a.id}"`}>
    <img src="${iconSrc(a)}" alt="" draggable="false"><span class="nm">${animalName(a)}</span>
    ${owner ? `<span class="who">${t('withR', short(owner))}</span>` : `<span class="fm">+${FAME[a.tier]}</span>`}</div>`;
}

// Ein Brief an der Pinnwand: Anlass, darunter die 3 Bewerber (antippen = einstellen; der älteste auch mit 1–3)
function letterHtml(L, li) {
  return `<div class="bgroup"><h4>${t(L.why === 'epic' ? 'letterEpic' : L.why === 'first' ? 'letterFirst' : 'letterBoard')}</h4>
    <div class="appl">${L.people.map((r, i) => `<button class="pick" data-pick="${li}:${i}">${rcardHtml(r)}${li === 0 ? `<kbd>${i + 1}</kbd>` : ''}</button>`).join('')}</div></div>`;
}
// Nächster Brief: 3 leere Karten mit Fragezeichen, darüber wie viel Ansehen noch fehlt
const nextHtml = () => `<div class="bgroup next"><h4>${t('nextAppl', coll.fame, threshold())}</h4>
  <div class="appl">${'<div class="ghost">?</div>'.repeat(3)}</div></div>`;

// onBack: Tafel schließen ohne Aufbruch (Esc); mode 'plan' (Holo-Globus in der Höhle, ohne Aufbruch),
// 'go' (Abflug draußen auf der Plattform, mit Aufbruch) oder 'board' (Pinnwand, ohne Aufbruch)
export function openRefuge(onGo, onBack = null, mode = 'plan', notice = '') {
  const art = window.__game && window.__game.registry.get('art');
  if (art) ensureVariants(art.variants);
  const el = document.createElement('div');
  el.className = 'route refuge';
  document.getElementById('ui').append(el);
  let k = 1, picking = -1;                                // picking: Platz der Arche, für den man gerade einen Forscher wählt
  const scroll = {};

  // Die Tafel nutzt den ganzen Bildschirm: so breit wie möglich (bis 1240), der untere Teil (.fill) so hoch, wie Platz ist.
  // Nur auf kleinen Bildschirmen wird alles verkleinert (dann gilt die verkleinerte Fläche als Platz).
  const fit = () => {
    const W = window.innerWidth - 24 - edge(), H = window.innerHeight - 24 - edge();
    k = Math.min(1, W / 900, H / 640);
    const box = el.querySelector('.route-in'), fill = el.querySelector('.fill');
    if (!box || !fill) return;
    box.style.width = `${Math.min(1240, W / k)}px`;
    fill.style.height = '0px';
    const other = box.offsetHeight;                     // alles außer dem unteren Teil
    fill.style.height = `${Math.max(220, H / k - other)}px`;
    box.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  window.addEventListener('resize', fit);

  const ark = mode === 'ark';                              // Kartentisch der Arche: nur wer an Bord ist, keine Forscher tauschen
  const planHtml = () => `
    <div class="seats">${ark ? (seated().map((r) => seatHtml(r, coll.seats.indexOf(r.id))).join('') || `<div class="seat free"><span>${t('crewNone')}</span></div>`)
      : coll.seats.slice(0, seatSlots()).map((id, i) => seatHtml(id && rById(id), i)).join('')}</div>
    ${!ark && companions().length > 1 ? compHtml() : ''}
    <div class="sum">${summary(crewBoni(), ark)}</div>
    <div class="ref-grid fill sc" data-sc="grid" data-drop="grid">${sorted((ark ? boardAnimals() : coll.animals).filter((a) => !isEndling(a))).map((a) => cardHtml(a, false, ark, true)).join('')}</div>`;

  // Begleiter wählen (plan.md 4.9), erst sobald Q den Robo-Hund gebaut hat: gilt für die ganze Expedition
  const compHtml = () => `<div class="comps"><h4>${t('companionTitle')}</h4>${companions().map((id) =>
    `<button class="comp${companion() === id ? ' on' : ''}" data-comp="${id}"><span class="ico">${ICONS[id === 'parrot' ? 'robo' : id]}</span>
      <span><b>${t(`comp_${id}`)}</b><small>${t(`compEff_${id}`)}</small></span></button>`).join('')}</div>`;

  const boardHtml = () => {
    const active = coll.team.filter((r) => !isRetired(r)), old = [...coll.team.filter(isRetired), ...(coll.alumni || []).slice().reverse()];
    const team = active.map((r) => rcardHtml(r, coll.seats.includes(r.id) ? `<span class="aboard">${t('onArk')}</span>` : '')).join('')
      + (old.length ? `<h4 class="ret-h">${t('retiredTitle')}</h4>${old.map((r) => rcardHtml(r)).join('')}` : '');   // Ahnengalerie (plan.md 3b.12b)
    return `
    <div class="team-bottom fill">
      <div class="board">
        <h3>${t('applTitle')}</h3>
        <div class="bscroll sc" data-sc="board">${coll.letters.map(letterHtml).join('')}${nextHtml()}</div>
      </div>
      <div class="give"><h3>${t('teamAll')} <small class="tcount${teamFull() ? ' full' : ''}">${t('teamCount', activeTeam().length, TEAM_MAX)}</small></h3><div class="give-list sc" data-sc="team">${team}</div></div>
    </div>`;
  };

  // Auswahl für einen Platz der Arche: alle Forscher, die nicht schon sitzen; besetzter Platz: dazu „bleibt in der Zuflucht“
  const pickHtml = () => {
    if (picking < 0) return '';
    const cur = coll.seats[picking];
    const pool = coll.team.filter((r) => !coll.seats.includes(r.id) && !isHome(r) && !isRetired(r));   // das Startteam fährt nie mit (plan.md 8c.1)
    const list = pool.map((r) => `<button class="pick" data-seat="${r.id}">${rcardHtml(r)}</button>`).join('');
    return `<div class="letter picker"><div class="lin">
      <h2>${t('pickTitle')}</h2>
      <div class="appl wrap sc" data-sc="pick">${list || `<span class="empty dark">${t(coll.team.some((x) => !isHome(x)) ? 'pickNone' : 'pickNoTeam')}</span>`}</div>
      <div class="pick-foot">${cur ? `<button class="back leave" data-seat="-">${t('leaveSeat')}</button>` : ''}<button class="back cancel">${t('back')}<kbd>Esc</kbd></button></div>
    </div></div>`;
  };

  // Team voll (TEAM_MAX): wer geht für den Bewerber in den Ruhestand? (plan.md 3b.12b)
  let full = null;                                        // { li, i }: Bewerber, für den Platz gemacht wird
  const fullHtml = () => {
    if (!full) return '';
    const list = activeTeam().map((r) => `<button class="pick" data-out="${r.id}">${rcardHtml(r)}</button>`).join('');
    return `<div class="letter picker"><div class="lin">
      <h2>${t('teamFullTitle', TEAM_MAX)}</h2><p class="pick-line">${t('teamFullLine')}</p>
      <div class="appl wrap sc" data-sc="full">${list}</div>
      <div class="pick-foot"><button class="back cancel full-x">${t('back')}<kbd>Esc</kbd></button></div>
    </div></div>`;
  };
  const render = () => {
    el.querySelectorAll('.sc').forEach((s) => { scroll[s.dataset.sc] = s.scrollTop; });
    const plan = mode !== 'board', canGo = mode === 'go';
    el.innerHTML = `<div class="route-in ref">
      <h1 class="ref-h">${t(ark ? 'crewTitle' : plan ? 'tabExp' : 'pinboard')}</h1>
      <p class="line">${t(ark ? 'crewLine' : plan ? 'planLine' : 'boardLine')}</p>
      ${plan ? planHtml() : boardHtml()}
      ${onBack ? `<button class="back">${t('back')}<kbd>Esc</kbd></button>` : ''}${canGo ? `<button class="go">${t('toBiomes')}<kbd>↵</kbd></button>` : plan && !ark ? `<p class="go-hint">${t('goHint')}</p>` : ''}
      ${plan ? pickHtml() : fullHtml()}</div>
      <div class="ref-toast"></div>`;
    el.querySelectorAll('.sc').forEach((s) => { s.scrollTop = scroll[s.dataset.sc] || 0; });
    el.querySelectorAll('[data-comp]').forEach((b) => b.addEventListener('click', () => { setCompanion(b.dataset.comp); render(); }));
    el.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { const [li, i] = b.dataset.pick.split(':'); pickApplicant(+li, +i); }));
    el.querySelectorAll('[data-seat]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.seat; if (v === '-') unseat(coll.seats[picking]); else seat(v, picking); picking = -1; render(); }));
    el.querySelectorAll('[data-out]').forEach((b) => b.addEventListener('click', () => {
      const f = full, r0 = activeTeam().find((x) => x.id === b.dataset.out);
      full = null;
      const r = hire(f.li, f.i, b.dataset.out);
      render();
      if (r) toast(t('hiredFor', short(r), r0 ? short(r0) : ''));
    }));
    const fx = el.querySelector('.full-x');
    if (fx) fx.addEventListener('click', () => { full = null; render(); });
    const cancel = el.querySelector('.picker .cancel:not(.full-x)');
    if (cancel) cancel.addEventListener('click', () => { picking = -1; render(); });
    if (canGo) el.querySelector('.go').addEventListener('click', go);
    if (onBack) el.querySelector('.route-in > .back').addEventListener('click', (e) => close(e, onBack));
    fit();
  };
  const pickApplicant = (li, i) => {
    if (teamFull()) { full = { li, i }; render(); return; }   // erst jemanden in den Ruhestand schicken
    const r = hire(li, i); if (r) { render(); toast(t('hired', short(r))); }
  };

  let toastT = 0;
  const toast = (msg) => {
    const tt = el.querySelector('.ref-toast');
    tt.textContent = msg;
    tt.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => tt.classList.remove('on'), 2400);
  };
  const shake = (node) => { node.classList.remove('nope'); void node.offsetWidth; node.classList.add('nope'); };

  // ----- Ziehen und Ablegen -----
  const [kind, val] = [(s) => s.split(':')[0], (s) => s.split(':')[1]];
  // 'ok', sonst Grund (noField, noPoints) oder false (Ablage passt nicht zu dem, was man zieht)
  const check = (drag, drop) => {
    if (kind(drag) === 'a') {
      const a = byId(+val(drag));
      if (!a) return false;
      if (kind(drop) === 'r') { const f = fits(rById(val(drop)), a); return f === 'ok' ? 'ok' : f === 'field' ? 'noField' : f === 'rest' ? 'noRest' : 'noPoints'; }
      if (drop === 'grid') return 'ok';
      return false;
    }
    return false;
  };
  const drop = (drag, target) => {
    if (kind(drag) === 'a') {
      const a = byId(+val(drag));
      if (kind(target) === 'r') assign(a.id, val(target));
      else if (target === 'grid') unassign(a.id);
    }
    render();
  };
  const tap = (what) => {
    if (kind(what) === 'pick') { if (!ark && +val(what) < openSeats()) { picking = +val(what); render(); } }
    else if (kind(what) === 'off') { unassign(+val(what)); render(); }
    else if (what === 'addHint') toast(t('dropHereTap'));   // leerer Platz: zuweisen geht per Ziehen
  };

  let st = null, noClick = false;
  const targetAt = (x, y) => { const n = document.elementFromPoint(x, y); return n && n.closest('[data-drop]'); };
  const begin = () => {
    st.active = true;
    clearTimeout(st.timer);
    const r = st.src.getBoundingClientRect();
    const g = document.createElement('div');
    g.className = 'drag-ghost';
    g.append(st.src.cloneNode(true));
    g.style.width = `${st.src.offsetWidth}px`;
    g.style.transform = `scale(${k}) rotate(2deg)`;
    st.off = [st.x - r.left, st.y - r.top];
    st.ghost = g;
    el.append(g);
    st.src.classList.add('dragging');
    el.querySelectorAll('[data-drop]').forEach((d) => {
      const c = check(st.data, d.dataset.drop);
      if (c) d.classList.add(c === 'ok' ? 'can' : 'cant');
    });
    move();
  };
  const move = () => {
    st.ghost.style.left = `${st.x - st.off[0]}px`;
    st.ghost.style.top = `${st.y - st.off[1]}px`;
    const d = targetAt(st.x, st.y);
    el.querySelectorAll('.over').forEach((n) => n !== d && n.classList.remove('over'));
    if (d && (d.classList.contains('can') || d.classList.contains('cant'))) d.classList.add('over');
  };
  const end = (ok) => {
    if (!st) return;
    clearTimeout(st.timer);
    if (st.active) {
      noClick = true;
      setTimeout(() => { noClick = false; }, 0);
      const d = ok && targetAt(st.x, st.y);
      const data = st.data;
      st.ghost.remove();
      st.src.classList.remove('dragging');
      el.querySelectorAll('.can, .cant, .over').forEach((n) => n.classList.remove('can', 'cant', 'over'));
      st = null;
      if (d) {
        const c = check(data, d.dataset.drop);
        if (c === 'ok') drop(data, d.dataset.drop);
        else if (c) { shake(d); toast(t(c)); }
      }
    } else st = null;
  };
  el.addEventListener('pointerdown', (e) => {
    const src = e.target.closest('[data-drag]');
    if (!src || e.button > 0 || el.querySelector('.letter') || mode === 'board') return;
    st = { data: src.dataset.drag, src, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, active: false, touch: e.pointerType !== 'mouse' };
    if (!st.touch) e.preventDefault();                  // keine Textauswahl beim Ziehen mit der Maus
  });
  const onMove = (e) => {
    if (!st) return;
    st.x = e.clientX; st.y = e.clientY;
    if (st.active) { move(); return; }
    const dist = Math.hypot(st.x - st.x0, st.y - st.y0);
    // Ziehen geht vor Scrollen (Andre, 9. Dezember 2026): auf einer Karte zieht der Finger sofort (touch-action: none in
    // style.css), gescrollt wird über die freie Spur rechts neben den Karten und die Lücken
    if (dist > (st.touch ? 8 : 5)) begin();
  };
  const onUp = () => end(true);
  const onCancel = () => end(false);
  const onTouchMove = (e) => { if (st && st.active) e.preventDefault(); };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  el.addEventListener('click', (e) => {
    if (noClick) { e.stopPropagation(); e.preventDefault(); return; }
    const n = e.target.closest('[data-tap]');
    if (n) tap(n.dataset.tap);
    else if (e.target.closest('.acard')) toast(t(ark ? 'crewLine' : 'planLine'));
  }, true);
  el.addEventListener('contextmenu', (e) => e.preventDefault());

  const go = (e) => close(e, onGo);
  const close = (e, then) => {
    if (e) e.preventDefault();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('touchmove', onTouchMove);
    el.remove();
    then();
  };
  const onKey = (e) => {
    if (document.querySelector('.done.confirm')) return;          // die Rückfrage hat ihre eigenen Tasten
    if (picking >= 0) { if (e.code === 'Escape') { picking = -1; render(); } }
    else if (full) { if (e.code === 'Escape') { full = null; render(); } }
    else if (mode === 'board' && coll.letters.length && { Digit1: 1, Digit2: 1, Digit3: 1, Numpad1: 1, Numpad2: 1, Numpad3: 1 }[e.code]) {
      pickApplicant(0, { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code]);
    } else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && mode === 'go') go(e);
    else if (e.code === 'Escape' && onBack) close(e, onBack);
    e.stopPropagation();
  };
  window.addEventListener('keydown', onKey, true);
  render();
  if (notice) toast(notice);                              // z. B. „Neue Bewerbungen“, wenn die Pinnwand nach einer Abgabe aufgeht
}

// ---------- Rückkehr und Holo-Tafel ----------
// Gemeinsamer Rahmen: türkise Tafel, Raster aus Tierkarten, darunter je Karte ein Knopf; Fuß mit Ansehen und Knöpfen
function frame(cls) {
  const el = document.createElement('div');
  el.className = `route refuge ${cls}`;
  document.getElementById('ui').append(el);
  const fit = () => {
    const W = window.innerWidth - 24 - edge(), H = window.innerHeight - 24 - edge(), k = Math.min(1, W / 900, H / 560);
    const box = el.querySelector('.route-in'), fill = el.querySelector('.fill');
    if (!box || !fill) return;
    box.style.width = `${Math.min(1240, W / k)}px`;
    fill.style.height = '0px';
    fill.style.height = `${Math.max(220, Math.min(H / k - box.offsetHeight, 760))}px`;
    box.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  window.addEventListener('resize', fit);
  return { el, fit, off: () => window.removeEventListener('resize', fit) };
}
const fameHtml = (plus) => {
  const need = threshold(), now = Math.min(coll.fame, need), add = Math.max(0, Math.min(need - now, plus));
  return `<div class="fame"><b>${t('fame')} ${coll.fame}${plus ? ` <em>+${plus}</em>` : ''} / ${need}</b><span class="bar"><i style="width:${Math.round(100 * now / need)}%"></i><i class="add" style="width:${Math.round(100 * add / need)}%"></i></span>${coll.fame + plus >= need ? `<span class="mail">${t('newMail')}</span>` : `<small class="togo">${t('fameToGo', need - coll.fame - plus)}</small>`}</div>`;
};

// Rückkehr: neue Tiere; je Karte behalten oder abgeben (Standard behalten). onDone(Ergebnis) nach „Fertig“.
export function openArrivals(onDone) {
  const art = window.__game && window.__game.registry.get('art');
  if (art) ensureVariants(art.variants);
  const list = sorted(arrivals());
  const give = new Set();
  const best = new Set(list.filter(isBest).map((a) => a.id));   // „Besser“ als alle bisherigen dieser Art (plan.md 3b.12)
  const home = new Map(list.map((a) => [a.id, randomPlace()]));   // wohin es käme, steht gleich unter dem Knopf
  const dup = new Set(dupHint());   // einmalig „Doppelte abgeben“ (plan.md 8c.1): diese Karten sind markiert
  const { el, fit, off } = frame('arrive');
  // Zieht ins Tal (Andre, 12. Dezember 2026): ein neues Tier, das im Gehege seiner Art keinen Platz hätte (gerechnet ohne die,
  // die man schon abgibt). Der Knopf unten gibt nur die gewöhnlichen davon ab: am Anfang füllt man die Gehege, danach gehen
  // die Doppelten weg.
  const valley = () => list.filter((a) => !give.has(a.id) && !isEndling(a) && !a.egg && !shownOf(a.sp, give).some((x) => x.id === a.id));
  const render = () => {
    const sc = el.querySelector('.sc'), top = sc ? sc.scrollTop : 0;
    const plus = list.filter((a) => give.has(a.id)).reduce((s, a) => s + FAME[a.tier], 0);
    const out = new Set(valley().map((a) => a.id)), outNormal = valley().filter((a) => a.tier === 'normal').length;
    el.innerHTML = `<div class="route-in ref">
      <h1 class="ref-h">${t('arrTitle')}</h1><p class="line">${t(dup.size ? 'dupLine' : 'arrLine')}</p>
      <div class="arr-why"><span><i class="ico">${ICONS.wissen}</i>${t('whyKeep')}</span><span><i class="ico">${ICONS.pin}</i>${t('whyGive')}</span></div>
      <div class="ref-grid fill sc">${list.map((a) => `<div class="choice${give.has(a.id) ? ' out' : ''}${dup.has(a.id) && !give.has(a.id) ? ' dup' : ''}">${dup.has(a.id) ? `<span class="duptag">${t('dupTag')}</span>` : out.has(a.id) ? `<span class="duptag valley">${t('toValley')}</span>` : ''}${cardHtml(a, best.has(a.id))}
        ${isEndling(a) ? `<div class="kg"><button class="on">${t('endlingStays')}</button></div>` : `<div class="kg"><button class="${give.has(a.id) ? '' : 'on'}" data-k="${a.id}">${t('keep')}</button><button class="${give.has(a.id) ? 'on give' : 'give'}" data-g="${a.id}">${t('giveN', FAME[a.tier])}</button></div>`}
        ${give.has(a.id) ? `<small class="home">${t('newHome', t(`place_${home.get(a.id)}`))}</small>` : ''}</div>`).join('')}</div>
      <div class="arr-foot">${fameHtml(plus)}
        <button class="back" data-all="give"${outNormal ? '' : ' disabled'}>${t('giveNormals', outNormal)}</button><button class="back" data-all="keep">${t('keepAll')}</button>
        <button class="go">${t('arrDone')}<kbd>↵</kbd></button></div></div>
      <div class="ref-toast"></div>`;
    el.querySelector('.sc').scrollTop = top;
    el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { give.delete(+b.dataset.k); render(); }));
    el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { give.add(+b.dataset.g); render(); }));
    el.querySelectorAll('[data-all]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.all === 'keep') give.clear(); else valley().forEach((a) => { if (a.tier === 'normal') give.add(a.id); });
      render();
    }));
    el.querySelector('.go').addEventListener('click', done);
    fit();
  };
  const done = (e) => {
    if (e) e.preventDefault();
    let n = 0, fame = 0, letter = false;
    for (const a of list) if (give.has(a.id)) { const r = giveAway(a.id, home.get(a.id)); if (r) { n++; fame += r.fame; letter = letter || r.letter; } }
    settleArrivals();
    window.removeEventListener('keydown', onKey, true);
    off();
    el.remove();
    onDone({ n, fame, letter });
  };
  const onKey = (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') done(e);
    e.stopPropagation();
  };
  window.addEventListener('keydown', onKey, true);
  render();
}

// Holo-Tafel einer Art: alle Tiere dieser Art, je eins abgeben (seltene und epische mit Rückfrage)
export function openSpecies(sp, onBack) {
  const art = window.__game && window.__game.registry.get('art');
  if (art) ensureVariants(art.variants);
  const { el, fit, off } = frame('species');
  let toastT = 0, editing = null;
  // Benennen: nur ein Tier je Art (Andre); ist eins benannt, haben die anderen keinen Knopf dafür
  const nameRow = (a, named) => editing === a.id
    ? `<div class="kg nmrow"><input class="nmin" maxlength="${NAME_MAX}" value="${esc(a.name || randomName(a.sp))}" placeholder="${t('namePh')}" spellcheck="false"><button class="dice" title="${t('nameDice')}" aria-label="${t('nameDice')}">${ICONS.dice}</button><button class="nmok">${t('nameOk')}</button></div>`
    : `${a.name ? `<div class="fnext">${friendNext(a) === null ? t('friendMax') : t('friendNext', friendNext(a))}</div>` : ''}<div class="kg">${!named || named === a ? `<button class="nmb" data-n="${a.id}">${t(a.name ? 'rename' : 'nameIt')}</button>` : ''}${a.raised ? `<button class="free" data-f="${a.id}">${t('freeIt')}</button>` : ''}${isEndling(a) ? '' : `<button class="give" data-g="${a.id}">${t('giveN', FAME[a.tier])}</button>`}</div>`;
  const render = () => {
    const shown = new Set(shownOf(sp).map((a) => a.id)), named = namedOf(sp);
    const all = sorted(coll.animals.filter((a) => a.sp === sp)), list = [...all.filter((a) => shown.has(a.id)), ...all.filter((a) => !shown.has(a.id))];   // erst die im Gehege
    el.innerHTML = `<div class="route-in ref">
      <h1 class="ref-h">${t(`name_${sp}`)}</h1><p class="line">${t('spLine')} ${t('nameLine')}${list.length > shown.size ? ` ${t('hiddenLine', shown.size, list.length)}` : ''}</p>
      ${sp !== 'flyingfox' ? `<div class="insrow"><b>${t('insights')}</b>${NEEDS.map((k) => hasInsight(sp, k) ? `<span class="got">✓ ${t(`ins_${sp}_${k}`)}</span>` : `<span>${t('insightUnknown')}</span>`).join('')}</div>` : ''}
      <div class="ref-grid fill sc">${list.map((a) => `<div class="choice${shown.has(a.id) ? '' : ' off'}">${shown.has(a.id) ? '' : `<span class="offtag">${t('notShown')}</span>`}${cardHtml(a)}${nameRow(a, named)}</div>`).join('')}</div>
      <div class="arr-foot">${fameHtml(0)}<button class="back">${t('back')}<kbd>Esc</kbd></button></div></div>
      <div class="ref-toast"></div>`;
    el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => ask(byId(+b.dataset.g))));
    el.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => askFree(byId(+b.dataset.f))));
    el.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => { editing = +b.dataset.n; render(); }));
    const inp = el.querySelector('.nmin');
    if (inp) {
      // Tippen gehört dem Feld: nicht an das Spiel weitergeben (WASD, E)
      inp.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); saveName(); }
        if (e.code === 'Escape') { e.preventDefault(); editing = null; render(); }
      });
      el.querySelector('.nmok').addEventListener('click', saveName);
      el.querySelector('.dice').addEventListener('click', () => { inp.value = randomName(sp, inp.value.trim()); inp.focus(); inp.select(); });
      inp.focus(); inp.select();
    }
    el.querySelector('.back').addEventListener('click', close);
    fit();
  };
  const saveName = () => {
    const a = byId(editing), v = el.querySelector('.nmin').value;
    editing = null;
    if (a && nameAnimal(a.id, v)) { render(); toast(v.trim() ? t('namedTo', v.trim().slice(0, NAME_MAX)) : t('nameGone')); } else render();
  };
  const toast = (msg) => {
    const tt = el.querySelector('.ref-toast');
    tt.textContent = msg; tt.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => tt.classList.remove('on'), 2400);
  };
  let asking = false, letter = false;                     // letter: durch eine Abgabe kam ein neuer Brief (→ Pinnwand geht danach auf)
  const ask = (a) => {
    if (!a) return;
    const doIt = () => {
      asking = false; const r = giveAway(a.id); render();
      if (r) { letter = letter || r.letter; toast(t('gaveTo', animalName(a), t(`place_${r.place}`), r.fame) + (r.letter ? ` · ${t('newMail')}` : '')); }
    };
    if (a.tier === 'normal' && !a.name) doIt();
    // benannte Tiere immer mit Rückfrage (Andre: schon aus Versehen abgegeben)
    else { asking = true; confirmBox({ title: t('giveAsk'), text: a.name ? t('giveAskNamed', esc(a.name), FAME[a.tier]) : t('giveAskText', animalName(a), FAME[a.tier]), yes: t('giveYes'), no: t('giveNo') }, doIt, () => { asking = false; }); }
  };
  // Ziehkind ins Tal entlassen: Rückfrage, dann geht die Tafel zu und das Bild vom Tal zeigt, wie es hinausläuft
  let freed = null;
  const askFree = (a) => {
    if (!a) return;
    asking = true;
    confirmBox({ title: t('freeAsk'), text: t('freeAskText', esc(a.name || animalName(a))), yes: t('freeYes'), no: t('freeNo') }, () => {
      asking = false; freed = releaseAnimal(a.id); if (freed) close();
    }, () => { asking = false; });
  };
  const close = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    window.removeEventListener('keydown', onKey, true);
    off(); el.remove(); onBack(letter, freed);
  };
  const onKey = (e) => {
    if (asking || document.querySelector('.done.confirm') || e.target.classList.contains('nmin')) return;
    if (e.code === 'Escape') close(e);
    e.stopPropagation();
  };
  window.addEventListener('keydown', onKey, true);
  render();
}
