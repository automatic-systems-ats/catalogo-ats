(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'ats-theme';
  let mode = 'auto';
  function read() {
    try { mode = localStorage.getItem(key) || 'auto'; } catch {}
    if (!['light','dark','auto'].includes(mode)) mode = 'auto';
  }
  function apply() {
    const theme = mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101113' : '#ffffff';
    const picker = document.querySelector('#appearance');
    if (picker) picker.value = mode;
  }
  read();
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', e => { if (!e.key || e.key === key) {read(); apply()} });
  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('#appearance');
    picker.value = mode;
    picker.onchange = () => {
      mode = picker.value;
      try { localStorage.setItem(key,mode); } catch {}
      apply();
    };
  });
})();
