'use strict';

(async () => {
  const { el, safeUrl, shot, playIcon, loadData, applyStudio, sortGames, showError, text, list } = Playables;
  const container = document.getElementById('games');

  function card(game) {
    const title = text(game.title);
    const images = list(game.screenshots).length ? list(game.screenshots) : list([game.cover]);

    const shots = el('div', { class: 'shots' }, [
      shot(images[0], { alt: 'Captura de ' + title, label: 'Sin captura' }),
      shot(images[1], { alt: 'Captura de ' + title, label: 'Sin captura' }),
    ]);

    const chips = [game.engine, ...list(game.platforms)]
      .map(text)
      .filter(Boolean)
      .map((t) => el('span', { class: 'chip', text: t }));

    const actions = el('div', { class: 'actions' });
    const playUrl = safeUrl(game.playUrl);
    if (playUrl) {
      const play = el('a', { class: 'btn btn-primary', href: playUrl, target: '_blank', rel: 'noopener' });
      play.append(playIcon(), document.createTextNode('Jugar'));
      actions.append(play);
    }
    actions.append(
      el('a', { class: 'btn btn-ghost', href: 'juego.html?id=' + encodeURIComponent(text(game.id)), text: 'Más info' })
    );

    const info = el('div', { class: 'info' }, [
      el('div', { class: 'chips' }, chips),
      el('h2', { text: title }),
      el('p', { text: text(game.summary) }),
      actions,
    ]);

    return el('article', { class: 'game' }, [shots, info]);
  }

  try {
    const data = await loadData();
    applyStudio(data.studio);
    const games = sortGames(data.games);
    if (!games.length) {
      container.replaceChildren(el('p', { class: 'empty', text: 'Todavía no hay juegos publicados.' }));
      return;
    }
    container.replaceChildren(...games.map(card));
  } catch (err) {
    console.error(err);
    showError(container, 'No se pudo cargar el catálogo. Inténtalo de nuevo en un momento.');
  }
})();
