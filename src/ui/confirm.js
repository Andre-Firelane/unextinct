// Kleine Rückfrage mit zwei Knöpfen (z. B. „Wirklich zurückkehren?“). Enter = ja, Esc = nein. Das Spiel steht still,
// solange sie offen ist (die Szene pausiert sie selbst).
import { edge } from '../view.js';

// danger: der Ja-Knopf bricht etwas ab (rot), sonst grün
// img: Bild über dem Text (z. B. art/card-nursery.svg, Erklärung vor dem Freischalten)
export function confirmBox({ title, text, yes, no, danger = false, img = null }, onYes, onNo) {
  const el = document.createElement('div');
  el.className = img ? 'done confirm tall' : 'done confirm';
  el.innerHTML = `<div class="shadow"></div><div class="box"></div>
    <div class="in"><h1>${title}</h1>${img ? `<img class="cimg" src="${img}" alt="">` : ''}<p>${text}</p><div class="btns"><button class="no">${no}<kbd>Esc</kbd></button><button class="yes${danger ? ' danger' : ''}">${yes}<kbd>Enter</kbd></button></div></div>`;
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 40 - edge()) / (img ? 500 : 460), (window.innerHeight - 40 - edge()) / (img ? 460 : 270));
    el.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  const close = (f) => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', fit); el.remove(); f(); };
  const onKey = (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') close(onYes);
    else if (e.code === 'Escape') close(onNo);
    e.stopPropagation(); e.preventDefault();
  };
  el.querySelector('.yes').addEventListener('pointerdown', (e) => { e.preventDefault(); close(onYes); });
  el.querySelector('.no').addEventListener('pointerdown', (e) => { e.preventDefault(); close(onNo); });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', fit);
  document.getElementById('ui').append(el);
  fit();
}
