// config.js — PRINCE MOVIE
const CONFIG = {
  TMDB_KEY: "e407cf410cc9b42d9c439efe3f9bd2ff", // Clé API TMDB (visible par les visiteurs du site)

  // Administrateurs : seuls ces e-mails voient le nombre d'utilisateurs dans le site.
  ADMIN_EMAILS: ["yolandalabaston@gmail.com"],

  // Comptes en ligne (voir LISEZMOI.md). Laissez vide pour le mode démo local.
  // Collez ici l'objet firebaseConfig de votre projet Firebase.
  FIREBASE: {
    apiKey: "AIzaSyB8utUthdJ4HLZQZpyBt18cnTDRi3H8aBs",
    authDomain: "prince77k-33597.firebaseapp.com",
    projectId: "prince77k-33597",
    appId: "1:55269321714:web:98f67dfa588a9daed9196b"
  },

  // Langue par défaut des sous-titres demandés aux lecteurs (code ISO 639-1)
  DEFAULT_SUB_LANG: "fr",

  // Lecteurs. Le site n'affiche plus « Source 1, 2, 3 » : il propose des LANGUES.
  //   audio: "fr"  → lecteur en français (VF) : il sert quand l'utilisateur choisit « Français (VF) »
  //   audio: "vo"  → lecteur en version originale avec sous-titres au choix (français, anglais, espagnol…)
  // Dans une même langue, les lecteurs sont essayés dans l'ordre de cette liste (le premier est le principal).
  // Une simple URL suffit pour les lecteurs de type /embed/movie/ID.
  // PUBLICITÉS : par défaut le lecteur est « sandboxé » (pop-ups bloqués).
  //   sandbox: false  → la source garde ses publicités (c'est le cas des sources 1, 2, 3, 4, 6 et 7)
  //   (pas de sandbox:false) → publicités bloquées (source 5 : Vidzy uniquement)
  STREAM_SERVERS: [
    { name: "VidSrc SH", url: "https://vidsrc.sh", sandbox: false },
    { name: "VidSrc TO", url: "https://vidsrc.to", sandbox: false },
    { name: "VidSrc ME", url: "https://vidsrc.me", sandbox: false },
    { name: "VidSrc IN", url: "https://vidsrc.in", sandbox: false },
    // Source 5 : Vidzy (films et séries en français VF / VOSTFR, par identifiant TMDB).
    // SANS publicités : on ne met pas sandbox:false ici.
    {
      name: "Vidzy (VF)",
      audio: "fr",
      url: "https://vidzy.org",
      movie: "/movie/{id}",
      tv: "/serie/{id}/{season}/{episode}",
      lang: false,
      check: "https://vidzy.org/api/{id}"
    },
    // Source 6 : source FRANÇAISE (VF). Les domaines de ce type de service changent souvent :
    // si elle ne répond plus, remplacez seulement "url" par l'adresse actuelle du service.
    {
      name: "Frembed (FR)",
      audio: "fr",
      url: "https://frembed.work",
      movie: "/api/film.php?id={id}",
      tv: "/api/serie.php?id={id}&sa={season}&epi={episode}",
      lang: false,
      sandbox: false
    },
    // Source 7 : source ANGLAISE (VO / sous-titres), presque tout le catalogue TMDB.
    {
      name: "VidFast (EN)",
      url: "https://vidfast.vc",
      movie: "/movie/{id}",
      tv: "/tv/{id}/{season}/{episode}",
      lang: false,
      sandbox: false
    }
  ]
};
