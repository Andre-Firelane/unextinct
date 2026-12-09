// Fangmeldung beim Angeln (plan.md 5.7, wie im Zoo-Spiel): Name, Bild, Größe und ein Schild mit der Seltenheit; Rahmen und
// Schein in der Farbe der Seltenheit (grün häufig, blau selten, lila sehr selten). Darunter, was der Fang bringt (kurz):
// „Neue Art! +1 Wissen“, „Neuer Rekord!“, „Kommt mit!“. Verschwindet nach SHOW_MS von selbst.
import { t } from '../text.js';
import { FISH, TIER_HEX, fishSvg } from '../fishing.js';

const SHOW_MS = 3200;
let el = null, timer = 0;

// f: { id, cm, kept }, r: { first, record, wissen }
export function fishToast(f, r) {
  if (!el) {
    el = document.createElement('div');
    el.className = 'fishtoast';
    document.getElementById('ui').append(el);
  }
  const tier = FISH[f.id].tier, col = TIER_HEX[tier];
  const extra = [r.first ? t('fishFirst') : '', r.record ? t('fishRecord') : '', f.kept ? t('fishKeep') : ''].filter(Boolean).join(' · ');
  el.innerHTML = `<b>${t(`fish_${f.id}`)}!</b>${fishSvg(f.id, false, 96)}
    <span class="ft-row"><span class="ft-tier" style="background:${col}">${t(`fishTier_${tier}`)}</span><span class="ft-cm">${f.cm} cm</span></span>
    ${extra || r.wissen ? `<small>${extra}${r.wissen ? `${extra ? ' · ' : ''}+${r.wissen} ${t('wissenName')}` : ''}</small>` : ''}`;
  el.style.borderColor = col;
  el.style.boxShadow = `0 6px 18px rgba(44,58,68,.25), 0 0 ${tier === 'common' ? 0 : tier === 'rare' ? 22 : 32}px ${col}`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el && el.classList.remove('show'), SHOW_MS);
}
export function removeFishToast() { clearTimeout(timer); if (el) el.remove(); el = null; }
