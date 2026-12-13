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
      aside.append(el('dl', { class: 'facts' }, facts.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })])));
    }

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
    const main = el('div', { class: 'detail-main' }, [...gallery(game), about(game)]);
    container.replaceChildren(main, panel(game));
  } catch (err) {
    console.error(err);
    showError(container, 'No se pudo cargar el juego. Inténtalo de nuevo en un momento.');
  }
})();
