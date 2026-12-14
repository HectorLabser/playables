'use strict';

(async () => {
  const { el, safeUrl, shot, playIcon, loadData, applyStudio, showError, text, list } = Playables;
  const container = document.getElementById('detail');

  function paragraphs(value) {
    return text(value)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => el('p', { text: p }));
  }

  function gallery(game) {
    const title = text(game.title);
    const images = list(game.screenshots).length ? list(game.screenshots) : list([game.cover]);
    const alt = 'Captura de ' + title;

    const stage = el('div', { class: 'stage' });
    const setStage = (i) =>
      stage.replaceChildren(shot(images[i], { ratio: '16 / 9', alt, label: 'Sin captura' }));
    setStage(0);

    const nodes = [stage];
    if (images.length > 1) {
      const thumbs = el('div', { class: 'thumbs' });
      images.forEach((src, i) => {
        const btn = el('button', {
          class: 'thumb',
          type: 'button',
          'aria-label': 'Ver captura ' + (i + 1) + ' de ' + images.length,
          'aria-pressed': i === 0 ? 'true' : 'false',
        }, [shot(src, { ratio: '16 / 9', alt: '', label: String(i + 1) })]);
        btn.addEventListener('click', () => {
          thumbs.querySelectorAll('.thumb').forEach((b) => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');
          setStage(i);
        });
        thumbs.append(btn);
      });
      nodes.push(thumbs);
    }
    return nodes;
  }

  function about(game) {
    const section = el('section', { class: 'about' }, [el('h2', { text: 'Sobre el juego' }), ...paragraphs(game.description)]);
    const controls = (Array.isArray(game.controls) ? game.controls : []).filter((c) => c && (c.key || c.action));
    if (controls.length) {
      section.append(
        el('h2', { class: 'sub', text: 'Controles' }),
        el('ul', { class: 'controls' }, controls.map((c) =>
          el('li', {}, [el('kbd', { text: text(c.key) }), el('span', { text: text(c.action) })])
        ))
      );
    }
    return section;
  }

  // Comentarios y reacciones con Giscus (Discussions del repo apergas/playables).
  // Todas las fichas comparten URL (juego.html?id=...), así que cada juego se
  // enlaza a su propia discusión por el id ("specific" + data-term).
  function opinions(game) {
    const section = el('section', { class: 'about opinions', id: 'opiniones' }, [
      el('h2', { text: 'Opiniones' }),
      el('p', { text: '¿Lo has jugado? Deja una reacción o un comentario. Hace falta una cuenta de GitHub.' }),
    ]);
    const script = el('script', {
      src: 'https://giscus.app/client.js',
      'data-repo': 'apergas/playables',
      'data-repo-id': 'R_kgDOWRzJJg',
      'data-category': 'Announcements',
      'data-category-id': 'DIC_kwDOWRzJJs4DNbTG',
      'data-mapping': 'specific',
      'data-term': text(game.id),
      'data-strict': '1',
      'data-reactions-enabled': '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': 'transparent_dark',
      'data-lang': 'es',
      'data-loading': 'lazy',
      crossorigin: 'anonymous',
      async: true,
    });
    section.append(el('div', { class: 'giscus' }), script);
    return section;
  }

  // Cada juego publica un version.json junto a su build (Godot y Flutter lo
  // generan). Si se puede leer, manda sobre el "version" de games.json, que
  // queda como respaldo; si falla, no se toca nada.
  async function liveVersion(playUrl, aside) {
    try {
      const res = await fetch(new URL('version.json', new URL(playUrl, location.href)), { cache: 'no-cache' });
      if (!res.ok) return;
      const data = await res.json();
      const version = typeof data.version === 'string' ? data.version.trim() : '';
      if (!/^[\w.+-]{1,32}$/.test(version)) return;

      let dd = aside.querySelector('[data-fact="version"]');
      if (!dd) {
        let dl = aside.querySelector('.facts');
        if (!dl) {
          dl = el('dl', { class: 'facts' });
          aside.querySelector('.note')?.after(dl);
        }
        dd = el('dd', { 'data-fact': 'version' });
        dl.append(el('dt', { text: 'Versión' }), dd);
      }
      dd.textContent = version;
    } catch {
      // Sin version.json o sin red: se queda la versión de games.json.
    }
  }

  function panel(game) {
    const facts = [
      ['Motor', text(game.engine)],
      ['Plataforma', list(game.platforms).join(' · ')],
      ['Jugadores', text(game.players)],
      ['Versión', text(game.version)],
      ['Autores', list(game.authors).join(', ')],
    ].filter(([, value]) => value);

    const aside = el('aside', { class: 'panel' }, [
      el('h1', { text: text(game.title) }),
      el('p', { class: 'summary', text: text(game.summary) }),
    ]);

    const playUrl = safeUrl(game.playUrl);
    if (playUrl) {
      const play = el('a', { class: 'btn btn-primary btn-block', href: playUrl, target: '_blank', rel: 'noopener' });
      play.append(playIcon(), document.createTextNode('Jugar en el navegador'));
      aside.append(play, el('p', { class: 'note', text: 'Se abre en otra pestaña · sin instalar nada' }));
    }

    if (facts.length) {
      aside.append(el('dl', { class: 'facts' }, facts.flatMap(([k, v]) => [
        el('dt', { text: k }),
        el('dd', { text: v, 'data-fact': k === 'Versión' ? 'version' : null }),
      ])));
    }
    if (playUrl) liveVersion(playUrl, aside);

    aside.append(el('a', { class: 'repo', href: '#opiniones', text: 'Ver opiniones ↓' }));

    const repo = safeUrl(game.repoUrl);
    if (repo) aside.append(el('a', { class: 'repo', href: repo, target: '_blank', rel: 'noopener', text: 'Ver código en GitHub →' }));
    return aside;
  }

  try {
    const data = await loadData();
    applyStudio(data.studio);

    const id = new URLSearchParams(location.search).get('id');
    const game = data.games.find((g) => g && g.id === id);

    if (!game) {
      document.title = 'Juego no encontrado · ' + text((data.studio || {}).name || 'Playables');
      container.replaceChildren(
        el('div', { class: 'empty' }, [
          el('p', { text: 'No encontramos ese juego.' }),
          el('a', { class: 'btn btn-ghost', href: './', text: 'Ver todos los juegos' }),
        ])
      );
      return;
    }

    document.title = text(game.title) + ' · ' + text((data.studio || {}).name || 'Playables');
    const main = el('div', { class: 'detail-main' }, [...gallery(game), about(game), opinions(game)]);
    container.replaceChildren(main, panel(game));
  } catch (err) {
    console.error(err);
    showError(container, 'No se pudo cargar el juego. Inténtalo de nuevo en un momento.');
  }
})();
