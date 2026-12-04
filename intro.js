/* PRINCE MOVIE — animation d'ouverture (v3)
   Autonome : le CSS est injecté ici. Joue une fois par session, ~2,4 s,
   se ferme d'un toucher, et ne bloque jamais le site. */
(function () {
  "use strict";
  var KEY = "pm:intro:v3";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch (e) {}

  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = [
    "#pm-intro{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;",
    "background:radial-gradient(120% 90% at 50% 40%,#1d0b3a 0%,#0c0518 55%,#05020b 100%);",
    "overflow:hidden;transition:opacity .7s ease,transform .9s cubic-bezier(.7,0,.2,1),filter .7s ease}",
    "#pm-intro.pm-out{opacity:0;transform:scale(1.12);filter:blur(6px);pointer-events:none}",
    "#pm-intro .pm-glow{position:absolute;width:140vmax;height:140vmax;left:50%;top:50%;margin:-70vmax 0 0 -70vmax;",
    "background:conic-gradient(from 0deg,transparent 0 55%,rgba(168,85,247,.28) 70%,transparent 85%);",
    "animation:pmSpin 3.2s linear infinite;opacity:.9}",
    "#pm-intro .pm-halo{position:absolute;width:62vmin;height:62vmin;border-radius:50%;",
    "background:radial-gradient(circle,rgba(139,92,246,.55),rgba(139,92,246,0) 68%);",
    "filter:blur(8px);animation:pmHalo 2.4s ease-out both}",
    "#pm-intro .pm-stars{position:absolute;inset:0}",
    "#pm-intro .pm-stars i{position:absolute;width:3px;height:3px;border-radius:50%;background:#e9d5ff;",
    "box-shadow:0 0 8px 2px rgba(216,180,254,.8);opacity:0;animation:pmStar 2.2s ease-out forwards}",
    "#pm-intro .pm-center{position:relative;display:flex;flex-direction:column;align-items:center;gap:18px;padding:0 24px;text-align:center}",
    "#pm-intro .pm-logo{width:clamp(84px,24vmin,132px);height:auto;opacity:0;",
    "filter:drop-shadow(0 0 22px rgba(168,85,247,.85));animation:pmLogo 1s cubic-bezier(.2,.9,.2,1) .15s forwards}",
    "#pm-intro .pm-word{display:flex;gap:.02em;font:800 clamp(26px,8.2vw,54px)/1 Poppins,Archivo,system-ui,sans-serif;",
    "letter-spacing:.14em;text-transform:uppercase;color:#fff;white-space:nowrap}",
    "#pm-intro .pm-word span{display:inline-block;opacity:0;transform:translateY(.55em) scale(.9);filter:blur(8px);",
    "background:linear-gradient(180deg,#fff 20%,#c4a3ff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;",
    "animation:pmLetter .7s cubic-bezier(.2,.9,.2,1) forwards}",
    "#pm-intro .pm-sep{width:12px}",
    "#pm-intro .pm-line{height:2px;width:0;border-radius:2px;background:linear-gradient(90deg,transparent,#a855f7,#f0abfc,#a855f7,transparent);",
    "box-shadow:0 0 14px rgba(192,132,252,.9);animation:pmLine 1s ease .95s forwards}",
    "#pm-intro .pm-tag{font:500 clamp(12px,3.4vw,15px)/1.2 Poppins,system-ui,sans-serif;letter-spacing:.32em;text-transform:uppercase;",
    "color:#b9a3dc;opacity:0;animation:pmFade .8s ease 1.2s forwards}",
    "#pm-intro .pm-shine{position:absolute;top:0;bottom:0;width:30%;left:-40%;transform:skewX(-18deg);",
    "background:linear-gradient(90deg,transparent,rgba(255,255,255,.14),transparent);animation:pmShine 1.3s ease 1s forwards}",
    "@keyframes pmSpin{to{transform:rotate(360deg)}}",
    "@keyframes pmHalo{0%{transform:scale(.4);opacity:0}45%{opacity:1}100%{transform:scale(1.15);opacity:.75}}",
    "@keyframes pmLogo{0%{opacity:0;transform:scale(.55) rotate(-8deg)}100%{opacity:1;transform:scale(1) rotate(0)}}",
    "@keyframes pmLetter{to{opacity:1;transform:none;filter:blur(0)}}",
    "@keyframes pmLine{to{width:min(72vw,360px)}}",
    "@keyframes pmFade{to{opacity:1}}",
    "@keyframes pmShine{to{left:120%}}",
    "@keyframes pmStar{0%{opacity:0;transform:translateY(12px) scale(.4)}35%{opacity:1}100%{opacity:0;transform:translateY(-34px) scale(1)}}",
    "@media (prefers-reduced-motion:reduce){#pm-intro *{animation-duration:.01s!important;animation-delay:0s!important}}"
  ].join("");

  var style = document.createElement("style");
  style.id = "pm-intro-style";
  style.textContent = css;
  (document.head || root).appendChild(style);

  var box = document.createElement("div");
  box.id = "pm-intro";
  box.setAttribute("role", "presentation");

  var stars = "";
  for (var i = 0; i < 14; i++) {
    stars += '<i style="left:' + (6 + Math.random() * 88).toFixed(1) + "%;top:" + (14 + Math.random() * 72).toFixed(1) +
      "%;animation-delay:" + (0.2 + Math.random() * 1.3).toFixed(2) + 's"></i>';
  }

  function letters(txt, start) {
    var out = "";
    for (var k = 0; k < txt.length; k++) {
      out += '<span style="animation-delay:' + (start + k * 0.055).toFixed(3) + 's">' + txt[k] + "</span>";
    }
    return out;
  }

  box.innerHTML =
    '<div class="pm-glow"></div><div class="pm-halo"></div><div class="pm-stars">' + stars + "</div>" +
    '<div class="pm-center">' +
      '<img class="pm-logo" src="logo.svg" alt="" width="120" height="120" onerror="this.style.display=\'none\'">' +
      '<div class="pm-word" aria-label="PRINCE MOVIE">' + letters("PRINCE", 0.55) + '<b class="pm-sep"></b>' + letters("MOVIE", 0.95) + "</div>" +
      '<div class="pm-line"></div>' +
      '<div class="pm-tag">Films &amp; séries</div>' +
    "</div>" +
    '<div class="pm-shine"></div>';

  root.appendChild(box);
  root.style.overflow = "hidden";

  var closed = false;
  function close() {
    if (closed) return;
    closed = true;
    box.classList.add("pm-out");
    root.style.overflow = "";
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
      if (style.parentNode) style.parentNode.removeChild(style);
    }, 1000);
  }

  box.addEventListener("click", close);
  box.addEventListener("touchstart", close, { passive: true });
  setTimeout(close, reduce ? 300 : 2600);
  setTimeout(close, 4500); /* garde-fou : l'intro ne peut jamais rester bloquée */
})();
