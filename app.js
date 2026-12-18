const DEMO_CATALOGUE = {
  movie: [
    { id: 693134, media_type: "movie", title: "Dune : Deuxième partie", release_date: "2024-02-27", overview: "Au cœur du désert, une légende prend forme.", genre: "Épopée · Science-fiction", colors: ["#30213b", "#a34f58"] },
    { id: 872585, media_type: "movie", title: "Oppenheimer", release_date: "2023-07-19", overview: "L’histoire d’un esprit qui a changé le monde.", genre: "Drame · Histoire", colors: ["#403025", "#d27a3c"] },
    { id: 787699, media_type: "movie", title: "Wonka", release_date: "2023-12-06", overview: "Un peu de magie suffit à tout changer.", genre: "Fantastique · Aventure", colors: ["#253448", "#8d4772"] },
    { id: 346698, media_type: "movie", title: "Barbie", release_date: "2023-07-19", overview: "La vie en rose n’a jamais été aussi inattendue.", genre: "Comédie · Aventure", colors: ["#512a4b", "#f57791"] },
    { id: 569094, media_type: "movie", title: "Spider-Man : Across the Spider-Verse", release_date: "2023-05-31", overview: "Un saut de plus dans le multivers.", genre: "Animation · Action", colors: ["#182851", "#b43162"] },
    { id: 438631, media_type: "movie", title: "Dune", release_date: "2021-09-15", overview: "Une aventure au-delà des étoiles.", genre: "Science-fiction · Aventure", colors: ["#3b3028", "#b47a3e"] },
    { id: 980489, media_type: "movie", title: "Gran Turismo", release_date: "2023-08-09", overview: "Du jeu vidéo à la ligne de départ.", genre: "Action · Drame", colors: ["#222d38", "#be4544"] },
    { id: 550, media_type: "movie", title: "Fight Club", release_date: "1999-10-15", overview: "La première règle ? Il y en a toujours une.", genre: "Drame · Thriller", colors: ["#342523", "#805944"] }
  ],
  tv: [
    { id: 94997, media_type: "tv", name: "House of the Dragon", first_air_date: "2022-08-21", overview: "Le feu et le sang façonnent une dynastie.", genre: "Fantastique · Drame", colors: ["#432327", "#ae5845"] },
    { id: 1396, media_type: "tv", name: "Breaking Bad", first_air_date: "2008-01-20", overview: "Un professeur de chimie bascule dans l’inconnu.", genre: "Drame · Crime", colors: ["#263532", "#8d9f63"] },
    { id: 66732, media_type: "tv", name: "Stranger Things", first_air_date: "2016-07-15", overview: "Une petite ville, de grands mystères.", genre: "Mystère · Fantastique", colors: ["#25243f", "#9d344e"] },
    { id: 94605, media_type: "tv", name: "Arcane", first_air_date: "2021-11-06", overview: "Deux sœurs. Deux mondes. Une seule histoire.", genre: "Animation · Aventure", colors: ["#213642", "#9c6a9d"] },
    { id: 1399, media_type: "tv", name: "Game of Thrones", first_air_date: "2011-04-17", overview: "Le pouvoir se joue sur un échiquier de glace.", genre: "Drame · Fantastique", colors: ["#30343b", "#a27c49"] },
    { id: 66788, media_type: "tv", name: "The queen's gambit", first_air_date: "2020-10-23", overview: "Le génie avance toujours d’un coup.", genre: "Drame", colors: ["#393027", "#ae7645"] },
    { id: 82856, media_type: "tv", name: "The Mandalorian", first_air_date: "2019-11-12", overview: "Au-delà des étoiles, un nouveau récit.", genre: "Science-fiction · Action", colors: ["#2e302a", "#9c7345"] },
    { id: 71912, media_type: "tv", name: "The Witcher", first_air_date: "2019-12-20", overview: "Destin, magie et monstres à l’horizon.", genre: "Fantastique · Aventure", colors: ["#29302e", "#8c754b"] }
  ]
};

const state = {
  view: "home",
  query: "",
  requestId: 0,
  activeMedia: null,
  featured: null,
  featuredItem: null,
  heroList: [],
  heroIndex: 0
};

const HERO_DELAY = 7000;
let heroTimer = null;

// Genres TMDB en français (films et séries) pour la ligne « Action • Aventure ».
const GENRES = {
  28: "Action", 12: "Aventure", 16: "Animation", 35: "Comédie", 80: "Crime", 99: "Documentaire",
  18: "Drame", 10751: "Famille", 14: "Fantastique", 36: "Histoire", 27: "Horreur", 10402: "Musique",
  9648: "Mystère", 10749: "Romance", 878: "Science-fiction", 10770: "Téléfilm", 53: "Thriller",
  10752: "Guerre", 37: "Western", 10759: "Action & Aventure", 10762: "Enfants", 10763: "Actualités",
  10764: "Télé-réalité", 10765: "Science-fiction", 10766: "Feuilleton", 10767: "Talk-show", 10768: "Guerre & Politique"
};

function getGenres(item) {
  if (PM.lang !== "fr") return [];
  if (item.genre) return item.genre.split("·").map((part) => part.trim()).filter(Boolean).slice(0, 3);
  return [...new Set((item.genre_ids || []).map((id) => GENRES[id]).filter(Boolean))].slice(0, 3);
}

const HOME_STATE_KEY = "prince:home";
const SPLASH_SEEN_KEY = "prince:splash-seen";
let homeStateReady = false;

function readSession(key) {
  try { return JSON.parse(sessionStorage.getItem(key) || "null"); } catch { return null; }
}

function writeSession(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage indisponible */ }
}

// Mémorise l'onglet, la recherche et la position de défilement de l'accueil.
function saveHomeState() {
  if (!homeStateReady) return;
  writeSession(HOME_STATE_KEY, { view: state.view, query: state.query, scroll: Math.round(window.scrollY) });
}

// État du lecteur (source, saison, épisode) mémorisé par titre.
function getPlayerStateKey() {
  const params = new URLSearchParams(window.location.search);
  return `prince:player:${params.get("type")}:${params.get("id")}`;
}

function readPlayerState() {
  return readSession(getPlayerStateKey()) || {};
}

function savePlayerState(patch) {
  writeSession(getPlayerStateKey(), { ...readPlayerState(), ...patch });
}

const catalogue = document.getElementById("catalogue");
const statusMessage = document.getElementById("status-message");
const billboard = document.getElementById("billboard");
const topbar = document.querySelector(".topbar");
const searchInput = document.getElementById("search-input");
const clearSearchButton = document.querySelector(".clear-search");
const playerFrame = document.getElementById("content-frame");
const playerMessage = document.getElementById("player-message");
const nodeSelector = document.getElementById("node-selector");
const episodeControls = document.getElementById("episode-controls");
const seasonSelect = document.getElementById("season-select");
const episodeSelect = document.getElementById("episode-select");
const loadEpisodeButton = document.getElementById("load-episode");
const langSelector = document.getElementById("lang-selector");

// Bloque pop-ups, redirections et nouvelles fenêtres publicitaires venant des lecteurs.
// (pas de allow-popups ni allow-top-navigation)
const PLAYER_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-presentation";
const PLAYER_ALLOW = "autoplay; fullscreen; picture-in-picture; encrypted-media";
const playerMeta = { id: "", type: "", title: "", poster: "" };
const playerRuntime = {
  servers: [],
  currentIndex: 0,
  invalidServerCount: 0,
  selectionRequestId: 0,
  availableSeasons: [],
  availableEpisodes: [],
  currentResource: null,
  runtimes: {},
  movieRuntime: 0,
  startedAt: 0,
  loadToken: 0,
  skipped: new Set(),
  seasonEpisodes: {},
  recos: [],
  hasEvents: false,
  nextCancelled: false,
  mode: "vf"
};

function getConfig() {
  return typeof CONFIG !== "undefined" && CONFIG && typeof CONFIG === "object" ? CONFIG : {};
}

function hasApiKey() {
  const apiKey = getConfig().TMDB_KEY;
  return typeof apiKey === "string" && Boolean(apiKey && apiKey !== "METS_TA_CLE_API_ICI");
}

function getMediaTitle(media) {
  return media.title || media.name || "Titre sans nom";
}

function getMediaType(media) {
  return media.media_type || (media.first_air_date || media.name ? "tv" : "movie");
}

function getYear(media) {
  const date = media.release_date || media.first_air_date;
  return date ? date.slice(0, 4) : "—";
}

function setLoading() {
  const cards = Array.from({ length: 10 }, () => '<div class="skeleton" aria-hidden="true"></div>').join("");
  catalogue.innerHTML = state.query
    ? `<div class="poster-grid">${cards}</div>`
    : `<section class="row" aria-hidden="true"><div class="row-title-skeleton"></div><div class="row-track">${cards}</div></section>`;
}

function setStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = !message;
}

function getDemoItems(view, query) {
  const items = view === "home"
    ? [...DEMO_CATALOGUE.movie.slice(0, 4), ...DEMO_CATALOGUE.tv.slice(0, 4)]
    : DEMO_CATALOGUE[view === "anime" || view === "doc" ? "tv" : view];
  if (!query) return items;
  const normalizedQuery = query.toLocaleLowerCase("fr");
  return items.filter((item) => `${getMediaTitle(item)} ${item.overview} ${item.genre}`.toLocaleLowerCase("fr").includes(normalizedQuery));
}

function getDemoRows(view, query) {
  if (query) return [{ title: "", items: getDemoItems(view, query) }];
  if (view === "movie") return [{ title: "Films de démonstration", items: DEMO_CATALOGUE.movie }];
  if (view === "tv" || view === "anime" || view === "doc") return [{ title: "Séries de démonstration", items: DEMO_CATALOGUE.tv }];
  return [
    { title: "Top 10 du moment", icon: "top", items: getDemoItems("home", ""), ranked: true },
    { title: "Films", items: DEMO_CATALOGUE.movie },
    { title: "Séries", items: DEMO_CATALOGUE.tv }
  ];
}

// Les rangées affichées pour chaque onglet. La recherche reste une simple grille.
// icon = pictogramme du titre ; all = onglet ouvert par « Voir tout ».
function getRowPlan(view, query) {
  const lang = PM.tmdbLang();
  const common = `include_adult=false&language=${lang}`;
  if (query) return [{ title: "", path: `/search/multi?query=${encodeURIComponent(query)}&${common}` }];
  const movieGenre = (title, genre) => ({ title, icon: "movie", all: "movie", path: `/discover/movie?sort_by=popularity.desc&with_genres=${genre}&${common}` });
  const popularMovies = { title: "Films populaires", icon: "movie", all: "movie", path: `/discover/movie?sort_by=popularity.desc&${common}` };
  const popularShows = { title: "Séries à ne pas manquer", icon: "tv", all: "tv", path: `/discover/tv?sort_by=popularity.desc&${common}` };
  const topMovies = { title: "Films les mieux notés", icon: "star", all: "movie", path: `/movie/top_rated?language=${lang}` };
  const topShows = { title: "Séries les mieux notées", icon: "star", all: "tv", path: `/tv/top_rated?language=${lang}` };
  const nowPlaying = { title: "Actuellement au cinéma", icon: "movie", all: "movie", path: `/movie/now_playing?language=${lang}&region=FR` };
  const onAir = { title: "Diffusées en ce moment", icon: "tv", all: "tv", path: `/tv/on_the_air?language=${lang}` };
  const anime = { title: "Anime", icon: "anime", all: "anime", path: `/discover/tv?sort_by=popularity.desc&with_genres=16&with_original_language=ja&${common}` };
  const animeMovies = { title: "Films d’anime", icon: "anime", all: "anime", path: `/discover/movie?sort_by=popularity.desc&with_genres=16&with_original_language=ja&${common}` };
  const animeTop = { title: "Anime les mieux notés", icon: "star", all: "anime", path: `/discover/tv?sort_by=vote_average.desc&vote_count.gte=300&with_genres=16&with_original_language=ja&${common}` };
  const docMovies = { title: "Documentaires", icon: "doc", all: "doc", path: `/discover/movie?sort_by=popularity.desc&with_genres=99&${common}` };
  const docShows = { title: "Séries documentaires", icon: "doc", all: "doc", path: `/discover/tv?sort_by=popularity.desc&with_genres=99&${common}` };
  const action = movieGenre("Films d’action", 28);
  const comedy = movieGenre("Comédies", 35);
  const scifi = movieGenre("Science-fiction", 878);
  const horror = movieGenre("Horreur", 27);
  const thriller = movieGenre("Thrillers", 53);
  const family = movieGenre("En famille", 10751);
  const adventure = movieGenre("Aventure", 12);
  const romance = movieGenre("Romance", 10749);
  const dramaMovies = movieGenre("Drames", 18);
  const fantasy = movieGenre("Fantastique", 14);
  const crimeMovies = movieGenre("Films policiers", 80);
  const mystery = movieGenre("Mystère", 9648);
  const warMovies = movieGenre("Films de guerre", 10752);
  const historyMovies = movieGenre("Histoire", 36);
  const westerns = movieGenre("Westerns", 37);
  const musicMovies = movieGenre("Musique", 10402);
  const animation = movieGenre("Films d’animation", 16);
  const frenchCinema = { title: "Cinéma français", icon: "movie", all: "movie", path: `/discover/movie?sort_by=popularity.desc&with_original_language=fr&${common}` };
  const tvGenre = (title, genre) => ({ title, icon: "tv", all: "tv", path: `/discover/tv?sort_by=popularity.desc&with_genres=${genre}&${common}` });
  const crime = tvGenre("Séries policières", 80);
  const drama = tvGenre("Séries dramatiques", 18);
  const tvComedy = tvGenre("Séries comiques", 35);
  const tvScifi = tvGenre("Séries SF et fantastique", 10765);
  const tvAction = tvGenre("Action et aventure", 10759);
  const tvMystery = tvGenre("Séries à suspense", 9648);
  const tvKids = tvGenre("Séries jeunesse", 10762);
  const frenchShows = { title: "Séries françaises", icon: "tv", all: "tv", path: `/discover/tv?sort_by=popularity.desc&with_original_language=fr&${common}` };
  const kdrama = { title: "Dramas coréens", icon: "tv", all: "tv", path: `/discover/tv?sort_by=popularity.desc&with_original_language=ko&${common}` };
  const upcoming = { title: "Bientôt disponibles", icon: "clock", all: "movie", path: `/movie/upcoming?language=${lang}&region=FR` };
  const animeAction = { title: "Anime d’action", icon: "anime", all: "anime", path: `/discover/tv?sort_by=popularity.desc&with_genres=16,10759&with_original_language=ja&${common}` };
  const animeFantasy = { title: "Anime fantastique", icon: "anime", all: "anime", path: `/discover/tv?sort_by=popularity.desc&with_genres=16,10765&with_original_language=ja&${common}` };
  const animeComedy = { title: "Anime comédie", icon: "anime", all: "anime", path: `/discover/tv?sort_by=popularity.desc&with_genres=16,35&with_original_language=ja&${common}` };
  const docHistory = { title: "Documentaires histoire", icon: "doc", all: "doc", path: `/discover/movie?sort_by=popularity.desc&with_genres=99,36&${common}` };
  const docMusic = { title: "Documentaires musique", icon: "doc", all: "doc", path: `/discover/movie?sort_by=popularity.desc&with_genres=99,10402&${common}` };
  const docTop = { title: "Documentaires les mieux notés", icon: "star", all: "doc", path: `/discover/movie?sort_by=vote_average.desc&vote_count.gte=200&with_genres=99&${common}` };
  if (view === "movie") return [popularMovies, nowPlaying, topMovies, action, adventure, comedy, scifi, fantasy, horror, thriller, crimeMovies, mystery, dramaMovies, romance, animation, family, warMovies, historyMovies, westerns, musicMovies, frenchCinema, upcoming];
  if (view === "tv") return [popularShows, onAir, topShows, drama, crime, tvComedy, tvScifi, tvAction, tvMystery, tvKids, frenchShows, kdrama];
  if (view === "anime") return [anime, animeMovies, animeTop, animeAction, animeFantasy, animeComedy];
  if (view === "doc") return [docMovies, docShows, docTop, docHistory, docMusic];
  return [
    { title: "Top 10 du moment", icon: "top", path: `/trending/all/week?language=${lang}`, ranked: true },
    popularMovies, popularShows, anime, nowPlaying, action, comedy, scifi, horror, thriller, topMovies, adventure, fantasy, dramaMovies, crimeMovies, drama, crime, tvAction, kdrama, family, animation, frenchCinema, frenchShows, docMovies, topShows, upcoming
  ];
}

// Nombre de pages TMDB chargées par rangée (20 titres par page) : plus de titres à parcourir.
function pagesFor(view, query) {
  if (query) return 3;
  return view === "home" ? 2 : 3;
}

const tmdbCache = new Map();

async function fetchRowPages(path, pages) {
  const sep = path.includes("?") ? "&" : "?";
  const responses = await Promise.allSettled(Array.from({ length: pages }, (_, i) => fetchTmdb(`${path}${sep}page=${i + 1}`)));
  const ok = responses.filter((r) => r.status === "fulfilled").map((r) => r.value);
  if (!ok.length) throw responses[0].reason;
  const seen = new Set();
  const results = [];
  ok.forEach((page) => (page.results || []).forEach((item) => {
    const key = `${item.media_type || ""}-${item.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(item);
  }));
  return { results };
}

async function fetchCatalogue(view, query, requestId) {
  const plan = getRowPlan(view, query);
  const pages = pagesFor(view, query);
  const results = await Promise.allSettled(plan.map((row) => fetchRowPages(row.path, row.ranked ? 1 : pages)));
  if (requestId !== state.requestId) return null;
  const rows = [];
  let firstError = null;
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      firstError = firstError || result.reason;
      return;
    }
    let items = (result.value.results || []).filter((item) => item.media_type !== "person");
    if (!query) items = items.filter((item) => item.poster_path);
    if (items.length || query) rows.push({ title: plan[index].title, items, ranked: Boolean(plan[index].ranked), icon: plan[index].icon, all: plan[index].all, path: query ? "" : plan[index].path, pages });
  });
  if (!rows.length && firstError) throw firstError;
  return rows.length ? rows : [{ title: "", items: [] }];
}

async function fetchTmdb(endpoint) {
  if (!hasApiKey()) {
    throw new Error("Ajoutez votre clé TMDB dans config.js pour charger les saisons et épisodes disponibles.");
  }
  if (tmdbCache.has(endpoint)) return tmdbCache.get(endpoint);
  const separator = endpoint.includes("?") ? "&" : "?";
  const request = fetch(`https://api.themoviedb.org/3${endpoint}${separator}api_key=${encodeURIComponent(getConfig().TMDB_KEY)}`, {
    headers: { Accept: "application/json" }
  }).then((response) => {
    if (!response.ok) throw new Error(`TMDB a répondu avec le statut ${response.status}.`);
    return response.json();
  });
  tmdbCache.set(endpoint, request);
  request.catch(() => tmdbCache.delete(endpoint));
  return request;
}

function formatRating(item) {
  const rating = Number(item.vote_average);
  return rating > 0 ? rating.toFixed(1).replace(".", ",") : "";
}

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.700 7.700 3.600 4.500 6.800 4.500c2 0 3.500 1.100 5.200 3.100 1.700-2 3.200-3.100 5.200-3.100 3.200 0 5.100 3.200 4 6.600-1.700 4.800-9.200 9.400-9.200 9.400Z"/></svg>';
const favToItem = (f) => ({ id: f.id, media_type: f.type, title: f.title, poster_path: f.poster || "" });

function cardHtml(item, opts = {}) {
  const title = getMediaTitle(item);
  const type = getMediaType(item);
  const colorStart = item.colors ? item.colors[0] : "#2b2b2b";
  const colorEnd = item.colors ? item.colors[1] : "#161616";
  const rec = opts.resume || null;
  const mediaObj = { id: item.id, title, type, poster: item.poster_path || "" };
  if (rec && rec.type === "tv" && rec.season) { mediaObj.season = rec.season; mediaObj.episode = rec.episode; }
  const media = JSON.stringify(mediaObj).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const base = "https://image.tmdb.org/t/p";
  const art = item.poster_path
    ? `<img src="${base}/w342${item.poster_path}" srcset="${base}/w185${item.poster_path} 185w, ${base}/w342${item.poster_path} 342w, ${base}/w500${item.poster_path} 500w" sizes="(max-width: 820px) 31vw, 15vw" alt="" loading="lazy" decoding="async">`
    : `<span class="poster-fallback" style="--from:${colorStart};--to:${colorEnd}"><span>${escapeHtml(title)}</span></span>`;
  return `<article class="media-card">
      <button class="poster" type="button" data-media="${media}" aria-label="Regarder ${escapeHtml(title)}">
        ${art}
        <span class="poster-hd" aria-hidden="true">HD</span>
        ${type === "tv" && !rec ? '<span class="poster-type">Série</span>' : ""}
        <span class="poster-caption" aria-hidden="true"><b>${escapeHtml(title)}</b><i><svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>Regarder</i></span>
        ${rec && rec.type === "tv" && rec.season ? `<span class="resume-tag">S${rec.season} · E${rec.episode}</span>` : ""}
        <span class="poster-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"></path></svg></span>
        ${rec ? '<span class="resume-bar" aria-hidden="true"><i></i></span>' : ""}
      </button>
      <button class="fav-btn${PM.favs.has(mediaObj) ? " is-on" : ""}" type="button" data-fav="${media}" aria-pressed="${PM.favs.has(mediaObj)}" aria-label="${PM.favs.has(mediaObj) ? "Retirer de ma liste" : "Ajouter à ma liste"}">${HEART}</button>
      ${rec ? `<button class="resume-x" type="button" data-resume-remove="${media}" aria-label="Retirer de l’historique">×</button>` : ""}
      <div class="card-meta"><span class="card-title">${escapeHtml(title)}</span><span class="card-year">${escapeHtml(getYear(item))}</span></div>
    </article>`;
}

// Résultats de recherche : une grille.
function renderGrid(items) {
  const count = document.getElementById("catalogue-count");
  if (!items.length) {
    catalogue.innerHTML = `<p class="empty-state">${state.query ? "Aucun résultat pour cette recherche. Essayez un autre titre." : "Aucun titre à afficher pour le moment."}</p>`;
    if (count) count.textContent = "";
    return;
  }
  if (count) count.textContent = `${items.length} titre${items.length > 1 ? "s" : ""}`;
  catalogue.innerHTML = `<div class="poster-grid">${items.map((i) => cardHtml(i)).join("")}</div>`;
}

const ARROW_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
const ARROW_NEXT_ALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const ROW_ICONS = {
  movie: '<path d="M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z"/><path d="m4 8 2-4h3L7 8M10 8l2-4h3l-2 4M16 8l2-4h2v4"/>',
  tv: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 3 4 4 4-4"/>',
  anime: '<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7a5 5 0 1 0 5 5"/><circle cx="12" cy="12" r="1.200"/>',
  top: '<path d="M12 3c1 3.500 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500.2 1.500 1 2 1.800 2C10.500 7.500 11 5 12 3Z"/>',
  doc: '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500Z"/><path d="M4 20.500A2.500 2.500 0 0 0 6.500 23H20"/>',
  star: '<path d="m12 3 2.600 5.600 6.100.7-4.500 4.200 1.200 6L12 16.500 6.600 19.500l1.200-6L3.300 9.300l6.100-.7Z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.500 5 3.500-5 3.500Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  heart: '<path d="M12 20.500s-7.500-4.600-9.200-9.400C1.700 7.700 3.600 4.500 6.800 4.500c2 0 3.500 1.100 5.200 3.100 1.700-2 3.200-3.100 5.200-3.100 3.200 0 5.100 3.200 4 6.600-1.700 4.800-9.200 9.400-9.200 9.400Z"/>'
};
const ARROW_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

// Accueil et onglets : des rangées d'affiches qui défilent sur le côté.
function renderRows(rows) {
  const visible = rows.filter((row) => row.items.length);
  if (!visible.length) {
    renderGrid([]);
    return;
  }
  const rowHtml = (row) => {
    const items = row.ranked ? row.items.slice(0, 10) : row.items;
    const cards = row.ranked
      ? items.map((item, index) => `<div class="rank-card"><span class="rank-num" aria-hidden="true">${index + 1}</span>${cardHtml(item)}</div>`).join("")
      : items.map((item) => cardHtml(item, row.resume ? { resume: item._rec } : {})).join("");
    const more = row.path && !row.ranked && !row.resume ? ` data-path="${escapeHtml(row.path)}" data-page="${row.pages || 1}"` : "";
    return `<section class="row${row.ranked ? " row-ranked" : ""}${row.resume ? " row-resume" : ""}" aria-label="${escapeHtml(row.title)}"${more}>
    <div class="row-head">
      <h2 class="row-title"><span class="row-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${ROW_ICONS[row.icon] || ROW_ICONS.play}</svg></span>${escapeHtml(row.title)}</h2>
      ${row.all && !row.ranked && row.all !== state.view ? `<button class="row-all" type="button" data-viewall="${row.all}">Voir tout ${ARROW_NEXT_ALL}</button>` : ""}
    </div>
    <div class="row-viewport">
      <button class="row-arrow row-arrow-prev" type="button" data-dir="prev" aria-label="Précédent">${ARROW_PREV}</button>
      <div class="row-track">${cards}</div>
      <button class="row-arrow row-arrow-next" type="button" data-dir="next" aria-label="Suivant">${ARROW_NEXT}</button>
    </div>
  </section>`;
  };
  catalogue.innerHTML = visible.map(rowHtml).join("");
  window.requestAnimationFrame(() => catalogue.querySelectorAll(".row-track").forEach(updateRowEdges));
}

function setActiveView(view) {
  document.querySelectorAll(".nav-link.is-active, .tab.is-active, .drawer-link.is-active").forEach((node) => node.classList.remove("is-active"));
  document.querySelectorAll(`.nav-link[data-view="${view}"], .tab[data-view="${view}"], .drawer-link[data-view="${view}"]`).forEach((node) => node.classList.add("is-active"));
}

function updateRowEdges(track) {
  const viewport = track.parentElement;
  viewport.classList.toggle("at-start", track.scrollLeft < 8);
  viewport.classList.toggle("at-end", track.scrollLeft + track.clientWidth >= track.scrollWidth - 8);
}

// Choisit jusqu'à 8 titres avec une grande image pour faire défiler la bannière.
function pickHeroList(items) {
  const withArt = items.filter((item) => item.backdrop_path && item.overview).slice(0, 8);
  if (withArt.length) return withArt;
  const loose = items.filter((item) => item.backdrop_path).slice(0, 8);
  return loose.length ? loose : items.slice(0, 1);
}

function stopHeroTimer() {
  window.clearInterval(heroTimer);
  heroTimer = null;
}

function startHeroTimer() {
  stopHeroTimer();
  if (state.heroList.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  heroTimer = window.setInterval(() => {
    if (document.hidden) return;
    showHero((state.heroIndex + 1) % state.heroList.length);
  }, HERO_DELAY);
}

function renderHeroDots() {
  const dots = document.getElementById("billboard-dots");
  if (!dots) return;
  dots.hidden = state.heroList.length < 2;
  dots.innerHTML = state.heroList.map((item, index) =>
    `<button type="button" class="hero-dot${index === state.heroIndex ? " is-active" : ""}" data-index="${index}" aria-label="Afficher ${escapeHtml(getMediaTitle(item))}"></button>`
  ).join("");
}

function setBillboard(items) {
  if (!billboard) return;
  stopHeroTimer();
  if (!items || !items.length) {
    billboard.hidden = true;
    state.featured = null;
    state.featuredItem = null;
    state.heroList = [];
    return;
  }
  state.heroList = items;
  billboard.hidden = false;
  showHero(0, true);
  startHeroTimer();
}

function showHero(index, first = false) {
  const item = state.heroList[index];
  if (!item) return;
  state.heroIndex = index;
  const title = getMediaTitle(item);
  const type = getMediaType(item);
  const rating = formatRating(item);
  const year = getYear(item);
  const genres = getGenres(item);
  state.featured = { id: item.id, title, type, poster: item.poster_path || "" };
  state.featuredItem = item;

  billboard.style.setProperty("--from", item.colors ? item.colors[0] : "#2b2b2b");
  billboard.style.setProperty("--to", item.colors ? item.colors[1] : "#141414");
  document.getElementById("billboard-kind").textContent = type === "tv" ? "Série" : "Film";
  document.getElementById("billboard-title").textContent = title;
  document.getElementById("billboard-overview").textContent = item.overview
    || (type === "tv" ? "Une série à découvrir sur PRINCE MOVIE." : "Un film à découvrir sur PRINCE MOVIE.");
  document.getElementById("billboard-meta").innerHTML = [
    year !== "—" ? `<span class="meta-year">${escapeHtml(year)}</span>` : "",
    rating ? `<span class="meta-badge">★ ${rating}</span>` : "",
    `<span class="meta-badge">${type === "tv" ? "Série" : "Film"}</span>`
  ].join("");
  const genreLine = document.getElementById("billboard-genres");
  genreLine.textContent = genres.join(" • ");
  genreLine.hidden = !genres.length;
  document.getElementById("billboard-play").hidden = false;
  renderHeroDots();

  // Fondu enchaîné : la nouvelle image arrive par-dessus, puis l'ancienne est retirée.
  const mediaBox = document.getElementById("billboard-media");
  if (!item.backdrop_path) {
    mediaBox.replaceChildren();
    return;
  }
  const image = new Image();
  image.alt = "";
  image.decoding = "async";
  image.addEventListener("load", () => {
    if (state.heroIndex !== index) return;
    image.classList.add("is-current");
    const previous = [...mediaBox.querySelectorAll("img")].filter((node) => node !== image);
    window.setTimeout(() => previous.forEach((node) => node.remove()), first ? 0 : 900);
  });
  image.src = `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`;
  mediaBox.append(image);
}

// Fenêtre « Plus d'infos »
function openInfo() {
  const item = state.featuredItem;
  const dialog = document.getElementById("info-dialog");
  if (!item || !dialog || typeof dialog.showModal !== "function") return;
  const type = getMediaType(item);
  const rating = formatRating(item);
  const year = getYear(item);
  const genres = getGenres(item);
  document.getElementById("info-title").textContent = getMediaTitle(item);
  document.getElementById("info-meta").innerHTML = [
    year !== "—" ? `<span class="meta-year">${escapeHtml(year)}</span>` : "",
    rating ? `<span class="meta-badge">★ ${rating}</span>` : "",
    `<span class="meta-badge">${type === "tv" ? "Série" : "Film"}</span>`
  ].join("");
  document.getElementById("info-genres").textContent = genres.join(" • ");
  document.getElementById("info-overview").textContent = item.overview || "Pas de résumé disponible pour ce titre.";
  const art = document.getElementById("info-media");
  art.replaceChildren();
  art.style.setProperty("--from", item.colors ? item.colors[0] : "#2b2b2b");
  art.style.setProperty("--to", item.colors ? item.colors[1] : "#141414");
  if (item.backdrop_path) {
    const image = new Image();
    image.alt = "";
    image.src = `https://image.tmdb.org/t/p/w780${item.backdrop_path}`;
    art.append(image);
  }
  stopHeroTimer();
  dialog.showModal();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function updateHeading() {
  const heading = document.querySelector(".catalogue-heading");
  const title = document.getElementById("section-title");
  const count = document.getElementById("catalogue-count");
  if (count) count.textContent = "";
  heading.hidden = !state.query;
  if (state.query) title.textContent = `Résultats pour « ${state.query} »`;
}

// Le bandeau du haut devient plein dès qu'on défile, ou quand il n'y a pas de bandeau (recherche).
function updateTopbar() {
  if (!topbar || document.body.dataset.page === "player") return;
  const plain = !billboard || billboard.hidden;
  topbar.classList.toggle("is-solid", plain || window.scrollY > 30);
}

// Rangées personnelles de l'accueil : reprise de lecture et ma liste.
function personalRows() {
  const rows = [];
  const rec = PM.recent.list();
  if (rec.length) rows.push({ title: "Reprendre la lecture", icon: "clock", resume: true, items: rec.map((r) => ({ ...favToItem(r), _rec: r })) });
  const fav = PM.favs.list();
  if (fav.length) rows.push({ title: "Ma liste", icon: "heart", items: fav.map(favToItem) });
  return rows;
}

function showList() {
  const items = PM.favs.list().map(favToItem);
  const heading = document.querySelector(".catalogue-heading");
  heading.hidden = false;
  document.getElementById("section-title").textContent = PM.tr("Ma liste");
  document.getElementById("catalogue-count").textContent = items.length ? `${items.length} titre${items.length > 1 ? "s" : ""}` : "";
  if (items.length) catalogue.innerHTML = `<div class="poster-grid">${items.map((i) => cardHtml(i)).join("")}</div>`;
  else catalogue.innerHTML = `<p class="empty-state">${PM.tr("Vous n’avez encore aucun favori.")} Touchez le cœur d’une affiche pour l’ajouter ici.</p>`;
  setBillboard(null);
  document.querySelector("main").classList.add("is-plain");
  updateTopbar();
}

function showContent(rows) {
  const searching = Boolean(state.query);
  if (billboard) billboard.dataset.view = state.view;
  const heroItems = (rows[0] && rows[0].items) || [];
  if (searching) renderGrid(heroItems);
  else renderRows(state.view === "home" ? [...personalRows(), ...rows] : rows);
  setBillboard(searching ? null : pickHeroList(heroItems));
  document.querySelector("main").classList.toggle("is-plain", searching || !state.featured);
  updateTopbar();
}

async function loadView() {
  const currentRequest = ++state.requestId;
  updateHeading();
  setStatus("");
  if (state.view === "list" && !state.query) { showList(); return; }
  setLoading();
  if (!hasApiKey()) {
    showContent(getDemoRows(state.view, state.query));
    setStatus("Catalogue de démonstration : ajoutez votre clé TMDB dans config.js pour afficher les titres en direct.");
    return;
  }
  try {
    const rows = await fetchCatalogue(state.view, state.query, currentRequest);
    if (rows) showContent(rows);
  } catch (error) {
    if (currentRequest !== state.requestId) return;
    showContent(getDemoRows(state.view, state.query));
    setStatus(`Impossible de charger le catalogue en direct (${error.message}). Affichage de la sélection de démonstration.`);
  }
}

function getConfiguredServers() {
  playerRuntime.invalidServerCount = 0;
  const configuredServers = getConfig().STREAM_SERVERS;
  // Une source peut être une simple URL (modèle /embed/movie/ID) ou un objet
  // { name, url, movie, tv, lang } avec ses propres modèles de chemin.
  return (Array.isArray(configuredServers) ? configuredServers : []).reduce((servers, value) => {
    const entry = typeof value === "string" ? { url: value } : value;
    const rawUrl = entry && typeof entry.url === "string" ? entry.url.trim() : "";
    if (!/^https?:\/\//i.test(rawUrl)) {
      playerRuntime.invalidServerCount += 1;
      return servers;
    }
    try {
      const url = new URL(rawUrl);
      servers.push({
        url: url.href.replace(/\/+$/, ""),
        name: typeof entry.name === "string" ? entry.name : "",
        movie: typeof entry.movie === "string" ? entry.movie : "",
        tv: typeof entry.tv === "string" ? entry.tv : "",
        lang: entry.lang !== false,
        audio: entry.audio === "fr" ? "fr" : "vo",
        sandbox: entry.sandbox !== false,
        check: typeof entry.check === "string" ? entry.check : ""
      });
    } catch {
      playerRuntime.invalidServerCount += 1;
    }
    return servers;
  }, []);
}

// ---------- Langue de lecture (remplace l'ancien choix « Source ») ----------
// « Français (VF) » utilise les lecteurs français (Vidzy en premier) quand le titre y existe ;
// sinon le site bascule seul sur la version originale sous-titrée en français.
const LANG_OPTIONS = [
  { value: "vf1", label: "Français 1", hint: "Voix française · lecteur 1" },
  { value: "vf2", label: "Français 2", hint: "Voix française · lecteur 2" },
  { value: "fr", label: "VOSTFR", hint: "Version originale, sous-titres français" },
  { value: "en", label: "English", hint: "Original version, English subtitles" },
  { value: "es", label: "Español", hint: "Versión original, subtítulos" },
  { value: "pt", label: "Português", hint: "Versão original, legendas" },
  { value: "", label: "Version originale", hint: "Sans sous-titres" }
];
const CHECK_SVG = '<svg class="lp-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
const availabilityCache = new Map();

// « Français 1 » et « Français 2 » = les deux lecteurs français, choisis séparément (l'ancien « vf » devient Français 1).
const isVf = (mode) => mode === "vf" || mode === "vf1" || mode === "vf2";
const normMode = (mode) => (mode === "vf" ? "vf1" : mode);
const vfSlot = (mode) => (mode === "vf2" ? 1 : 0);

// Mode de lecture associé à un serveur choisi à la main (voix française ou version originale sous-titrée).
function s_audioMode(server) { return server.audio === "fr" ? "vf1" : (localStorage.getItem("prince:lang") && !isVf(localStorage.getItem("prince:lang")) ? localStorage.getItem("prince:lang") : "fr"); }

function langLabel(value) {
  value = normMode(value);
  const found = LANG_OPTIONS.find((option) => option.value === value);
  return found ? found.label : "Version originale";
}

function defaultLangMode() {
  const pref = normMode(PM.settings.get().subLang);
  if (pref) return pref === "off" ? "" : pref;
  const saved = normMode(localStorage.getItem("prince:lang"));
  if (saved !== null && LANG_OPTIONS.some((option) => option.value === saved)) return saved;
  return ({ fr: "vf1", ht: "vf1", en: "en", es: "es", pt: "pt" })[PM.lang] || "en";
}

function renderLangPanel() {
  const current = langSelector ? langSelector.value : "vf1";
  const list = document.getElementById("lang-list");
  if (list) {
    list.innerHTML = LANG_OPTIONS.map((option) => {
      const missing = isVf(option.value) && playerRuntime.vfMissing === option.value;
      return `<li><button class="lp-item${option.value === current ? " is-on" : ""}" type="button" role="menuitemradio" aria-checked="${option.value === current}" data-value="${option.value}"${missing ? " disabled" : ""}>
        <span>${escapeHtml(option.label)}<small>${escapeHtml(missing ? "Indisponible pour ce titre · essayez l’autre lecteur" : option.hint)}</small></span>${CHECK_SVG}</button></li>`;
    }).join("");
  }
  const label = document.getElementById("lang-current");
  if (label) label.textContent = playerRuntime.effectiveMode !== undefined && playerRuntime.effectiveMode !== current ? langLabel(playerRuntime.effectiveMode) : langLabel(current);
}

function setLangMode(value) {
  if (!langSelector) return;
  langSelector.value = value;
  playerRuntime.vfMissing = false;
  localStorage.setItem("prince:lang", value);
  PM.settings.set({ subLang: value || "off" });
  renderLangPanel();
  if (playerRuntime.currentResource) loadTarget();
}


// ---------- Barre des serveurs (sous le lecteur) ----------
const SERVER_HUES = [28, 200, 265, 150, 340, 48, 175, 12, 225, 95];
function serverHue(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return SERVER_HUES[h % SERVER_HUES.length]; }
function serverLogo(name) {
  const hue = serverHue(name);
  const bird = "M3 19 10 16.500 9 12 13 15h4c3-4 10-7 20-8-4 4-6 7-7 10 2-1 4-1 6 0-4 2-7 3-9 5 1 0 2 1 2 3-3-1-5-1-7.500.500L20 31l-2-6c-2-3-4-5-8-5.500Z";
  return `<span class="sv-logo" style="--h:${hue}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${bird}"/><circle cx="11.500" cy="16.800" r=".9" class="eye"/></svg></span>`;
}
function serverLangLabel(server) { return server.audio === "fr" ? "Français (VF)" : "Anglais (VO)"; }
function renderServerBar() {
  const bar = document.getElementById("server-bar");
  if (!bar) return;
  const servers = playerRuntime.servers || [];
  if (!servers.length) { bar.hidden = true; return; }
  bar.hidden = false;
  const current = playerRuntime.currentIndex;
  bar.querySelector(".sv-list").innerHTML = servers.map((s, i) => {
    const name = s.name || new URL(s.url).hostname;
    const ads = s.sandbox ? '<em class="sv-ads is-clean">Pop-ups bloqués</em>' : '<em class="sv-ads">Avec pubs</em>';
    return `<button class="sv-item${i === current ? " is-on" : ""}" type="button" data-url="${escapeHtml(s.url)}" aria-pressed="${i === current}">
      ${serverLogo(name)}<span class="sv-txt"><strong>${escapeHtml(name)}</strong><small>${serverLangLabel(s)}</small>${ads}</span></button>`;
  }).join("");
}
function initServerBar() {
  const bar = document.getElementById("server-bar");
  if (!bar) return;
  bar.addEventListener("click", (event) => {
    const item = event.target.closest(".sv-item");
    if (!item) return;
    playerRuntime.forced = item.dataset.url;
    playerRuntime.skipped.clear();
    if (playerRuntime.currentResource) loadTarget();
  });
  renderServerBar();
}

function initLanguage() {
  playerRuntime.servers = getConfiguredServers();
  if (langSelector) {
    langSelector.innerHTML = LANG_OPTIONS.map((option) => `<option value="${option.value}">${escapeHtml(option.label)}</option>`).join("");
    langSelector.value = defaultLangMode();
    if (langSelector.value !== defaultLangMode()) langSelector.value = "en";
  }
  const toggle = document.getElementById("lang-toggle");
  const panel = document.getElementById("lang-panel");
  const closePanel = () => { if (!panel) return; panel.hidden = true; toggle?.setAttribute("aria-expanded", "false"); };
  toggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  });
  panel?.addEventListener("click", (event) => {
    const item = event.target.closest(".lp-item");
    if (item && !item.disabled) { closePanel(); setLangMode(item.dataset.value); }
  });
  document.getElementById("lang-other")?.addEventListener("click", () => { closePanel(); tryNextPlayer(); });
  document.addEventListener("click", (event) => { if (panel && !panel.hidden && !panel.contains(event.target)) closePanel(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closePanel(); });
  renderLangPanel();
  initServerBar();
}

// Les lecteurs d'une langue : « fr » = lecteurs français, « vo » = version originale (sous-titres au choix).
function serversForGroup(group) {
  const all = playerRuntime.servers.map((server, index) => ({ server, index }));
  const wanted = all.filter((entry) => (group === "fr" ? entry.server.audio === "fr" : entry.server.audio !== "fr"));
  return wanted.length || group === "fr" ? wanted : all;
}

// Demande à la source (ex. Vidzy) si le titre existe. true / false / null (réponse inconnue → on tente quand même).
async function isAvailable(server, resource) {
  if (!server.check) return null;
  const url = server.check.replace("{id}", encodeURIComponent(resource.id));
  if (availabilityCache.has(url)) return availabilityCache.get(url);
  let result = null;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1500);
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    window.clearTimeout(timer);
    if (response.status === 404) result = false;
    else if (response.ok) {
      const data = await response.json();
      if (data && data.available === false) result = false;
      else if (data && data.available === true) result = true;
    }
  } catch { /* API non accessible depuis le navigateur : on laisse le lecteur gérer */ }
  availabilityCache.set(url, result);
  return result;
}

async function chooseServer(resource, group, slot) {
  let candidates = serversForGroup(group).filter((entry) => !playerRuntime.skipped.has(entry.server.url));
  // Français 1 / Français 2 : un seul lecteur précis, sans mélange.
  if (group === "fr" && Number.isInteger(slot)) candidates = serversForGroup("fr").slice(slot, slot + 1);
  // On interroge toutes les sources en même temps (au lieu d'attendre l'une après l'autre),
  // puis on garde la première de la liste qui répond « disponible » ou « inconnu ».
  const answers = await Promise.all(candidates.map((entry) => isAvailable(entry.server, resource)));
  for (let i = 0; i < candidates.length; i += 1) {
    if (answers[i] !== false) return candidates[i];
  }
  return null;
}

// « Un problème de lecture ? » : on passe au lecteur suivant de la même langue.
function tryNextPlayer() {
  playerRuntime.forced = "";
  // En français : on passe de Français 1 à Français 2 (et inversement).
  if (isVf(playerRuntime.effectiveMode) && serversForGroup("fr").length > 1) {
    setLangMode(playerRuntime.effectiveMode === "vf2" ? "vf1" : "vf2");
    return;
  }
  const server = playerRuntime.servers[playerRuntime.currentIndex];
  if (server) playerRuntime.skipped.add(server.url);
  const group = isVf(playerRuntime.effectiveMode) ? "fr" : "vo";
  if (serversForGroup(group).every((entry) => playerRuntime.skipped.has(entry.server.url))) {
    playerRuntime.skipped.clear();
    updatePlayerStatus("Tous les lecteurs ont été essayés · retour au premier");
  }
  loadTarget();
}

function updatePlayerStatus(message, failed = false) {
  const status = document.getElementById("source-status");
  status.classList.toggle("is-error", failed);
  document.getElementById("source-status-text").textContent = message;
  document.getElementById("source-note").textContent = message;
}

function showPlayerMessage(title, detail, failed = false) {
  playerMessage.hidden = false;
  playerMessage.querySelector(".cinema-title").textContent = title;
  document.getElementById("player-detail").textContent = detail;
  playerMessage.classList.toggle("is-error", failed);
  document.querySelector(".loader-bars").hidden = failed;
}

function chargerFluxMedia(type, id, saison = 1, episode = 1) {
  if (type === "tv" && (
    !playerRuntime.availableSeasons.includes(Number(saison))
    || !playerRuntime.availableEpisodes.includes(Number(episode))
  )) {
    updatePlayerStatus("Saison ou épisode indisponible", true);
    showPlayerMessage("Épisode indisponible", "Choisissez une saison et un épisode dans les listes disponibles.", true);
    return;
  }
  playerRuntime.currentResource = { type, id, saison, episode };
  playerRuntime.skipped = new Set();
  watchdogTries = 0;
  playerRuntime.nextCancelled = false;
  playerRuntime.hasEvents = false;
  hideNextUp();
  if (type === "tv") savePlayerState({ season: Number(saison), episode: Number(episode) });
  recordRecent();
  fillWatchHeader();
  renderEpisodePanels();

  if (!playerRuntime.servers.length) {
    playerFrame.removeAttribute("src");
    playerFrame.hidden = true;
    updatePlayerStatus("Aucune source configurée", true);
    showPlayerMessage(
      playerRuntime.invalidServerCount ? "URL de source invalide" : "Aucune source disponible",
      playerRuntime.invalidServerCount
        ? "Vérifiez les adresses de CONFIG.STREAM_SERVERS dans config.js : chaque URL doit commencer par http:// ou https://."
        : "Ajoutez vos URL de lecture dans CONFIG.STREAM_SERVERS de config.js pour activer le lecteur.",
      true
    );
    return;
  }

  loadTarget();
}

// Enregistre le titre dans « Reprendre la lecture » (avec saison et épisode pour une série).
function recordRecent() {
  const r = playerRuntime.currentResource;
  if (!r || !playerMeta.id) return;
  const rec = { id: Number(playerMeta.id), type: playerMeta.type, title: playerMeta.title, poster: playerMeta.poster };
  if (r.type === "tv") { rec.season = Number(r.saison); rec.episode = Number(r.episode); }
  PM.recent.add(rec);
}
function noteMeta(info) {
  if (info && info.poster_path && !playerMeta.poster) { playerMeta.poster = info.poster_path; recordRecent(); syncFavButton(); }
}
function syncFavButton() {
  const b = document.getElementById("fav-toggle");
  if (!b || !playerMeta.id) return;
  const on = PM.favs.has(playerMeta);
  b.classList.toggle("is-on", on);
  b.setAttribute("aria-pressed", String(on));
  b.querySelector("span").textContent = PM.tr(on ? "Retirer de ma liste" : "Ajouter à ma liste");
}

// Si un lecteur ne répond pas au bout de quelques secondes, on bascule seul sur le suivant de la même langue.
const WATCHDOG_MS = 9000;
let watchdogTimer = 0;
let watchdogTries = 0;
function armLoadWatchdog(token) {
  window.clearTimeout(watchdogTimer);
  watchdogTimer = window.setTimeout(() => {
    if (token !== playerRuntime.loadToken || playerRuntime.frameLoaded) return;
    if (isVf(playerRuntime.effectiveMode)) return; // en français, c'est l'utilisateur qui choisit entre Français 1 et 2
    const group = isVf(playerRuntime.effectiveMode) ? "fr" : "vo";
    const left = serversForGroup(group).filter((entry) => !playerRuntime.skipped.has(entry.server.url)).length;
    if (watchdogTries >= 3 || left <= 1) return;
    watchdogTries += 1;
    updatePlayerStatus("Ce lecteur est lent · essai d’un autre lecteur…");
    tryNextPlayer();
  }, WATCHDOG_MS);
}

async function loadTarget() {
  // L'animation « P » joue d'abord ; la vidéo ne se charge qu'après, pour ne pas lancer le son du lecteur en dessous.
  if (window.PMIntro && !window.PMIntro.done) {
    window.PMIntro.then(loadTarget);
    return;
  }
  const resource = playerRuntime.currentResource;
  if (!resource) return;
  const token = ++playerRuntime.loadToken;
  playerRuntime.frameLoaded = false;
  showPlayerMessage("Chargement de la vidéo", "La lecture démarre automatiquement.");

  let mode = normMode(langSelector ? langSelector.value : "fr");
  let note = "";
  let pick = null;
  if (playerRuntime.forced) {
    const idx = playerRuntime.servers.findIndex((s) => s.url === playerRuntime.forced);
    if (idx >= 0) {
      const s = playerRuntime.servers[idx];
      if ((await isAvailable(s, resource)) !== false) pick = { server: s, index: idx };
      else note = " · ce serveur n’a pas ce titre";
    }
    if (pick) mode = s_audioMode(pick.server);
  }
  if (!pick) pick = await chooseServer(resource, isVf(mode) ? "fr" : "vo", isVf(mode) ? vfSlot(mode) : undefined);
  if (!pick && isVf(mode)) {
    // Ce lecteur français n'a pas le titre : on bascule seul sur la VO sous-titrée en français.
    playerRuntime.vfMissing = mode;
    mode = "fr";
    note = " · version française indisponible, VO sous-titrée";
    pick = await chooseServer(resource, "vo");
  }
  if (token !== playerRuntime.loadToken) return;
  if (!pick) {
    playerFrame.removeAttribute("src");
    playerFrame.hidden = true;
    updatePlayerStatus("Aucun lecteur disponible pour ce titre", true);
    showPlayerMessage("Lecture impossible", "Aucun lecteur ne propose ce titre pour le moment. Essayez une autre langue.", true);
    renderLangPanel();
    return;
  }
  const server = pick.server;
  playerRuntime.currentIndex = pick.index;
  playerRuntime.effectiveMode = mode;
  playerMessage.hidden = true;

  const base = new URL(server.url);
  const serverPath = base.pathname.replace(/\/+$/, "");
  const template = resource.type === "movie"
    ? (server.movie || "/embed/movie/{id}")
    : (server.tv || "/embed/tv/{id}/{season}/{episode}");
  const path = template
    .replace("{id}", encodeURIComponent(resource.id))
    .replace("{season}", encodeURIComponent(resource.saison))
    .replace("{episode}", encodeURIComponent(resource.episode));
  const target = new URL(`${base.origin}${serverPath}${path}`);
  target.hash = "";

  // Sous-titres demandés aux lecteurs en version originale (ignorés par les lecteurs déjà en français)
  const subLang = isVf(mode) ? "" : mode;
  if (subLang && server.lang) target.searchParams.set("ds_lang", subLang);
  // La lecture démarre toute seule (paramètres compris par la plupart des lecteurs)
  target.searchParams.set("autoplay", "1");
  target.searchParams.set("autoPlay", "true");

  // Le sandbox est toujours actif : il bloque les pop-ups et redirections publicitaires des lecteurs.
  // (Une source peut y déroger avec sandbox: false dans config.js si elle refuse de démarrer.)
  if (server.sandbox) playerFrame.setAttribute("sandbox", PLAYER_SANDBOX);
  else playerFrame.removeAttribute("sandbox");
  playerFrame.setAttribute("allow", PLAYER_ALLOW);
  playerFrame.setAttribute("allowfullscreen", "");
  playerFrame.removeAttribute("loading");
  playerFrame.src = target.href;
  playerFrame.hidden = false;
  playerRuntime.startedAt = Date.now();
  armLoadWatchdog(token);
  refreshNextButton();
  scheduleNextUp();
  renderLangPanel();
  showWatchInfo();
  updatePlayerStatus(`Lecture · ${server.name || new URL(server.url).hostname}${note}`);
  renderServerBar();
}

function openPlayer(media) {
  const url = new URL("player.html", window.location.href);
  url.searchParams.set("id", media.id);
  url.searchParams.set("type", media.type);
  url.searchParams.set("title", media.title);
  if (media.poster) url.searchParams.set("poster", media.poster);
  if (media.type === "tv" && media.season) { url.searchParams.set("season", media.season); url.searchParams.set("episode", media.episode); }
  saveHomeState();
  window.location.assign(url.href);
}

async function dismissSplashScreen(instant = false) {
  const splash = document.getElementById("splash-screen");
  if (splash && instant) {
    splash.setAttribute("aria-hidden", "true");
    splash.hidden = true;
  } else if (splash) {
    splash.setAttribute("aria-hidden", "true");
    splash.classList.add("is-hidden");
    await new Promise((resolve) => {
      let timeoutId;
      const finish = () => {
        window.clearTimeout(timeoutId);
        splash.removeEventListener("transitionend", handleTransitionEnd);
        resolve();
      };
      const handleTransitionEnd = (event) => {
        if (event.target === splash && event.propertyName === "opacity") finish();
      };
      splash.addEventListener("transitionend", handleTransitionEnd);
      timeoutId = window.setTimeout(finish, 600);
    });
    splash.hidden = true;
  }
  document.querySelectorAll("[data-app-content]").forEach((element) => {
    element.removeAttribute("inert");
    element.removeAttribute("aria-hidden");
  });
  document.body.classList.add("is-ready");
  try { sessionStorage.setItem(SPLASH_SEEN_KEY, "1"); } catch { /* ignoré */ }
}

async function initHomePage() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  let splashSeen = false;
  try { splashSeen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1"; } catch { /* ignoré */ }

  // Retrouve l'onglet, la recherche et la position où l'on était (retour du lecteur, rotation, rechargement).
  const saved = readSession(HOME_STATE_KEY);
  let restoreScroll = 0;
  if (saved) {
    if (["home", "movie", "tv", "anime", "doc", "list"].includes(saved.view)) state.view = saved.view;
    if (typeof saved.query === "string") state.query = saved.query;
    restoreScroll = Number(saved.scroll) || 0;
    setActiveView(state.view);
    searchInput.value = state.query;
    clearSearchButton.hidden = !state.query;
  }

  const urlParams = new URLSearchParams(location.search);
  const wantedView = urlParams.get("view");
  if (["home", "movie", "tv", "anime", "doc", "list"].includes(wantedView)) {
    state.view = wantedView; state.query = ""; restoreScroll = 0;
    setActiveView(wantedView);
    history.replaceState(null, "", "index.html");
  }
  const wantSearch = urlParams.get("search") === "1";

  const goView = (view) => {
    setActiveView(view);
    state.view = view;
    window.scrollTo({ top: 0 });
    state.query = "";
    searchInput.value = "";
    clearSearchButton.hidden = true;
    saveHomeState();
    loadView();
  };

  // Menu latéral (bouton ☰ et onglet « Plus »)
  const drawer = document.getElementById("drawer");
  const menuButton = document.getElementById("menu-btn");
  const openDrawer = () => {
    if (!drawer) return;
    drawer.hidden = false;
    window.requestAnimationFrame(() => drawer.classList.add("is-open"));
    menuButton?.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
  };
  const closeDrawer = () => {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    window.setTimeout(() => { if (!drawer.classList.contains("is-open")) drawer.hidden = true; }, 280);
  };
  menuButton?.addEventListener("click", openDrawer);
  document.querySelector('.tab[data-action="more"]')?.addEventListener("click", openDrawer);
  drawer?.querySelectorAll("[data-close]").forEach((node) => node.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeDrawer(); });
  drawer?.querySelector("[data-drawer-search]")?.addEventListener("click", () => {
    closeDrawer();
    window.scrollTo({ top: 0 });
    searchInput.focus();
  });

  document.querySelectorAll(".nav-link[data-view], .tab[data-view], .drawer-link[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      goView(button.dataset.view);
      closeDrawer();
    });
  });

  const searchForm = document.querySelector(".search-form");
  searchForm.addEventListener("submit", (event) => event.preventDefault());
  searchForm.addEventListener("click", (event) => {
    if (event.target !== searchInput) searchInput.focus();
  });
  let searchTimer;
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    clearSearchButton.hidden = !state.query;
    saveHomeState();
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(loadView, 280);
  });
  clearSearchButton.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    clearSearchButton.hidden = true;
    saveHomeState();
    loadView();
    searchInput.focus();
  });
  document.getElementById("billboard-info").addEventListener("click", openInfo);
  const infoDialog = document.getElementById("info-dialog");
  document.getElementById("info-close").addEventListener("click", () => infoDialog.close());
  document.getElementById("info-play").addEventListener("click", () => {
    if (state.featured) openPlayer(state.featured);
  });
  infoDialog.addEventListener("click", (event) => {
    if (event.target === infoDialog) infoDialog.close();
  });
  infoDialog.addEventListener("close", startHeroTimer);
  document.getElementById("billboard-dots").addEventListener("click", (event) => {
    const dot = event.target.closest(".hero-dot");
    if (!dot) return;
    showHero(Number(dot.dataset.index));
    startHeroTimer();
  });
  document.getElementById("billboard-play").addEventListener("click", () => {
    if (state.featured) openPlayer(state.featured);
  });
  // Défilement infini : en arrivant au bout d'une rangée, on charge la page TMDB suivante (jusqu'à 20 pages).
  catalogue.addEventListener("scroll", (event) => {
    const track = event.target;
    if (!track.classList || !track.classList.contains("row-track")) return;
    const section = track.closest(".row");
    if (!section || !section.dataset.path || section.dataset.busy || section.dataset.done) return;
    if (track.scrollWidth - track.scrollLeft - track.clientWidth > 900) return;
    const next = Number(section.dataset.page || 1) + 1;
    if (next > 20) { section.dataset.done = "1"; return; }
    section.dataset.busy = "1";
    const path = section.dataset.path;
    fetchTmdb(`${path}${path.includes("?") ? "&" : "?"}page=${next}`).then((data) => {
      const seen = new Set(Array.from(track.querySelectorAll("[data-media]")).map((n) => { try { return JSON.parse(n.dataset.media).id; } catch { return null; } }));
      const fresh = (data.results || []).filter((item) => item.poster_path && !seen.has(item.id) && item.media_type !== "person");
      if (!fresh.length || next >= (data.total_pages || 20)) section.dataset.done = "1";
      track.insertAdjacentHTML("beforeend", fresh.map((item) => cardHtml(item)).join(""));
      section.dataset.page = String(next);
    }).catch(() => { section.dataset.done = "1"; }).finally(() => { delete section.dataset.busy; });
  }, true);
  catalogue.addEventListener("click", (event) => {
    const viewAll = event.target.closest("[data-viewall]");
    if (viewAll) { goView(viewAll.dataset.viewall); return; }
    const arrow = event.target.closest(".row-arrow");
    if (arrow) {
      const track = arrow.parentElement.querySelector(".row-track");
      track.scrollBy({ left: (arrow.dataset.dir === "prev" ? -1 : 1) * track.clientWidth * 0.85, behavior: "smooth" });
      return;
    }
    const fav = event.target.closest("[data-fav]");
    if (fav) {
      const m = JSON.parse(fav.dataset.fav);
      const on = PM.favs.toggle(m);
      fav.classList.toggle("is-on", on);
      fav.setAttribute("aria-pressed", String(on));
      if (state.view === "list" && !state.query) showList();
      else if (!state.query && state.view === "home") refreshPersonalRows();
      return;
    }
    const rm = event.target.closest("[data-resume-remove]");
    if (rm) {
      PM.recent.remove(JSON.parse(rm.dataset.resumeRemove));
      rm.closest(".media-card").remove();
      refreshPersonalRows(true);
      return;
    }
    const card = event.target.closest("[data-media]");
    if (card) openPlayer(JSON.parse(card.dataset.media));
  });

  // Cache la flèche inutile au début ou à la fin de chaque rangée.
  catalogue.addEventListener("scroll", (event) => {
    if (event.target.classList && event.target.classList.contains("row-track")) updateRowEdges(event.target);
  }, { capture: true, passive: true });
  window.addEventListener("scroll", updateTopbar, { passive: true });

  let scrollTimer;
  window.addEventListener("scroll", () => {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(saveHomeState, 150);
  }, { passive: true });
  window.addEventListener("pagehide", saveHomeState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveHomeState();
  });

  const minimumSplashDuration = Promise.resolve();
  try {
    await loadView();
  } finally {
    await minimumSplashDuration;
    await dismissSplashScreen(true);
    if (restoreScroll > 0) window.scrollTo(0, restoreScroll);
    if (wantSearch) { history.replaceState(null, "", "index.html"); searchInput.focus(); }
    updateTopbar();
    homeStateReady = true;
  }
}

// Met à jour les rangées « Reprendre » / « Ma liste » sans recharger tout le catalogue.
function refreshPersonalRows() {
  if (state.view !== "home" || state.query) return;
  catalogue.querySelectorAll(".row").forEach((row) => {
    const t = row.getAttribute("aria-label");
    if (t === PM.tr("Ma liste") || t === PM.tr("Reprendre la lecture")) row.remove();
  });
  const rows = personalRows();
  if (!rows.length) return;
  const tmp = document.createElement("div");
  const keep = catalogue.innerHTML;
  catalogue.innerHTML = "";
  renderRows(rows);
  tmp.innerHTML = catalogue.innerHTML;
  catalogue.innerHTML = tmp.innerHTML + keep;
  window.requestAnimationFrame(() => catalogue.querySelectorAll(".row-track").forEach(updateRowEdges));
}

// Plein écran : API native (Android, ordinateur) ou, à défaut (iPhone…), plein écran simulé qui remplit l'écran.
function initFullscreenButton() {
  const button = document.getElementById("fullscreen-button");
  const exitButton = document.getElementById("fullscreen-exit");
  const box = document.querySelector(".cinema-frame");
  if (!button || !box) return;
  const label = button.querySelector("span");
  const nativeElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const isActive = () => Boolean(nativeElement()) || box.classList.contains("is-pseudo-fullscreen");

  function refresh() {
    const active = isActive();
    button.setAttribute("aria-pressed", String(active));
    label.textContent = active ? "Quitter le plein écran" : "Plein écran";
    exitButton.hidden = !active;
    document.body.classList.toggle("has-fullscreen", active);
  }

  async function enter() {
    const request = box.requestFullscreen || box.webkitRequestFullscreen;
    if (request) {
      try {
        await request.call(box);
        try { await screen.orientation?.lock?.("landscape"); } catch { /* non pris en charge */ }
        refresh();
        return;
      } catch { /* on bascule sur le plein écran simulé */ }
    }
    box.classList.add("is-pseudo-fullscreen");
    refresh();
  }

  async function exit() {
    if (nativeElement()) {
      try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* ignoré */ }
      try { screen.orientation?.unlock?.(); } catch { /* ignoré */ }
    }
    box.classList.remove("is-pseudo-fullscreen");
    refresh();
  }

  button.addEventListener("click", () => (isActive() ? exit() : enter()));
  exitButton.addEventListener("click", exit);
  document.addEventListener("fullscreenchange", refresh);
  document.addEventListener("webkitfullscreenchange", refresh);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && box.classList.contains("is-pseudo-fullscreen")) exit();
  });
}

function initBackButton() {
  const backButton = document.querySelector(".back-button");
  if (!backButton) return;
  backButton.addEventListener("click", (event) => {
    try {
      const referrer = document.referrer ? new URL(document.referrer) : null;
      const comesFromCatalogue = referrer
        && referrer.origin === window.location.origin
        && /(\/|index\.html)$/.test(referrer.pathname);
      if (comesFromCatalogue && window.history.length > 1) {
        event.preventDefault();
        window.history.back();
      }
    } catch { /* on laisse le lien normal */ }
  });
}

// Dès l'ouverture de la page, on prépare les sources françaises (connexion + vérification de disponibilité).
function prewarmFrenchSources() {
  try {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!/^\d+$/.test(id || "")) return;
    serversForGroup("fr").forEach((entry) => {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = new URL(entry.server.url).origin;
      document.head.appendChild(link);
      isAvailable(entry.server, { id });
    });
  } catch { /* ignoré */ }
}

function initPlayerPage() {
  initBackButton();
  initFullscreenButton();
  playerFrame.setAttribute("sandbox", PLAYER_SANDBOX);
  playerFrame.setAttribute("allow", PLAYER_ALLOW);
  playerFrame.setAttribute("allowfullscreen", "");
  playerFrame.setAttribute("loading", "lazy");
  initLanguage();
  initWatchTabs();
  prewarmFrenchSources();
  nextButton?.addEventListener("click", playNext);
  document.getElementById("next-up-go")?.addEventListener("click", playNext);
  document.getElementById("next-up-later")?.addEventListener("click", () => { playerRuntime.nextCancelled = true; hideNextUp(); });

  // Les lecteurs externes n'envoient pas "prince:ready" : on se base sur la fin du chargement de l'iframe.
  playerFrame.addEventListener("load", () => {
    if (!playerFrame.getAttribute("src")) return;
    playerRuntime.frameLoaded = true;
    window.clearTimeout(watchdogTimer);
    playerMessage.hidden = true;
    updatePlayerStatus(`Prêt · ${langLabel(playerRuntime.effectiveMode !== undefined ? playerRuntime.effectiveMode : "")}`);
  });

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const type = params.get("type");
  const title = params.get("title") || "Lecture";
  const validId = /^\d+$/.test(id || "");
  const validType = type === "movie" || type === "tv";

  Object.assign(playerMeta, { id: validId ? id : "", type: validType ? type : "", title, poster: /^\/[\w.-]+$/.test(params.get("poster") || "") ? params.get("poster") : "" });
  if (type === "tv" && /^\d+$/.test(params.get("season") || "") && /^\d+$/.test(params.get("episode") || "")) {
    savePlayerState({ season: Number(params.get("season")), episode: Number(params.get("episode")) });
  }
  document.getElementById("fav-toggle")?.addEventListener("click", () => {
    PM.favs.toggle({ id: Number(playerMeta.id), type: playerMeta.type, title: playerMeta.title, poster: playerMeta.poster });
    syncFavButton();
  });
  syncFavButton();
  document.title = `${title} — PRINCE MOVIE`;
  document.getElementById("player-title").textContent = title;
  document.getElementById("player-subtitle").textContent = validType && type === "tv" ? "Série" : "Film";
  const episodesTab = document.getElementById("tab-episodes");
  if (episodesTab) episodesTab.hidden = type !== "tv";
  const nextLabel = document.getElementById("tab-next-label");
  if (nextLabel && type !== "tv") nextLabel.textContent = "Recommandés";
  if (!validId || !validType) {
    updatePlayerStatus("Titre introuvable", true);
    showPlayerMessage("Impossible de lancer ce titre", "Revenez à l’accueil et sélectionnez un titre du catalogue.", true);
    return;
  }

  if (!playerRuntime.servers.length) {
    updatePlayerStatus("Aucune source configurée", true);
    showPlayerMessage(
      playerRuntime.invalidServerCount ? "URL de source invalide" : "Aucune source disponible",
      playerRuntime.invalidServerCount
        ? "Vérifiez les adresses de CONFIG.STREAM_SERVERS dans config.js : chaque URL doit commencer par http:// ou https://."
        : "Ajoutez vos URL de lecture dans CONFIG.STREAM_SERVERS de config.js pour activer le lecteur.",
      true
    );
    return;
  }

  window.addEventListener("message", (event) => {
    if (event.source !== playerFrame.contentWindow) return;
    const data = event.data;
    if (data === "prince:ready" || (data && data.type === "prince:ready")) {
      playerMessage.hidden = true;
      return;
    }
    handlePlayerEvent(data);
  });

  if (type === "tv") {
    // Choisir une saison ou un épisode lance la lecture tout de suite (plus de bouton « Lire »).
    seasonSelect.addEventListener("change", () => { loadSeasonEpisodes(id, Number(seasonSelect.value), true); });
    episodeSelect.addEventListener("change", () => {
      if (episodeSelect.value) chargerFluxMedia(type, id, Number(seasonSelect.value), Number(episodeSelect.value));
    });
    loadEpisodeButton.addEventListener("click", () => {
      chargerFluxMedia(type, id, Number(seasonSelect.value), Number(episodeSelect.value));
    });
    loadTvSeasons(id);
  } else {
    chargerFluxMedia(type, id);
    loadMovieExtras(id);
  }
}

// Fin de lecture / progression envoyées par certains lecteurs (format { type: "PLAYER_EVENT", data: { event, currentTime, duration } }).
function handlePlayerEvent(raw) {
  let data = raw;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch { return; } }
  if (!data || typeof data !== "object") return;
  const payload = data.data && typeof data.data === "object" ? data.data : data;
  const name = String(payload.event || data.event || "").toLowerCase();
  const current = Number(payload.currentTime ?? payload.time);
  const duration = Number(payload.duration);
  const ended = ["ended", "complete", "completed", "finished"].includes(name);
  const nearEnd = Number.isFinite(current) && Number.isFinite(duration) && duration > 120 && duration - current <= 20;
  if (!ended && !nearEnd && !name && !Number.isFinite(current)) return;
  playerRuntime.hasEvents = true;
  if (ended || nearEnd) startAutoNext();
}

// ---------- En-tête, carte d'infos et onglets du lecteur ----------
const TMDB_IMG = "https://image.tmdb.org/t/p/";
const tmdbImg = (path, size) => (path ? `${TMDB_IMG}${size}${path}` : "");
let infoTimer = null;

function mediaBadge() {
  const info = playerMeta.info;
  if (playerMeta.type === "tv" && info && (info.genres || []).some((g) => g.id === 16) && info.original_language === "ja") return "Anime";
  return playerMeta.type === "tv" ? "Série" : "Film";
}

function currentEpisodeData() {
  const r = playerRuntime.currentResource;
  if (!r || r.type !== "tv") return null;
  return (playerRuntime.seasonEpisodes[r.saison] || []).find((e) => e.episode_number === Number(r.episode)) || null;
}

function fillWatchHeader() {
  const r = playerRuntime.currentResource;
  if (!r) return;
  const info = playerMeta.info || {};
  const ep = currentEpisodeData();
  const subtitle = document.getElementById("player-subtitle");
  const epLine = document.getElementById("wi-ep");
  const nameLine = document.getElementById("wi-name");
  if (r.type === "tv") {
    const label = `Saison ${r.saison} • Épisode ${r.episode}`;
    subtitle.textContent = ep && ep.name ? `${label} · ${ep.name}` : label;
    epLine.hidden = false; epLine.textContent = label;
    nameLine.hidden = !(ep && ep.name); nameLine.textContent = ep && ep.name ? ep.name : "";
  } else {
    const bits = [info.release_date ? info.release_date.slice(0, 4) : "", info.runtime ? `${Math.floor(info.runtime / 60)} h ${String(info.runtime % 60).padStart(2, "0")}` : ""].filter(Boolean);
    subtitle.textContent = bits.length ? bits.join(" • ") : "Film";
    epLine.hidden = true; nameLine.hidden = true;
  }
  document.getElementById("wi-badge").textContent = mediaBadge();
  document.getElementById("wi-title").textContent = playerMeta.title;
  document.getElementById("wi-overview").textContent = (ep && ep.overview) || info.overview || "";
}

// La carte d'infos s'affiche quelques secondes au lancement, puis s'efface pour laisser la vidéo.
function showWatchInfo() {
  const box = document.getElementById("watch-info");
  if (!box) return;
  fillWatchHeader();
  box.classList.remove("is-hidden");
  window.clearTimeout(infoTimer);
  infoTimer = window.setTimeout(() => box.classList.add("is-hidden"), 7000);
}

function epCardHtml(e, seasonNumber, current) {
  const still = tmdbImg(e.still_path, "w300");
  return `<button class="ep-card${current ? " is-current" : ""}" type="button" data-season="${seasonNumber}" data-ep="${e.episode_number}">
    <span class="ep-thumb">${still ? `<img src="${still}" alt="" loading="lazy">` : ""}<i>${PLAY_SVG}</i></span>
    <span class="ep-text"><b>Épisode ${e.episode_number}</b><span>${escapeHtml(e.name || "")}</span></span></button>`;
}

function renderEpisodePanels() {
  const r = playerRuntime.currentResource;
  const next = document.getElementById("next-cards");
  if (!r || !next) return;
  if (r.type === "tv") {
    const here = playerRuntime.seasonEpisodes[r.saison] || [];
    const upcoming = here.filter((e) => e.episode_number > Number(r.episode)).slice(0, 6);
    const current = here.find((e) => e.episode_number === Number(r.episode));
    const cards = [];
    if (current) cards.push(epCardHtml(current, r.saison, true));
    upcoming.forEach((e) => cards.push(epCardHtml(e, r.saison, false)));
    const follow = findNextEpisode();
    if (!upcoming.length && follow && !follow.episode) cards.push(`<button class="ep-card" type="button" data-season="${follow.season}" data-ep="1"><span class="ep-thumb"><i>${PLAY_SVG}</i></span><span class="ep-text"><b>Saison ${follow.season}</b><span>Épisode 1</span></span></button>`);
    next.innerHTML = cards.length ? cards.join("") : '<p class="wp-empty">Chargement des épisodes…</p>';
    const shown = Number(seasonSelect.value) || Number(r.saison);
    const list = playerRuntime.seasonEpisodes[shown] || [];
    const grid = document.getElementById("episode-cards");
    if (grid) grid.innerHTML = list.map((e) => epCardHtml(e, shown, shown === Number(r.saison) && e.episode_number === Number(r.episode))).join("");
    document.getElementById("see-season").hidden = !list.length;
  } else {
    next.innerHTML = playerRuntime.recos.length
      ? playerRuntime.recos.map((m) => `<button class="ep-card rec-card" type="button" data-movie="${m.id}" data-title="${escapeHtml(getMediaTitle(m))}" data-poster="${escapeHtml(m.poster_path || "")}"><span class="ep-thumb">${m.backdrop_path || m.poster_path ? `<img src="${tmdbImg(m.backdrop_path || m.poster_path, "w300")}" alt="" loading="lazy">` : ""}<i>${PLAY_SVG}</i></span><span class="ep-text"><b>${escapeHtml(getMediaTitle(m))}</b><span>${escapeHtml(getYear(m) || "")}</span></span></button>`).join("")
      : '<p class="wp-empty">Aucune recommandation pour le moment.</p>';
  }
}

function renderInfoPanels() {
  const info = playerMeta.info;
  if (!info) return;
  const body = document.getElementById("info-body");
  const tags = (info.genres || []).map((g) => `<span>${escapeHtml(g.name)}</span>`).join("");
  const score = info.vote_average ? `<span>★ ${info.vote_average.toFixed(1)} / 10</span>` : "";
  const year = (info.release_date || info.first_air_date || "").slice(0, 4);
  body.innerHTML = `<div class="wp-tags">${year ? `<span>${year}</span>` : ""}${score}${tags}</div><p>${escapeHtml(info.overview || "Aucun synopsis disponible.")}</p>`;

  const dl = document.getElementById("details-body");
  const rows = [];
  const add = (k, v) => { if (v) rows.push(`<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`); };
  add("Titre original", info.original_title || info.original_name);
  if (playerMeta.type === "tv") {
    add("Première diffusion", info.first_air_date);
    add("Saisons", info.number_of_seasons ? `${info.number_of_seasons} saison(s) · ${info.number_of_episodes || "?"} épisodes` : "");
    add("Statut", info.status);
    add("Créé par", (info.created_by || []).map((c) => c.name).join(", "));
  } else {
    add("Sortie", info.release_date);
    add("Durée", info.runtime ? `${info.runtime} min` : "");
    const director = ((info.credits && info.credits.crew) || []).find((c) => c.job === "Director");
    add("Réalisateur", director && director.name);
  }
  try { add("Langue d’origine", info.original_language ? new Intl.DisplayNames(["fr"], { type: "language" }).of(info.original_language) : ""); } catch { /* ignoré */ }
  add("Pays", (info.production_countries || []).map((c) => c.name).join(", ") || (info.origin_country || []).join(", "));
  add("Distribution", ((info.credits && info.credits.cast) || []).slice(0, 8).map((c) => c.name).join(", "));
  add("Production", (info.production_companies || []).slice(0, 3).map((c) => c.name).join(", "));
  dl.innerHTML = rows.join("") || "<dt>Détails</dt><dd>Aucune information disponible.</dd>";
}

function initWatchTabs() {
  const tabs = document.querySelectorAll(".wt[data-tab]");
  const show = (name) => {
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", String(on)); });
    document.querySelectorAll(".wp").forEach((panel) => { panel.hidden = panel.dataset.panel !== name; });
  };
  tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
  document.getElementById("see-season")?.addEventListener("click", () => {
    show("episodes");
    document.querySelector(".watch-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  // Clic sur une carte : la lecture démarre aussitôt.
  document.querySelector(".watch-panels")?.addEventListener("click", async (event) => {
    const movie = event.target.closest("[data-movie]");
    if (movie) {
      openPlayer({ id: Number(movie.dataset.movie), type: "movie", title: movie.dataset.title, poster: movie.dataset.poster });
      return;
    }
    const card = event.target.closest(".ep-card[data-ep]");
    if (!card) return;
    const r = playerRuntime.currentResource;
    if (!r) return;
    const season = Number(card.dataset.season), episode = Number(card.dataset.ep);
    if (Number(seasonSelect.value) !== season || !playerRuntime.availableEpisodes.includes(episode)) {
      seasonSelect.value = String(season);
      await loadSeasonEpisodes(r.id, season, false);
    }
    episodeSelect.value = String(episode);
    chargerFluxMedia("tv", r.id, season, episode);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function setSelectOptions(select, options, placeholder) {
  select.replaceChildren();
  if (!options.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = placeholder;
    select.append(option);
    select.disabled = true;
    return;
  }
  options.forEach(({ value, label }) => {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = label;
    select.append(option);
  });
  select.disabled = false;
}

async function loadTvSeasons(id) {
  seasonSelect.disabled = true;
  episodeSelect.disabled = true;
  loadEpisodeButton.disabled = true;
  playerRuntime.availableSeasons = [];
  playerRuntime.availableEpisodes = [];
  setSelectOptions(seasonSelect, [], "Chargement…");
  setSelectOptions(episodeSelect, [], "Chargement…");
  updatePlayerStatus("Chargement des saisons disponibles…");
  showPlayerMessage("Chargement des saisons", "Vérification des saisons de cette série…");

  try {
    const show = await fetchTmdb(`/tv/${encodeURIComponent(id)}?language=${PM.tmdbLang()}&append_to_response=credits`);
    noteMeta(show);
    playerMeta.info = show;
    renderInfoPanels();
    const seasons = (show.seasons || []).filter((season) =>
      Number.isInteger(season.season_number)
      && season.season_number >= 0
      && season.episode_count > 0
    );
    if (!seasons.length) {
      throw new Error("TMDB ne signale aucune saison disponible pour cette série.");
    }

    playerRuntime.availableSeasons = seasons.map((season) => season.season_number);
    setSelectOptions(seasonSelect, seasons.map((season) => ({
      value: season.season_number,
      label: season.name || `Saison ${season.season_number}`
    })), "Aucune saison disponible");
    const savedSeason = Number(readPlayerState().season);
    seasonSelect.value = String(
      playerRuntime.availableSeasons.includes(savedSeason) ? savedSeason
        : seasons.some((season) => season.season_number === 1) ? 1
        : seasons[0].season_number
    );
    await loadSeasonEpisodes(id, Number(seasonSelect.value), true);
  } catch (error) {
    updatePlayerStatus("Impossible de charger les saisons", true);
    showPlayerMessage("Saisons indisponibles", error.message, true);
    setSelectOptions(seasonSelect, [], "Saisons indisponibles");
    setSelectOptions(episodeSelect, [], "Épisodes indisponibles");
    loadEpisodeButton.disabled = true;
  }
}

async function loadSeasonEpisodes(id, seasonNumber, autoplay) {
  const requestId = ++playerRuntime.selectionRequestId;
  playerRuntime.availableEpisodes = [];
  episodeSelect.disabled = true;
  loadEpisodeButton.disabled = true;
  setSelectOptions(episodeSelect, [], "Chargement…");
  updatePlayerStatus(`Chargement des épisodes de la saison ${seasonNumber}…`);
  if (autoplay) showPlayerMessage("Chargement des épisodes", `Vérification des épisodes disponibles de la saison ${seasonNumber}…`);

  try {
    const data = await fetchTmdb(`/tv/${encodeURIComponent(id)}/season/${encodeURIComponent(seasonNumber)}?language=${PM.tmdbLang()}`);
    if (requestId !== playerRuntime.selectionRequestId) return;
    const today = new Date().toISOString().slice(0, 10);
    const episodes = (data.episodes || []).filter((episode) =>
      Number.isInteger(episode.episode_number)
      && episode.episode_number > 0
      && (!episode.air_date || episode.air_date <= today)
    );
    playerRuntime.availableEpisodes = episodes.map((episode) => episode.episode_number);
    playerRuntime.seasonEpisodes[seasonNumber] = episodes;
    episodes.forEach((episode) => { playerRuntime.runtimes[`${seasonNumber}-${episode.episode_number}`] = episode.runtime; });
    setSelectOptions(episodeSelect, episodes.map((episode) => ({
      value: episode.episode_number,
      label: `Épisode ${episode.episode_number}${episode.name ? ` · ${episode.name}` : ""}`
    })), "Aucun épisode disponible");

    if (!episodes.length) {
      updatePlayerStatus("Aucun épisode diffusé pour cette saison", true);
      showPlayerMessage("Aucun épisode disponible", "Cette saison ne contient pas encore d’épisode diffusé.", true);
      return;
    }

    const savedPlayer = readPlayerState();
    const restoredEpisode = savedPlayer.season === seasonNumber && playerRuntime.availableEpisodes.includes(Number(savedPlayer.episode))
      ? Number(savedPlayer.episode)
      : episodes[0].episode_number;
    episodeSelect.value = String(restoredEpisode);
    loadEpisodeButton.disabled = false;
    if (autoplay) {
      chargerFluxMedia("tv", id, seasonNumber, Number(episodeSelect.value));
    } else {
      updatePlayerStatus(`Saison ${seasonNumber} · ${episodes.length} épisode(s) disponible(s)`);
    }
    fillWatchHeader();
    renderEpisodePanels();
  } catch (error) {
    if (requestId !== playerRuntime.selectionRequestId) return;
    setSelectOptions(episodeSelect, [], "Épisodes indisponibles");
    updatePlayerStatus("Impossible de charger les épisodes", true);
    showPlayerMessage("Épisodes indisponibles", error.message, true);
    loadEpisodeButton.disabled = true;
  }
}


// ---------- Suite : épisode suivant (série) ou film suivant (film) ----------
const nextButton = document.getElementById("next-button");
const nextUpBox = document.getElementById("next-up");
let nextTimer = null;
let nextMovie = null;

let nextCountdown = null;
function hideNextUp() {
  window.clearInterval(nextCountdown);
  nextCountdown = null;
  if (nextUpBox) nextUpBox.hidden = true;
}

function findNextEpisode() {
  const r = playerRuntime.currentResource;
  if (!r || r.type !== "tv") return null;
  const nextEp = playerRuntime.availableEpisodes.find((n) => n > Number(r.episode));
  if (nextEp) return { season: Number(r.saison), episode: nextEp };
  const nextSeason = playerRuntime.availableSeasons.filter((n) => n > Number(r.saison)).sort((a, b) => a - b)[0];
  return nextSeason !== undefined ? { season: nextSeason, episode: null } : null;
}

function hasNext() {
  const r = playerRuntime.currentResource;
  return Boolean(r && (r.type === "tv" ? findNextEpisode() : nextMovie));
}

function refreshNextButton() {
  if (!nextButton) return;
  const r = playerRuntime.currentResource;
  nextButton.hidden = !hasNext();
  const label = nextButton.querySelector("span");
  if (label && r) label.textContent = PM.tr(r.type === "tv" ? "Épisode suivant" : "Film suivant");
}

async function loadMovieExtras(id) {
  try {
    const [info, reco] = await Promise.all([
      fetchTmdb(`/movie/${encodeURIComponent(id)}?language=${PM.tmdbLang()}&append_to_response=credits`),
      fetchTmdb(`/movie/${encodeURIComponent(id)}/recommendations?language=${PM.tmdbLang()}`)
    ]);
    playerRuntime.movieRuntime = Number(info.runtime) || 0;
    noteMeta(info);
    playerMeta.info = info;
    playerRuntime.recos = (reco.results || []).filter((m) => m.poster_path).slice(0, 12);
    renderInfoPanels();
    fillWatchHeader();
    renderEpisodePanels();
    const pick = playerRuntime.recos[0];
    nextMovie = pick ? { id: pick.id, title: getMediaTitle(pick), type: "movie", poster: pick.poster_path || "", thumb: pick.backdrop_path || pick.poster_path || "" } : null;
    refreshNextButton();
    scheduleNextUp();
  } catch { /* pas de suggestion */ }
}

function scheduleNextUp() {
  window.clearTimeout(nextTimer);
  hideNextUp();
  const r = playerRuntime.currentResource;
  if (!r || !hasNext() || PM.settings.get().autoNext === false) return;
  const minutes = r.type === "tv"
    ? (playerRuntime.runtimes[`${r.saison}-${r.episode}`] || 42)
    : (playerRuntime.movieRuntime || 100);
  // Certains lecteurs préviennent de la fin (voir handlePlayerEvent) : la suite démarre alors toute seule.
  // Pour les autres, on ne peut pas savoir si la vidéo est en pause : on propose simplement la suite peu avant la fin prévue.
  const delay = Math.max(1000, (minutes - 2) * 60000 - (Date.now() - playerRuntime.startedAt));
  nextTimer = window.setTimeout(() => { if (!playerRuntime.hasEvents) showNextUp(false); }, delay);
}

function startAutoNext() {
  if (PM.settings.get().autoNext === false || playerRuntime.nextCancelled || nextCountdown || !hasNext()) return;
  showNextUp(true);
}

function showNextUp(auto = false) {
  if (!nextUpBox || !hasNext() || playerRuntime.nextCancelled) return;
  const r = playerRuntime.currentResource;
  let still = "", name = "";
  if (r.type === "tv") {
    const follow = findNextEpisode();
    const list = playerRuntime.seasonEpisodes[follow.season] || [];
    const ep = follow.episode ? list.find((e) => e.episode_number === follow.episode) : null;
    still = ep ? tmdbImg(ep.still_path, "w300") : "";
    name = follow.episode ? `Saison ${follow.season} • Épisode ${follow.episode}${ep && ep.name ? " · " + ep.name : ""}` : `Saison ${follow.season}`;
  } else if (nextMovie) {
    still = tmdbImg(nextMovie.thumb, "w300");
    name = nextMovie.title;
  }
  document.getElementById("next-up-title").textContent = r.type === "tv" ? PM.tr("Regarder l’épisode suivant") : PM.tr("Regarder le film suivant");
  document.getElementById("next-up-name").textContent = name;
  const thumb = document.getElementById("next-up-thumb");
  thumb.hidden = !still;
  if (still) thumb.src = still;
  const count = document.getElementById("next-up-count");
  nextUpBox.hidden = false;
  window.clearInterval(nextCountdown);
  nextCountdown = null;
  if (auto) {
    let left = 10;
    count.textContent = `Lecture dans ${left} s`;
    nextCountdown = window.setInterval(() => {
      left -= 1;
      if (left <= 0) { window.clearInterval(nextCountdown); nextCountdown = null; playNext(); }
      else count.textContent = `Lecture dans ${left} s`;
    }, 1000);
  } else {
    count.textContent = "Bientôt terminé ?";
  }
}

async function playNext() {
  hideNextUp();
  const r = playerRuntime.currentResource;
  if (!r) return;
  if (r.type === "movie") {
    if (nextMovie) openPlayer(nextMovie);
    return;
  }
  const next = findNextEpisode();
  if (!next) return;
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (next.episode) {
    episodeSelect.value = String(next.episode);
    chargerFluxMedia("tv", r.id, next.season, next.episode);
    document.querySelector(".cinema-frame")?.focus?.();
  } else {
    seasonSelect.value = String(next.season);
    await loadSeasonEpisodes(r.id, next.season, true);
  }
}

// Démarrage : il faut être connecté, avoir choisi sa langue et son profil.
(async () => {
  if (!(await PM.requireLogin())) return;
  PM.mountUserMenu();
  if (document.body.dataset.page === "player") initPlayerPage();
  else initHomePage();
})();

