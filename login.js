// login.js — pages d'identification : connexion, inscription, mot de passe oublié, langue, profil.
(async function () {
  const $ = (id) => document.getElementById(id);
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const safeNext = () => { const n = params.get("next") || ""; return /^[a-z-]+\.html(#\w+)?$/i.test(n) ? n : ""; };
  const say = (el, text, ok = false) => { if (!el) return; el.hidden = !text; el.textContent = PM.tr(text || ""); el.classList.toggle("ok", ok); };

  // Affiches de fond (si la clé TMDB est disponible)
  (async function wall() {
    const box = $("wall");
    if (!box) return;
    const fallback = () => {
      box.innerHTML = Array.from({ length: 9 }, (_, c) => `<div class="col">${Array.from({ length: 16 }, (_, i) => `<i style="background:linear-gradient(${150 + ((c * 7 + i * 13) % 50)}deg,hsl(${262 + ((c * 11 + i * 17) % 40)} 55% ${14 + ((c + i * 3) % 5) * 3}%),#0c0618)"></i>`).join("")}</div>`).join("");
    };
    try {
      const key = typeof CONFIG !== "undefined" ? CONFIG.TMDB_KEY : "";
      if (!key) { fallback(); return; }
      const r = await fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${key}`);
      const posters = (await r.json()).results.map((x) => x.poster_path).filter(Boolean);
      if (!posters.length) { fallback(); return; }
      const cols = 6, per = Math.max(8, Math.ceil(posters.length / cols));
      box.innerHTML = Array.from({ length: cols }, (_, c) => {
        const one = Array.from({ length: per }, (_, i) => posters[(c * per + i) % posters.length]);
        return `<div class="col">${[...one, ...one].map((p) => `<img src="https://image.tmdb.org/t/p/w185${p}" alt="" loading="lazy">`).join("")}</div>`;
      }).join("");
    } catch { fallback(); }
  })();

  await PM.ready;
  const me = PM.me;
  const finished = Boolean(me && me.lang && me.profile);

  // Connexion / inscription / mot de passe oublié : déjà connecté → on continue sans repasser par là.
  if (["login", "signup", "forgot"].includes(page)) {
    if (await PM.redirectIfLoggedIn()) return;
  } else if (!me) { location.replace("login.html"); return; }

  const eye = $("eye");
  if (eye) eye.addEventListener("click", () => { const p = $("f-pw"); p.type = p.type === "password" ? "text" : "password"; });

  if (params.get("suspended")) say($("auth-msg"), "Ce compte a été suspendu par l’administrateur.");
  const sso = $("sso-google");
  if (sso) sso.addEventListener("click", async () => {
    say($("auth-msg"), "Ouverture de Google…", true);
    try { await PM.auth.google(); await PM.redirectIfLoggedIn(); } catch (err) { say($("auth-msg"), err.userMessage || "Un problème est survenu. Réessayez."); }
  });

  // ----- Connexion et inscription -----
  const form = $("auth-form");
  if (form) form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("auth-submit");
    btn.disabled = true; say($("auth-msg"), "");
    try {
      if (page === "signup") await PM.auth.signUp($("f-email").value, $("f-pw").value, $("f-name").value);
      else await PM.auth.signIn($("f-email").value, $("f-pw").value);
      await PM.redirectIfLoggedIn();
    } catch (err) { say($("auth-msg"), err.userMessage || "Un problème est survenu. Réessayez."); btn.disabled = false; }
  });

  // ----- Mot de passe oublié -----
  const reset = $("reset-form");
  if (reset) reset.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await PM.auth.reset($("r-email").value);
      say($("reset-msg"), r === "sent" ? "Un lien vient d’être envoyé à cette adresse." : "Compte trouvé. (Mode démo : l’envoi d’e-mails demande Firebase, voir LISEZMOI.md.)", true);
    } catch (err) { say($("reset-msg"), err.userMessage || "Un problème est survenu. Réessayez."); }
  });

  // ----- Langue -----
  if (page === "language") {
    let picked = me.lang || null;
    const stage = document.querySelector(".lang-stage"), next = $("lang-next");
    const byCode = Object.fromEntries(PM.LANGS.map((l) => [l.code, l]));
    // Même disposition que la maquette : 4 langues à gauche, 4 à droite du cercle.
    const pill = (code) => { const l = byCode[code]; return l ? `<button class="lang-pill${l.code === picked ? " is-picked" : ""}" type="button" data-code="${l.code}" lang="${l.code}" aria-pressed="${l.code === picked}">${PM.esc(l.name)}</button>` : ""; };
    $("lang-left").innerHTML = ["fr", "en", "ht", "es"].map(pill).join("");
    $("lang-right").innerHTML = ["ar", "pt", "de", "it"].map(pill).join("");
    if (finished) { $("lang-cancel").hidden = false; $("lang-back").href = safeNext() || "settings.html"; document.querySelector(".step").hidden = true; }
    else if (me.profile) document.querySelector(".step").hidden = true;
    next.disabled = !picked;
    stage.addEventListener("click", (e) => {
      const card = e.target.closest("[data-code]");
      if (!card) return;
      picked = card.dataset.code;
      stage.querySelectorAll(".lang-pill").forEach((c) => { const on = c === card; c.classList.toggle("is-picked", on); c.setAttribute("aria-pressed", String(on)); });
      next.disabled = false;
    });
    next.addEventListener("click", async () => {
      next.disabled = true;
      await PM.auth.save({ lang: picked });
      location.replace(safeNext() || (me.profile ? "settings.html" : "profiles.html"));
    });
  }

})();
