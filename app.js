const STORAGE_KEY = 'arcade_alumnos_votos_v1';

const STAR_LABELS = {
  1: '1 ★ — Buen intento',
  2: '2 ★ — Entretenido',
  3: '3 ★ — Muy bueno',
  4: '4 ★ — ¡Genial!',
  5: '5 ★ — ¡Obra maestra!'
};

const ICONS = {
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
  puzzle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.315 8.685a.98.98 0 0 1 .837-.276c.47.07.802.48.968.925a2.501 2.501 0 1 0 3.214-3.214c-.446-.166-.855-.497-.925-.968a.979.979 0 0 1 .276-.837l1.61-1.61a2.404 2.404 0 0 1 1.705-.707c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/></svg>`,
  cube: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  island: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35z"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/></svg>`,
  zap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  rocket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  gamepad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>`
};

const STAR_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"/></svg>`;

let gamesData = [];
let activeCategory = 'all';
let searchQuery = '';
let sortBy = 'rating';
let toastTimeout = null;

function getUserVotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveUserVote(gameId, stars) {
  try {
    const votes = getUserVotes();
    votes[gameId] = stars;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(votes));
  } catch {
    // Ignorar si el navegador bloquea localStorage
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function getHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCategoryPills() {
  const container = document.getElementById('categoryFilters');
  if (!container) return;

  const counts = new Map();
  gamesData.forEach((g) => {
    const cat = g.category || g.title;
    counts.set(cat, (counts.get(cat) || 0) + 1);
  });

  // Si la categoría seleccionada ya no existe, volver a 'all'
  if (activeCategory !== 'all' && !counts.has(activeCategory)) {
    activeCategory = 'all';
  }

  let html = `<button class="pill ${activeCategory === 'all' ? 'active' : ''}" data-category="all" type="button">Todos (${gamesData.length})</button>`;

  for (const [cat, count] of counts.entries()) {
    const isActive = activeCategory === cat ? 'active' : '';
    const label = count > 1 ? `${escapeHtml(cat)} (${count})` : escapeHtml(cat);
    html += `<button class="pill ${isActive}" data-category="${escapeHtml(cat)}" type="button">${label}</button>`;
  }

  container.innerHTML = html;
}

function updateStats() {
  const totalGamesEl = document.getElementById('statTotalGames');
  const totalVotesEl = document.getElementById('statTotalVotes');
  const topGameEl = document.getElementById('statTopGame');

  totalGamesEl.textContent = String(gamesData.length);

  const totalVotes = gamesData.reduce((acc, g) => acc + (g.voteCount || 0), 0);
  totalVotesEl.textContent = String(totalVotes);

  const ratedGames = gamesData.filter((g) => g.voteCount > 0);
  if (ratedGames.length === 0) {
    topGameEl.textContent = '¡Vota por tu favorito!';
    return;
  }

  const leader = [...ratedGames].sort((a, b) => {
    if (b.average !== a.average) return b.average - a.average;
    return b.voteCount - a.voteCount;
  })[0];

  const shortAuthor = (leader.author || '').split(' ')[0] || '';
  const label = shortAuthor ? `${leader.title} (${shortAuthor})` : leader.title;
  topGameEl.textContent = `🏆 ${label} · ${leader.average.toFixed(1)} ★`;
}

function getFilteredAndSortedGames() {
  let list = [...gamesData];

  if (activeCategory !== 'all') {
    list = list.filter((g) => (g.category || g.title) === activeCategory);
  }

  if (searchQuery.trim() !== '') {
    const q = searchQuery.trim().toLowerCase();
    list = list.filter(
      (g) =>
        (g.title || '').toLowerCase().includes(q) ||
        (g.author || '').toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q) ||
        (g.url || '').toLowerCase().includes(q)
    );
  }

  if (sortBy === 'rating') {
    list.sort((a, b) => {
      if (b.average !== a.average) return b.average - a.average;
      return b.voteCount - a.voteCount;
    });
  } else if (sortBy === 'votes') {
    list.sort((a, b) => {
      if (b.voteCount !== a.voteCount) return b.voteCount - a.voteCount;
      return b.average - a.average;
    });
  }

  return list;
}

function getLeaderId() {
  const rated = gamesData.filter((g) => g.voteCount > 0);
  if (rated.length === 0) return null;
  rated.sort((a, b) => {
    if (b.average !== a.average) return b.average - a.average;
    return b.voteCount - a.voteCount;
  });
  return rated[0].id;
}

function renderGames() {
  const grid = document.getElementById('gamesGrid');
  const list = getFilteredAndSortedGames();
  const userVotes = getUserVotes();
  const leaderId = getLeaderId();

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>No encontramos ningún juego o alumno con esa búsqueda. ¡Intenta con otro filtro!</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((game) => {
      const myVote = userVotes[game.id] || 0;
      const hasVotes = game.voteCount > 0;
      const scoreText = hasVotes ? `${game.average.toFixed(1)} ★` : 'Nuevo ★';
      const votesText = hasVotes
        ? `${game.voteCount} ${game.voteCount === 1 ? 'voto' : 'votos'}`
        : 'Sin votos aún';
      const isLeader = leaderId === game.id;
      const iconSvg = ICONS[game.icon] || ICONS.gamepad;
      const watermark = game.title.toLowerCase().includes('2048') ? '2048' : 'PLAY';

      const starsButtons = [1, 2, 3, 4, 5]
        .map(
          (num) => `
          <button
            type="button"
            class="star-btn ${num <= myVote ? 'filled' : ''}"
            data-game-id="${escapeHtml(game.id)}"
            data-stars="${num}"
            aria-label="Calificar ${escapeHtml(game.title)} de ${escapeHtml(game.author)} con ${num} ${num === 1 ? 'estrella' : 'estrellas'}"
          >
            ${STAR_SVG}
          </button>
        `
        )
        .join('');

      return `
        <article class="game-card" data-card-id="${escapeHtml(game.id)}">
          <div class="card-banner theme-${escapeHtml(game.theme || 'violet')}">
            <div class="banner-icon-wrap" aria-hidden="true">
              ${iconSvg}
            </div>
            <div class="banner-badges">
              <span class="category-tag">${escapeHtml(game.category || game.title)}</span>
              ${isLeader ? `<span class="rank-badge">🏆 Favorito</span>` : ''}
            </div>
            <span class="banner-pattern" aria-hidden="true">${watermark}</span>
          </div>

          <div class="card-body">
            <div class="card-header-row">
              <div>
                <h2 class="game-title">${escapeHtml(game.title)}</h2>
                <span class="game-author">👤 ${escapeHtml(game.author)}</span>
              </div>
              <div class="rating-summary" aria-label="Promedio de estrellas">
                <span class="rating-score">${scoreText}</span>
                <span class="rating-votes">${votesText}</span>
              </div>
            </div>

            <p class="game-description">${escapeHtml(game.description)}</p>

            <span class="game-host" title="${escapeHtml(game.url)}">
              🌐 ${escapeHtml(getHostname(game.url))}
            </span>

            <div class="rating-box" data-rating-box="${escapeHtml(game.id)}">
              <div class="rating-box-top">
                <span class="rating-prompt">
                  ${myVote ? 'Tu calificación:' : 'Califica este juego:'}
                </span>
                <span class="rating-feedback-label" data-label-for="${escapeHtml(game.id)}">
                  ${myVote ? `${myVote} de 5 ★` : ''}
                </span>
              </div>
              <div class="stars-row" role="group" aria-label="Calificar de 1 a 5 estrellas">
                ${starsButtons}
              </div>
            </div>

            <a
              class="play-btn"
              href="${escapeHtml(game.url)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Jugar ahora</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
            </a>
          </div>
        </article>
      `;
    })
    .join('');

  attachStarListeners();
}

function attachStarListeners() {
  const boxes = document.querySelectorAll('.rating-box');
  const userVotes = getUserVotes();

  boxes.forEach((box) => {
    const gameId = box.getAttribute('data-rating-box');
    const labelEl = box.querySelector(`[data-label-for="${gameId}"]`);
    const buttons = box.querySelectorAll('.star-btn');

    buttons.forEach((btn) => {
      const starVal = Number(btn.getAttribute('data-stars'));

      btn.addEventListener('mouseenter', () => {
        buttons.forEach((b) => {
          const val = Number(b.getAttribute('data-stars'));
          b.classList.toggle('hovered', val <= starVal);
        });
        if (labelEl) labelEl.textContent = STAR_LABELS[starVal] || '';
      });

      btn.addEventListener('click', () => {
        btn.classList.add('pop');
        submitRating(gameId, starVal);
      });
    });

    box.addEventListener('mouseleave', () => {
      const savedVote = userVotes[gameId] || 0;
      buttons.forEach((b) => b.classList.remove('hovered'));
      if (labelEl) {
        labelEl.textContent = savedVote ? `${savedVote} de 5 ★` : '';
      }
    });
  });
}

async function submitRating(gameId, stars) {
  const userVotes = getUserVotes();
  const previousStars = userVotes[gameId] || null;

  try {
    const res = await fetch('/api/rate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId, stars, previousStars })
    });

    if (!res.ok) {
      throw new Error('No se pudo guardar la calificación');
    }

    const data = await res.json();
    saveUserVote(gameId, stars);

    if (Array.isArray(data.games)) {
      gamesData = data.games;
    }

    renderCategoryPills();
    updateStats();
    renderGames();

    const ratedGame = gamesData.find((g) => g.id === gameId);
    const name = ratedGame ? `${ratedGame.title} (${ratedGame.author})` : 'el juego';

    showToast(
      previousStars
        ? `Actualizaste tu voto en ${name} a ${stars} ★`
        : `¡Gracias! Calificaste ${name} con ${stars} ★`
    );
  } catch (err) {
    console.error(err);
    showToast('Hubo un problema de conexión al registrar tu estrella.');
  }
}

async function init() {
  const filterContainer = document.getElementById('categoryFilters');
  filterContainer.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    activeCategory = pill.getAttribute('data-category') || 'all';
    renderCategoryPills();
    renderGames();
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGames();
  });

  const sortSelect = document.getElementById('sortSelect');
  sortSelect.value = sortBy;
  sortSelect.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderGames();
  });

  try {
    const res = await fetch('/api/games');
    const data = await res.json();
    gamesData = Array.isArray(data.games) ? data.games : [];
    renderCategoryPills();
    updateStats();
    renderGames();
  } catch (err) {
    console.error('Error al cargar los juegos:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);
