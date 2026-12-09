// Durchlauf abbrechen, jederzeit (Andre, 7. Dezember 2026): Knopf „Abbrechen“ oben rechts unter dem Tank (auf der Lichtung)
// und auf der Kartenwahl, dazu Esc. Nach einer Rückfrage geht es sofort zurück in die Zuflucht. Schon gerettete Tiere sind
// gespeichert (finishClearing), die Tiere der laufenden Lichtung bleiben zurück, die Energie im Tank verfällt.
import { t } from '../text.js';
import { confirmBox } from './confirm.js';
import { hudRight } from './tank.js';

// Rückfrage; onYes bricht ab, onNo spielt weiter. inClearing: Text erwähnt die Tiere dieser Lichtung
export function askAbort(inClearing, onYes, onNo) {
  confirmBox({ title: t('abortTitle'), text: t(inClearing ? 'abortText' : 'abortTextRoute'), yes: t('abortYes'), no: t('abortNo'), danger: true }, onYes, onNo);
}

export class AbortButton {
  constructor(onUse) {
    const el = document.createElement('button');
    el.className = 'abort';
    el.innerHTML = `${t('abortBtn')}<kbd>Esc</kbd>`;
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); onUse(); });
    hudRight().append(el);   // unter dem Tank
    this.el = el;
  }
  destroy() { this.el.remove(); }
}
