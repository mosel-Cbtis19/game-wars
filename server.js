const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const FALLBACK_PUBLIC_DIR = path.join(__dirname, 'public');
const LINKS_FILE = path.join(__dirname, 'Links de juegos.txt');
const RATINGS_FILE = path.join(__dirname, 'ratings.json');

const FIREBASE_DB_URL = (process.env.FIREBASE_DB_URL || '')
  .trim()
  .replace(/\/ratings\.json\/?$/i, '')
  .replace(/\/+$/, '');
const FIREBASE_DB_SECRET = (process.env.FIREBASE_DB_SECRET || '').trim();

const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/styles.css': { file: 'styles.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'application/javascript; charset=utf-8' }
};

const THEMES = ['amber', 'emerald', 'violet', 'sunset', 'cyan', 'rose'];

// Mapa de votos guardados por ID (derivado del link)
let ratingsById = {};
let cachedGames = [];
let lastTxtMtimeMs = -1;
let writeQueue = Promise.resolve();

function urlToId(rawUrl) {
  try {
    const u = new URL(rawUrl.trim());
    const clean = `${u.hostname}${u.pathname}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return clean || 'juego';
  } catch {
    return rawUrl
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

function pickIcon(title, index) {
  const t = title.toLowerCase();
  if (t.includes('2048')) {
    const icons2048 = ['grid', 'puzzle', 'cube'];
    return icons2048[index % icons2048.length];
  }
  if (t.includes('isla') || t.includes('aventura')) return 'island';
  if (t.includes('neon') || t.includes('drop')) return 'zap';
  if (t.includes('space') || t.includes('pong') || t.includes('alien')) return 'rocket';
  return 'gamepad';
}

function buildDescription(title, author) {
  const t = title.toLowerCase();
  if (t === '2048') {
    return `Combina las fichas numéricas y alcanza el 2048 en esta versión programada por ${author}.`;
  }
  if (t === 'isla bolillo') {
    return `Explora la misteriosa Isla Bolillo y supera cada desafío en esta aventura creada por ${author}.`;
  }
  if (t === 'neon drop') {
    return `Pon a prueba tus reflejos entre luces de neón y acción arcade en el juego de ${author}.`;
  }
  if (t === 'space pong') {
    return `Defiende la galaxia y demuestra tu precisión espacial en este arcade desarrollado por ${author}.`;
  }
  return `Videojuego «${title}» desarrollado por ${author}. ¡Juega ahora y apóyalo con tus estrellas!`;
}

function parseLinksTxt(content) {
  const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const blocks = normalized.split(/\n\s*\n/);
  const entries = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) continue;

    const urlIndices = [];
    lines.forEach((line, idx) => {
      if (/^https?:\/\//i.test(line)) {
        urlIndices.push(idx);
      }
    });

    // Ignorar encabezados sin URLs (como "Links de juegos")
    if (urlIndices.length === 0) continue;

    if (urlIndices.length === 1) {
      const uIdx = urlIndices[0];
      const title = uIdx > 0 ? lines[uIdx - 1] : 'Videojuego';
      const url = lines[uIdx];
      const author = uIdx + 1 < lines.length ? lines[uIdx + 1] : 'Alumno 5A';
      entries.push({ title, url, author });
    } else {
      // Soporte por si pegan varios bloques seguidos sin línea en blanco
      let nextTitle = urlIndices[0] > 0 ? lines[urlIndices[0] - 1] : 'Videojuego';
      for (let k = 0; k < urlIndices.length; k++) {
        const uIdx = urlIndices[k];
        const url = lines[uIdx];
        const nextUIdx = k + 1 < urlIndices.length ? urlIndices[k + 1] : lines.length;
        const between = lines.slice(uIdx + 1, nextUIdx);

        let author = 'Alumno 5A';
        const currentTitle = nextTitle;

        if (k + 1 < urlIndices.length) {
          if (between.length >= 2) {
            author = between[0];
            nextTitle = between[between.length - 1];
          } else if (between.length === 1) {
            // Si dejaron 1 sola línea entre 2 links con el mismo juego arriba
            author = between[0];
          }
        } else if (between.length >= 1) {
          author = between[0];
        }

        entries.push({ title: currentTitle, url, author });
      }
    }
  }

  return entries.map((item, idx) => {
    const id = urlToId(item.url);
    return {
      id,
      title: item.title,
      author: item.author,
      category: item.title,
      description: buildDescription(item.title, item.author),
      url: item.url,
      theme: THEMES[idx % THEMES.length],
      icon: pickIcon(item.title, idx)
    };
  });
}

let ratingsLoaded = false;
let loadingPromise = null;

function buildFirebaseUrl(subPath) {
  const base = `${FIREBASE_DB_URL}/${subPath.replace(/^\/+/, '')}.json`;
  return FIREBASE_DB_SECRET
    ? `${base}?auth=${encodeURIComponent(FIREBASE_DB_SECRET)}`
    : base;
}

function loadRatingsFile() {
  try {
    if (!fs.existsSync(RATINGS_FILE)) return;
    const raw = fs.readFileSync(RATINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);

    if (parsed && typeof parsed.ratings === 'object' && parsed.ratings !== null) {
      ratingsById = parsed.ratings;
    } else if (parsed && Array.isArray(parsed.games)) {
      // Compatibilidad con estructura previa
      for (const g of parsed.games) {
        const key = g.url ? urlToId(g.url) : g.id;
        if (key) {
          ratingsById[key] = {
            totalStars: Number(g.totalStars) || 0,
            voteCount: Number(g.voteCount) || 0
          };
        }
      }
    }
  } catch (err) {
    console.error('Error al leer ratings.json:', err.message);
  }
}

function saveRatingsFile() {
  const payload = JSON.stringify({ ratings: ratingsById }, null, 2);
  writeQueue = writeQueue
    .then(() => fsp.writeFile(RATINGS_FILE, payload, 'utf8'))
    .catch((err) => console.error('Error al guardar ratings.json:', err.message));
  return writeQueue;
}

async function ensureRatingsLoaded() {
  if (!FIREBASE_DB_URL) {
    if (!ratingsLoaded) {
      loadRatingsFile();
      ratingsLoaded = true;
    }
    return true;
  }

  if (ratingsLoaded) return true;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const res = await fetch(buildFirebaseUrl('ratings'), {
        method: 'GET',
        headers: { Accept: 'application/json' }
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error(
          `Error al leer Firebase (${res.status}): verifica FIREBASE_DB_URL, reglas o FIREBASE_DB_SECRET. Detalle: ${errText}`
        );
        return false;
      }

      const parsed = await res.json();
      if (parsed === null || parsed === undefined) {
        ratingsById = {};
      } else if (
        typeof parsed === 'object' &&
        parsed.ratings &&
        typeof parsed.ratings === 'object' &&
        parsed.voteCount === undefined
      ) {
        ratingsById = parsed.ratings;
      } else if (typeof parsed === 'object') {
        ratingsById = parsed;
      }

      ratingsLoaded = true;
      console.log(
        `Votos sincronizados desde Firebase (${Object.keys(ratingsById).length} juegos con votos).`
      );
      return true;
    } catch (err) {
      console.error('Error de conexión con Firebase al cargar votos:', err.message);
      return false;
    } finally {
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

function saveRating(gameId, ratingData) {
  if (!FIREBASE_DB_URL) {
    return saveRatingsFile();
  }

  const payload = JSON.stringify({
    totalStars: ratingData.totalStars,
    voteCount: ratingData.voteCount
  });

  writeQueue = writeQueue
    .then(async () => {
      const res = await fetch(buildFirebaseUrl(`ratings/${encodeURIComponent(gameId)}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: payload
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${errText}`);
      }
    })
    .catch((err) => {
      console.error(`Error al guardar voto de ${gameId} en Firebase:`, err.message);
    });

  return writeQueue;
}

async function syncGamesFromTxt() {
  try {
    const stat = await fsp.stat(LINKS_FILE);
    if (stat.mtimeMs !== lastTxtMtimeMs) {
      const content = await fsp.readFile(LINKS_FILE, 'utf8');
      cachedGames = parseLinksTxt(content);
      lastTxtMtimeMs = stat.mtimeMs;
    }
  } catch (err) {
    console.error('Error al leer Links de juegos.txt:', err.message);
  }
}

function getFormattedGames() {
  return cachedGames.map((game) => {
    const stats = ratingsById[game.id] || { totalStars: 0, voteCount: 0 };
    const voteCount = Number(stats.voteCount) || 0;
    const totalStars = Number(stats.totalStars) || 0;
    const average = voteCount > 0 ? Number((totalStars / voteCount).toFixed(1)) : 0;
    return {
      ...game,
      voteCount,
      totalStars,
      average
    };
  });
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 16 * 1024) {
        reject(new Error('Payload demasiado grande'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, pathname) {
  await Promise.all([syncGamesFromTxt(), ensureRatingsLoaded()]);

  if (req.method === 'GET' && pathname === '/api/games') {
    return sendJson(res, 200, {
      games: getFormattedGames()
    });
  }

  if (req.method === 'POST' && pathname === '/api/rate') {
    if (FIREBASE_DB_URL && !ratingsLoaded) {
      return sendJson(res, 503, {
        error: 'No se pudo conectar con la base de datos de votos. Intenta de nuevo en unos segundos.'
      });
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }

    const { gameId, stars, previousStars } = body;
    const rating = Number(stars);

    if (!gameId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return sendJson(res, 400, {
        error: 'Se requiere un gameId válido y una calificación entera entre 1 y 5.'
      });
    }

    const exists = cachedGames.some((g) => g.id === gameId);
    if (!exists) {
      return sendJson(res, 404, { error: 'Juego no encontrado.' });
    }

    const current = ratingsById[gameId] || { totalStars: 0, voteCount: 0 };
    const prev = Number(previousStars);

    if (
      Number.isInteger(prev) &&
      prev >= 1 &&
      prev <= 5 &&
      current.voteCount > 0 &&
      current.totalStars >= prev
    ) {
      current.totalStars = current.totalStars - prev + rating;
    } else {
      current.voteCount = (Number(current.voteCount) || 0) + 1;
      current.totalStars = (Number(current.totalStars) || 0) + rating;
    }

    const minPossible = current.voteCount;
    const maxPossible = current.voteCount * 5;
    current.totalStars = Math.min(Math.max(current.totalStars, minPossible), maxPossible);
    ratingsById[gameId] = current;

    await saveRating(gameId, current);

    const updatedList = getFormattedGames();
    const updatedGame = updatedList.find((g) => g.id === gameId);

    return sendJson(res, 200, {
      game: updatedGame,
      games: updatedList
    });
  }

  return sendJson(res, 404, { error: 'Ruta API no encontrada.' });
}

async function resolveStaticFile(fileName) {
  const rootCandidate = path.join(ROOT_DIR, fileName);
  try {
    const stat = await fsp.stat(rootCandidate);
    if (stat.isFile()) return rootCandidate;
  } catch {
    // Intentar carpeta public/ como respaldo
  }

  const publicCandidate = path.join(FALLBACK_PUBLIC_DIR, fileName);
  const stat = await fsp.stat(publicCandidate);
  if (stat.isFile()) return publicCandidate;
  throw new Error('No encontrado');
}

async function serveStatic(req, res, pathname) {
  const entry = STATIC_FILES[pathname];
  if (!entry) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Archivo no encontrado');
  }

  try {
    const filePath = await resolveStaticFile(entry.file);
    const content = await fsp.readFile(filePath);
    res.writeHead(200, { 'Content-Type': entry.type });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Archivo no encontrado');
  }
}

ensureRatingsLoaded();
syncGamesFromTxt();

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const { pathname } = urlObj;

  if (pathname.startsWith('/api/')) {
    return handleApi(req, res, pathname);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Método no permitido');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`War Games corriendo en http://localhost:${PORT}`);
  if (FIREBASE_DB_URL) {
    console.log(`Almacenamiento de votos: Firebase Realtime Database (${FIREBASE_DB_URL})`);
  } else {
    console.log(
      'Almacenamiento de votos: archivo local (ratings.json). Define FIREBASE_DB_URL para persistencia en la nube.'
    );
  }
});
