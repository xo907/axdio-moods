// Moods: colour themes each listener picks for themselves. moods.css holds the colours; this picks one.
Axdio.plugin('moods', mo => {
  const MOODS = [
    ['off', 'Axdio', ['#000', '#121212', '#282828']],
    ['ember', 'Ember', ['#140806', '#2b140e', '#55291c']],
    ['forest', 'Forest', ['#06110b', '#11251a', '#244a34']],
    ['ocean', 'Ocean', ['#04111a', '#0e2533', '#1f4a62']],
    ['plum', 'Plum', ['#0f0614', '#22112d', '#44235a']],
    ['slate', 'Slate', ['#0b0e13', '#1a1f28', '#333d4c']],
    ['mocha', 'Mocha', ['#120d0a', '#261c16', '#4a382c']],
  ];
  const known = id => MOODS.some(m => m[0] === id);
  const LOCAL = 'axdio-moods:mood';                 // so the right colours show before the server answers
  const fallback = () => (known(mo.config.moods_default) ? mo.config.moods_default : 'off');
  let mine = null;                                  // the listener's own pick, or null for the server's

  function apply() {
    const id = mine || fallback();
    if (id === 'off') delete document.documentElement.dataset.mood;
    else document.documentElement.dataset.mood = id;
    try { localStorage.setItem(LOCAL, id); } catch (e) { /* private mode */ }
    // Let the browser's and the Windows app's window colour follow the new background.
    try { if (mo.AX && typeof mo.AX.setThemeColor === 'function') mo.AX.setThemeColor(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()); } catch (e) { /* optional */ }
  }

  try { const cached = localStorage.getItem(LOCAL); if (known(cached)) document.documentElement.dataset.mood = cached; } catch (e) { /* ignore */ }
  if (document.documentElement.dataset.mood === 'off') delete document.documentElement.dataset.mood;
  const fetchMine = () => mo.store.get('mood').then(v => { mine = known(v) ? v : null; apply(); }).catch(apply);
  fetchMine();
  mo.on('signin', fetchMine);
  mo.on('signout', () => { mine = null; apply(); });

  mo.settings({
    title: 'Theme',
    render(el) {
      const current = mine || fallback();
      el.innerHTML = `<div class="moods-grid">${MOODS.map(([id, name, sw]) => `
        <button class="moods-pick ${id === current ? 'moods-on' : ''}" data-id="${id}" aria-pressed="${id === current}">
          <span class="moods-sw">${sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>${mo.esc(name)}
        </button>`).join('')}</div>`;
      el.querySelectorAll('.moods-pick').forEach(b => {
        b.onclick = () => {
          mine = b.dataset.id;
          apply();
          mo.store.set('mood', mine).catch(e => mo.toast(e.message));
          el.querySelectorAll('.moods-pick').forEach(x => { const on = x === b; x.classList.toggle('moods-on', on); x.setAttribute('aria-pressed', on); });
        };
      });
    },
  });
});
