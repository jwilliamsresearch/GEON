// Shared by every page: light and dark, and copy buttons.
const root = document.documentElement;
const themeListeners = [];
const theme = () => root.classList.contains('light') ? 'light' : 'dark';
const onTheme = (fn) => themeListeners.push(fn);
function toggleTheme() {
  const next = theme() === 'light' ? 'dark' : 'light';
  root.classList.toggle('light', next === 'light');
  localStorage.setItem('geon-theme', next);
  themeListeners.forEach((fn) => fn(next));
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);
  const label = b.lastChild; const was = label.textContent;
  label.textContent = ' Copied'; setTimeout(() => { label.textContent = was; }, 1500);
});
