// profiles.js — plusieurs profils par compte : avatar de la bibliothèque ou photo de la galerie (avec recadrage).
(async function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const safeNext = () => { const n = params.get("next") || ""; return /^[a-z-]+\.html(#\w+)?$/i.test(n) ? n : ""; };
  const MAX_PROFILES = 8;
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16Z"/><path d="m13.500 6.500 4 4"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';

  await PM.ready;
  const me = PM.me;
  if (!me) { location.replace("login.html"); return; }
  if (!me.lang) { location.replace("language.html"); return; }
  document.documentElement.classList.add("authed"); // la page n'est plus masquée

  const finished = Boolean(me.profile);
  const uid = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  // Un ancien compte n'a qu'un profil : il devient le premier de la liste.
  let list = Array.isArray(me.profiles) && me.profiles.length
    ? me.profiles.map((p) => ({ ...p }))
    : (me.profile ? [{ ...me.profile, id: me.profile.id || "p1", label: me.profile.label || me.name || me.profile.name }] : []);
  let activeId = (list.find((p) => p.id === me.profileId) || list[0] || {}).id || "";
  let managing = false;

  const row = $("prof-row"), go = $("profile-next"), dialog = $("prof-dialog");
  if (finished) { $("profile-cancel").hidden = false; $("profile-back").href = safeNext() || "settings.html"; }
  else $("profile-step").hidden = false;

  const active = () => list.find((p) => p.id === activeId) || null;
  async function persist() {
    const patch = { profiles: list, profileId: activeId };
    if (active()) patch.profile = active();
    await PM.auth.save(patch);
  }

  // ---------- Écran principal ----------
  function render() {
    row.classList.toggle("is-managing", managing);
    row.innerHTML = list.map((p) => {
      const on = p.id === activeId;
      return `<button class="prof-tile${on ? " is-active" : ""}" type="button" role="radio" aria-checked="${on}" data-id="${PM.esc(p.id)}">
        <span class="prof-av">${PM.avatarHtml(p)}<i class="prof-check">${CHECK}</i><i class="prof-edit">${PENCIL}</i></span>
        <span class="prof-name">${PM.esc(p.label || p.name)}</span></button>`;
    }).join("") + (list.length < MAX_PROFILES
      ? `<button class="prof-add" id="prof-add" type="button"><span class="prof-plus">${PLUS}<span>Ajouter<br>un profil</span></span><span class="prof-name">Ajouter un profil</span></button>`
      : "");
    PM.hydrateAvatars(row);
    go.disabled = !active() || managing;
    $("prof-manage").setAttribute("aria-pressed", String(managing));
    $("prof-manage").textContent = managing ? "Terminé" : "Gérer les profils";
    $("prof-manage").hidden = !list.length;
  }

  row.addEventListener("click", (e) => {
    if (e.target.closest("#prof-add")) { openEditor(null); return; }
    const tile = e.target.closest(".prof-tile");
    if (!tile) return;
    if (managing) { openEditor(tile.dataset.id); return; }
    activeId = tile.dataset.id;
    render();
  });
  $("prof-manage").addEventListener("click", () => { managing = !managing; render(); });
  go.addEventListener("click", async () => {
    if (!active()) return;
    go.disabled = true;
    await persist();
    location.replace(safeNext() || (finished ? "settings.html" : "index.html"));
  });

  // ---------- Fenêtre créer / modifier ----------
  let draft = null;
  const views = () => dialog.querySelectorAll(".pd-view");
  const showView = (name) => views().forEach((v) => { v.hidden = v.dataset.view !== name; });
  const fail = (text) => { const el = $("pd-error"); el.hidden = !text; el.textContent = text || ""; };
  function paintPreview() {
    $("pd-preview").innerHTML = draft.avatar ? PM.avatarHtml({ ...draft.avatar, name: draft.avatar.kind === "photo" ? ($("pd-name").value || "Photo") : draft.avatar.name }) : PM.avatarHtml(null);
    PM.hydrateAvatars($("pd-preview"));
  }
  function openEditor(id) {
    const existing = id ? list.find((p) => p.id === id) : null;
    const base = existing || null;
    draft = {
      id: existing ? existing.id : null,
      avatar: base ? { kind: base.kind, name: base.name, c: base.c, emoji: base.emoji || "", img: base.img || "" } : null
    };
    $("pd-title").textContent = existing ? "Modifier le profil" : "Créer un profil";
    $("pd-name").value = existing ? (existing.label || existing.name) : "";
    $("pd-delete").hidden = !existing || list.length < 2;
    $("pd-cancel").hidden = !list.length; // premier profil : on doit en créer un
    fail("");
    showView("edit");
    paintPreview();
    if (!dialog.open) dialog.showModal();
  }
  dialog.addEventListener("cancel", (e) => { if (!list.length) e.preventDefault(); });
  $("pd-cancel").addEventListener("click", () => dialog.close());
  $("pd-name").addEventListener("input", () => { if (draft.avatar && draft.avatar.kind === "photo") paintPreview(); });

  $("pd-save").addEventListener("click", async () => {
    const label = $("pd-name").value.trim().slice(0, 16);
    if (!label) { fail("Donnez un nom à ce profil."); $("pd-name").focus(); return; }
    if (!draft.avatar) { fail("Choisissez un avatar ou une photo."); return; }
    const avatar = { ...draft.avatar };
    if (avatar.kind === "photo") avatar.name = label;
    const entry = { ...avatar, id: draft.id || uid(), label };
    if (draft.id) list = list.map((p) => (p.id === draft.id ? entry : p));
    else { list.push(entry); activeId = entry.id; }
    if (!activeId) activeId = entry.id;
    $("pd-save").disabled = true;
    try { await persist(); } finally { $("pd-save").disabled = false; }
    dialog.close();
    render();
  });
  $("pd-delete").addEventListener("click", async () => {
    if (!draft.id || list.length < 2) return;
    if (!confirm("Supprimer ce profil ?")) return;
    list = list.filter((p) => p.id !== draft.id);
    if (!list.some((p) => p.id === activeId)) activeId = list[0].id;
    await persist();
    dialog.close();
    render();
  });

  // ---------- Bibliothèque d'avatars ----------
  let kind = (draft && draft.avatar && PM.PROFILES[draft.avatar.kind] && draft.avatar.kind) || "anime";
  const tabs = $("pd-tabs"), grid = $("pd-grid");
  function drawLibrary() {
    tabs.innerHTML = PM.PROFILE_KINDS.map(([k, label]) => `<button class="tab-btn${k === kind ? " is-active" : ""}" type="button" data-kind="${k}" role="tab">${label}</button>`).join("");
    grid.innerHTML = PM.PROFILES[kind].map(([name, c, emoji]) =>
      `<button class="lib-card" type="button" data-name="${PM.esc(name)}" data-c="${c}" data-emoji="${PM.esc(emoji || "")}">${PM.avatarHtml({ name, kind, c, emoji: emoji || "" })}<span>${PM.esc(emoji ? name : name.split(" ")[0])}</span></button>`).join("");
    PM.hydrateAvatars(grid);
  }
  $("pd-library").addEventListener("click", () => { if (draft.avatar && PM.PROFILES[draft.avatar.kind]) kind = draft.avatar.kind; drawLibrary(); showView("library"); });
  tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-kind]"); if (b) { kind = b.dataset.kind; drawLibrary(); } });
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".lib-card");
    if (!card) return;
    const img = card.querySelector(".av img");
    draft.avatar = { kind, name: card.dataset.name, c: card.dataset.c, emoji: card.dataset.emoji || "", img: img ? img.getAttribute("src") : "" };
    if (!$("pd-name").value.trim()) $("pd-name").value = (card.dataset.emoji ? card.dataset.name : card.dataset.name.split(" ")[0]).slice(0, 16);
    fail("");
    showView("edit");
    paintPreview();
  });
  $("pd-lib-back").addEventListener("click", () => showView("edit"));

  // ---------- Photo de la galerie + recadrage ----------
  const canvas = $("crop-canvas"), ctx = canvas.getContext("2d"), stage = $("crop-stage"), zoom = $("crop-zoom");
  const crop = { img: null, rot: 0, zoom: 1, ox: 0, oy: 0, V: canvas.width };
  const dims = () => (crop.rot % 2 ? { w: crop.img.naturalHeight, h: crop.img.naturalWidth } : { w: crop.img.naturalWidth, h: crop.img.naturalHeight });
  const scale = () => { const d = dims(); return Math.max(crop.V / d.w, crop.V / d.h) * crop.zoom; };
  function clampOffsets() {
    const d = dims(), s = scale();
    const mx = Math.max(0, (d.w * s - crop.V) / 2), my = Math.max(0, (d.h * s - crop.V) / 2);
    crop.ox = Math.min(mx, Math.max(-mx, crop.ox));
    crop.oy = Math.min(my, Math.max(-my, crop.oy));
  }
  function paint(target, size) {
    const f = size / crop.V;
    target.fillStyle = "#0b0614";
    target.fillRect(0, 0, size, size);
    target.save();
    target.translate(size / 2 + crop.ox * f, size / 2 + crop.oy * f);
    target.rotate((crop.rot * Math.PI) / 2);
    const s = scale() * f;
    target.scale(s, s);
    target.drawImage(crop.img, -crop.img.naturalWidth / 2, -crop.img.naturalHeight / 2);
    target.restore();
  }
  const redraw = () => { if (!crop.img) return; clampOffsets(); paint(ctx, crop.V); };

  $("pd-gallery").addEventListener("click", () => $("pd-file").click());
  $("pd-file").addEventListener("change", () => {
    const file = $("pd-file").files && $("pd-file").files[0];
    $("pd-file").value = "";
    if (!file) return;
    if (!/^image\//.test(file.type)) { fail("Ce fichier n’est pas une image."); return; }
    if (file.size > 20 * 1024 * 1024) { fail("Image trop lourde (20 Mo maximum)."); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      Object.assign(crop, { img, rot: 0, zoom: 1, ox: 0, oy: 0 });
      zoom.value = "1";
      fail("");
      showView("crop");
      redraw();
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail("Format d’image non pris en charge. Essayez une photo JPG ou PNG."); };
    img.src = url;
  });
  zoom.addEventListener("input", () => { crop.zoom = Number(zoom.value); redraw(); });
  $("crop-rotate").addEventListener("click", () => { crop.rot = (crop.rot + 1) % 4; crop.ox = 0; crop.oy = 0; redraw(); });
  stage.addEventListener("wheel", (e) => { e.preventDefault(); crop.zoom = Math.min(4, Math.max(1, crop.zoom - e.deltaY * 0.002)); zoom.value = String(crop.zoom); redraw(); }, { passive: false });
  let drag = null;
  stage.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const k = crop.V / stage.getBoundingClientRect().width;
    crop.ox += (e.clientX - drag.x) * k;
    crop.oy += (e.clientY - drag.y) * k;
    drag = { x: e.clientX, y: e.clientY };
    redraw();
  });
  const endDrag = () => { drag = null; };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  $("crop-back").addEventListener("click", () => showView("edit"));
  $("crop-ok").addEventListener("click", () => {
    const out = document.createElement("canvas");
    out.width = out.height = 320;
    paint(out.getContext("2d"), 320);
    draft.avatar = { kind: "photo", name: $("pd-name").value.trim() || "Photo", c: "#8b3dff", emoji: "", img: out.toDataURL("image/jpeg", 0.88) };
    crop.img = null;
    showView("edit");
    paintPreview();
  });

  render();
  PM.translateDom(document.body);
  if (!list.length) openEditor(null); // nouveau compte : on crée le premier profil
})();
