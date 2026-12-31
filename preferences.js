// Apply saved settings before the first paint. HTML defaults to readable English.
function applyPreferences() {
  const root = document.documentElement;
  try {
    const language = localStorage.getItem('stories-language');
    const mode = localStorage.getItem('stories-theme');
    const scale = Number(localStorage.getItem('stories-scale'));
    if (['en','hi','te'].includes(language)) root.lang = language;
    if (['system','light','dark'].includes(mode)) root.dataset.mode = mode;
    if (scale >= 85 && scale <= 150) root.style.setProperty('--scale', scale / 100);
  } catch {}
}
applyPreferences();
