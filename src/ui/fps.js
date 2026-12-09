// ?fps: kleine Anzeige oben in der Mitte (Bilder pro Sekunde und das langsamste Bild der letzten Sekunde in ms),
// zum Messen auf dem Tablet. Am Gerät ablesen, z. B. mit ?res=1.5 vergleichen (Auflösung der Figuren, src/main.js).
export function setupFps(game, res) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:60;pointer-events:none;'
    + 'font:700 13px monospace;color:#FFF7EA;background:rgba(44,58,68,.75);padding:2px 8px;border-radius:4px';
  document.body.append(el);
  let n = 0, worst = 0, t0 = performance.now();
  game.events.on('poststep', () => {
    n++; worst = Math.max(worst, game.loop.delta);
    const now = performance.now();
    if (now - t0 < 1000) return;
    el.textContent = `${Math.round(n * 1000 / (now - t0))} fps · max ${Math.round(worst)} ms · res ${res}`;
    n = 0; worst = 0; t0 = now;
  });
}
