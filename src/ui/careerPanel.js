// Tafel nach der Expedition (Laufbahn, plan.md 3b.12b, Andre 23. Dezember 2026): je Forscher an Bord füllt sich der Balken
// der Laufbahn um die Lichtungen dieses Durchlaufs. Erreicht er eine Marke, springt das Schild mit dem neuen Titel auf, das
// Porträt bekommt die Kittelfarbe der Stufe. Darunter, was passiert ist: +1 Punkt, Eigenschaft wählen (1 aus 2, Pflicht),
// letzte Fahrt angekündigt, Ruhestand. „Weiter“ geht erst, wenn jede Eigenschaft gewählt ist.
import { edge } from '../view.js';
import { t } from '../text.js';
import { coll, rById, stageOf, perkChoices, setPerk, CAREER, FAREWELL_AT } from '../collection.js';
import { portrait, careerBar, CAREER_MARKS } from './refugePanel.js';

const short = (r) => `Dr. ${r.name.split(' ').slice(-1)[0]}`;
const stageAt = (x) => CAREER.filter((m) => x >= m).length - 1;

export function openCareer({ gains, events }, onDone) {
  // wer vorkommt: Zuwachs, Ereignisse, offene Wahl (in der Reihenfolge des Teams)
  const ids = new Set([...Object.keys(gains), ...events.map((e) => e.rid), ...coll.team.filter((r) => r.perkPending).map((r) => r.id)]);
  // auch wer gerade ausgezogen ist (coll.alumni): seine letzte Zeile mit „zieht nach …“
  const rows = [...coll.team, ...(coll.alumni || [])].filter((r) => ids.has(r.id)).map((r) => {
    const ev = events.filter((e) => e.rid === r.id), gain = gains[r.id] || 0, to = r.xp || 0;
    return { r, gain, from: Math.max(0, to - gain), to, point: ev.filter((e) => e.points).pop(), farewell: ev.some((e) => e.farewell),
      retired: ev.some((e) => e.retired) || ev.some((e) => e.moved), moved: (ev.find((e) => e.moved) || {}).moved };
  });
  if (!rows.length) { onDone(); return; }

  const el = document.createElement('div');
  el.className = 'route refuge career';
  document.getElementById('ui').append(el);
  const fit = () => {
    const box = el.querySelector('.route-in');
    if (!box) return;
    const k = Math.min(1, (window.innerWidth - 24 - edge()) / 760, (window.innerHeight - 24 - edge()) / (box.offsetHeight + 10));
    box.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  window.addEventListener('resize', fit);

  // Zeile: links Porträt (Stufe vor dem Durchlauf, wechselt beim Aufstieg), Mitte Name, Titel und Balken, darunter die Ereignisse
  const rowHtml = (w, i) => {
    const r = w.r, st0 = stageAt(w.from);
    return `<div class="crow t-${r.tier}" data-i="${i}">
      <span class="cpic">${portrait(r, st0)}</span>
      <div class="cinfo"><div class="chead"><b class="nm">${short(r)}</b><b class="stg st${st0}">${t(`stage_${st0}`)}</b>
        ${w.gain ? `<span class="gain">${t('careerGain', w.gain)}</span>` : ''}</div>
        ${careerBar(w.from)}<div class="cmarks">${CAREER_MARKS.map((m, k) => `<span style="left:${(100 * m / FAREWELL_AT).toFixed(1)}%">${k < 3 ? t(`stage_${k + 1}`) : t('careerFarewellTag')}</span>`).join('')}</div>
        <div class="cev"></div></div></div>`;
  };
  el.innerHTML = `<div class="route-in ref cin">
    <h1 class="ref-h">${t('careerTitle')}</h1><p class="line">${t('careerLine')}</p>
    <div class="crows">${rows.map(rowHtml).join('')}</div>
    <div class="cfoot"><button class="go" disabled>${t('careerWait')}</button></div></div>`;
  fit();

  const go = el.querySelector('.go');
  const pending = () => rows.some((w) => w.r.perkPending);
  const refreshGo = () => {
    const ok = !pending() && el.dataset.done === '1';
    go.disabled = !ok;
    go.innerHTML = pending() ? t('careerWait') : `${t('careerGo')}<kbd>↵</kbd>`;
  };

  // Ereignisse einer Zeile anzeigen (nach dem Füllen des Balkens)
  const showEvents = (w, node) => {
    const box = node.querySelector('.cev'), r = w.r;
    let h = '';
    if (w.point) h += `<div class="ce pt">${t('careerPoint', w.point.points)}</div>`;
    if (r.perkPending) {
      h += `<div class="ce pick"><span>${t('careerPick')}</span><div class="perks">${perkChoices(r).map((k) =>
        `<button class="perkbtn" data-perk="${k}"><b>${t(`perk_${k}`)}</b><small>${t(`perkText_${k}`)}</small></button>`).join('')}</div></div>`;
    } else if (r.perk && w.from < 15 && w.to >= 15) h += `<div class="ce pt">${t('careerPicked', t(`perk_${r.perk}`))}</div>`;
    if (w.farewell) h += `<div class="ce bye">${t('careerFarewell')}</div>`;
    if (w.retired && !w.moved) h += `<div class="ce bye">${t('careerRetired')}</div>`;
    if (w.moved) h += `<div class="ce bye">${t('careerMoved', t(`place_${w.moved}`))}</div>`;
    box.innerHTML = h;
    box.querySelectorAll('[data-perk]').forEach((b) => b.addEventListener('click', () => {
      if (!setPerk(r.id, b.dataset.perk)) return;
      showEvents(w, node);
      refreshGo(); fit();
    }));
    if (h) box.classList.add('in');
    fit();
  };

  // Balken der Reihe nach füllen: je Lichtung ein kurzer Schritt; an jeder Marke Aufstieg (Schild, Porträt, kleiner Sprung)
  const nodes = [...el.querySelectorAll('.crow')];
  const STEP = 220;
  let timer = null;
  const fill = (i) => {
    if (i >= rows.length) { el.dataset.done = '1'; refreshGo(); return; }
    const w = rows[i], node = nodes[i];
    node.classList.add('live');
    let x = w.from;
    const tick = () => {
      if (x >= w.to) {
        if (w.retired) { const pic = node.querySelector('.cpic'); pic.innerHTML = portrait(w.r, 4); pic.classList.add('pop'); const s = node.querySelector('.stg'); s.className = 'stg st4'; s.textContent = t('stage_4'); }
        showEvents(w, node);
        node.classList.remove('live');
        timer = setTimeout(() => fill(i + 1), 350);
        return;
      }
      const before = stageAt(x);
      x++;
      node.querySelector('.cbar').outerHTML = careerBar(x, w.from);
      if (stageAt(x) > before) {
        const st = stageAt(x), s = node.querySelector('.stg'), pic = node.querySelector('.cpic');
        s.className = `stg st${st} up`; s.textContent = t(`stage_${st}`);
        pic.innerHTML = portrait(w.r, st);
        pic.classList.remove('pop'); void pic.offsetWidth; pic.classList.add('pop');
        const up = document.createElement('span');
        up.className = 'cup'; up.textContent = t('careerUp', t(`stage_${st}`));
        node.querySelector('.chead').append(up);
        timer = setTimeout(tick, STEP * 4);   // kurz innehalten beim Aufstieg
        return;
      }
      timer = setTimeout(tick, STEP);
    };
    timer = setTimeout(tick, 300);
  };
  // Antippen der Tafel überspringt die Animation (alle Balken gleich voll)
  const skip = () => {
    if (el.dataset.done === '1') return;
    clearTimeout(timer);
    rows.forEach((w, i) => {
      const node = nodes[i], st = w.retired ? 4 : stageAt(w.to);
      node.classList.remove('live');
      node.querySelector('.cbar').outerHTML = careerBar(w.to, w.from);
      const s = node.querySelector('.stg'); s.className = `stg st${st}`; s.textContent = t(`stage_${st}`);
      node.querySelector('.cpic').innerHTML = portrait(w.r, st);
      if (!node.querySelector('.cev').innerHTML) showEvents(w, node);
    });
    el.dataset.done = '1'; refreshGo();
  };
  el.querySelector('.crows').addEventListener('click', (e) => { if (!e.target.closest('[data-perk]')) skip(); });

  const close = (e) => {
    if (e) e.preventDefault();
    if (go.disabled) { skip(); return; }
    clearTimeout(timer);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    el.remove();
    onDone();
  };
  go.addEventListener('click', close);
  const onKey = (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') close(e);
    e.stopPropagation();
  };
  window.addEventListener('keydown', onKey, true);
  fill(0);
}
