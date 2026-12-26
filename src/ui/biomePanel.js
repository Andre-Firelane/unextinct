// Biomwahl vor jedem Aufbruch (plan.md 6a): auch wenn nur ein Biom frei ist, damit man von Anfang an sieht, dass es mehr gibt.
// Je Biom eine Karte mit Moodbild (art/biome-<id>.svg aus stil-tests/biomwahl.cjs): frei mit Tier, gesperrt nur die Landschaft
// mit Schloss in der Mitte und darunter das gesammelte Wissen bis zur Freischaltung. Frei, aber noch nicht gebaut: „bald“.
// Antippen oder 1–4 wählt, Enter/E bricht auf (grüner Knopf), Esc geht zurück (wenn es ein Zurück gibt).
import { edge } from '../view.js';
import { t } from '../text.js';
import { coll, BIOMES, biomeOpen, noteOpened, endlingPlayable, setBiome, friendsForArk, passenger, setPassenger, friendLevel, friendHearts, boostTrait } from '../collection.js';

// Passagier (Freundschaftsstufe 4, plan.md): ein benannter Freund darf mit auf die Arche; Stufe 5 macht eine Eigenschaft stärker
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function passHtml() {
  const list = friendsForArk();
  if (!list.length) return '';
  const cur = passenger();
  const chip = (a) => {
    const bt = boostTrait(a);
    return `<button class="pchip${cur === a ? ' sel' : ''}" data-p="${a.id}"><img src="art/icon-${a.sp}${a.variant || ''}.svg" alt="">
      <span><b>${esc(a.name)} <i class="fh">${friendHearts(friendLevel(a))}</i></b>${bt ? `<small>${t('passBoost', t(`tr_${bt.id}`))}</small>` : ''}</span></button>`;
  };
  return `<div class="pass"><b class="ph">${t('passTitle')}</b>${list.map(chip).join('')}<button class="pchip none${cur ? '' : ' sel'}" data-p="0">${t('passNone')}</button></div>`;
}

const playable = (b) => b.built && biomeOpen(b);

export function openBiomes(onGo, onBack = null) {
  const el = document.createElement('div');
  el.className = 'biomes';
  document.getElementById('ui').append(el);
  noteOpened();
  if (!playable(BIOMES.find((b) => b.id === coll.biome) || {})) setBiome(BIOMES[0].id);

  const card = (b, i) => {
    const open = biomeOpen(b), ok = playable(b), sel = coll.biome === b.id;
    const p = Math.min(1, coll.wissenTotal / (b.need || 1));
    // gesperrt: mit spielbarem Endling davor „Rette den Elefantenvogel“, sonst (übergangsweise) der Wissen-Balken (plan.md 3b.17)
    const foot = !open && b.after && endlingPlayable(b.after) ? `<span class="need">${t('biomeAfter', t(`name_${b.after}`))}</span>`
      : !open
      ? `<span class="need">${t('biomeNeed', coll.wissenTotal, b.need)}</span><span class="bar"><i style="width:${(p * 100).toFixed(1)}%"></i></span>`
      : !ok ? `<span class="soon">${t('biomeSoon')}</span>` : '';
    return `<button class="bcard${sel ? ' sel' : ''}${ok ? '' : ' off'}" data-id="${b.id}"${ok ? '' : ' aria-disabled="true"'}>
      ${ok ? `<kbd>${i + 1}</kbd>` : ''}<img src="art/biome-${b.id}${open ? '' : '-locked'}.svg" alt="">
      <span class="lbl"><b>${t(`biome_${b.id}`)}</b><small>${t(`biomeEra_${b.id}`)}</small>${foot}</span></button>`;
  };
  const render = () => {
    el.innerHTML = `<div class="biomes-in">
      <h1>${t('biomeTitle')}</h1><p class="line">${t('biomeLine')}</p>
      <div class="bcards">${BIOMES.map(card).join('')}</div>
      <div class="bfoot">${passHtml()}${onBack ? `<button class="back">${t('back')}<kbd>Esc</kbd></button>` : ''}<button class="go">${t('depart')}<kbd>↵</kbd></button></div></div>`;
    fit();
  };
  const fit = () => {
    const box = el.querySelector('.biomes-in');
    if (!box) return;
    const k = Math.min(1, (window.innerWidth - 24 - edge()) / 1560, (window.innerHeight - 24 - edge()) / 800);
    box.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  const pick = (id) => {
    const b = BIOMES.find((x) => x.id === id);
    if (!b || !playable(b) || coll.biome === id) return;
    setBiome(id);
    render();
  };
  const close = (then) => {
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    el.remove();
    then();
  };
  const onKey = (e) => {
    const n = +e.key;
    if (n >= 1 && n <= BIOMES.length) pick(BIOMES[n - 1].id);
    else if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'KeyE') close(onGo);
    else if (e.code === 'Escape' && onBack) close(onBack);
    e.stopPropagation(); e.preventDefault();
  };
  el.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.bcard');
    if (c) { e.preventDefault(); pick(c.dataset.id); return; }
    const pc = e.target.closest('.pchip');
    if (pc) { e.preventDefault(); setPassenger(+pc.dataset.p); render(); return; }
    if (e.target.closest('.go')) { e.preventDefault(); close(onGo); return; }
    if (e.target.closest('.back')) { e.preventDefault(); close(onBack); }
  });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', fit);
  render();
}
