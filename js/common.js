'use strict';

// Utilidades compartidas por index.js y juego.js.
// Todo el contenido de games.json se pinta con textContent / setAttribute
// (nunca innerHTML), así que un JSON mal escrito no puede inyectar HTML.
const Playables = (() => {
  const DATA_URL = 'games.json';

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of [].concat(children)) {
      if (child != null) node.append(child);
    }
    return node;
  }

  // Acepta rutas relativas y enlaces http(s); descarta javascript:, data:, etc.
  function safeUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const v = value.trim();
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return /^https?:/i.test(v) ? v : null;
    if (v.startsWith('//')) return null;
    return v;
  }

  // Captura con imagen; si falta o no carga, muestra un hueco con texto.
  function shot(src, { label = 'Sin captura', alt = '', ratio = '4 / 3' } = {}) {
    const box = el('div', { class: 'shot' });
    box.style.aspectRatio = ratio;
    const url = safeUrl(src);
    const fallback = () => box.replaceChildren(document.createTextNode(label));
    if (!url) {
      fallback();
      return box;
    }
    const img = el('img', { src: url, alt, loading: 'lazy' });
    img.addEventListener('error', fallback);
    box.append(img);
    return box;
  }

  function playIcon() {
    const t = document.createElement('template');
    t.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M7 4l13 8-13 8z"/></svg>';
    return t.content.firstChild;
  }

  async function loadData() {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error('No se pudo leer ' + DATA_URL + ' (HTTP ' + res.status + ')');
    const data = await res.json();
    if (!data || !Array.isArray(data.games)) throw new Error('games.json no tiene una lista "games"');
    return data;
  }

  // Rellena los textos de marca (nombre, frase, créditos) y el enlace a GitHub.
  function applyStudio(studio = {}) {
    document.querySelectorAll('[data-studio]').forEach((node) => {
      const value = studio[node.dataset.studio];
      if (typeof value === 'string' && value.trim()) node.textContent = value;
    });
    const gh = document.getElementById('github-link');
    const url = safeUrl(studio.github);
    if (gh && url) gh.href = url;
  }

  // Más recientes primero.
  function sortGames(games) {
    return [...games].sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || '')));
  }

  function showError(container, message) {
    container.replaceChildren(el('p', { class: 'empty', text: message }));
  }

  const text = (v) => (v == null ? '' : String(v));
  const list = (v) => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);

  return { el, safeUrl, shot, playIcon, loadData, applyStudio, sortGames, showError, text, list };
})();
