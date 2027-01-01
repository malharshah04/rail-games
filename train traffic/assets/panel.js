// Small helpers shared by the three games: the keyboard, and plainer messages.
(function () {
  const box = document.getElementById('go-desc'), title = document.getElementById('go-title');
  const plain = t => /RED tha/.test(t) ? t.replace(/Signal RED tha!/, 'signal was red.') : t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t;
  new MutationObserver(() => { for (const e of [box, title]) { const n = plain(e.innerText); if (n !== e.innerText) e.innerText = n; } }).observe(document.getElementById('game-over'), { childList: true, subtree: true, characterData: true });

  // Signals and crossovers can be reached with Tab and pressed with Enter.
  const ready = el => { if (el.tabIndex === 0) return; el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', el.id.startsWith('sig-') ? 'Signal ' + el.id.slice(4) : 'Crossover ' + el.id.replace(/^cross/, '')); };
  document.querySelectorAll('.signal, .crossover').forEach(ready);
  addEventListener('keydown', e => {
    const el = document.activeElement;
    if ((e.key === 'Enter' || e.key === ' ') && el && el.matches('.signal, .crossover')) { e.preventDefault(); el.click(); }
    else if (e.key === 'p' || e.key === 'P') document.getElementById('pauseBtn').click();
    else if (e.key === 'Escape') document.querySelectorAll('.modal-overlay').forEach(m => { m.style.display = 'none'; });
  });
})();
