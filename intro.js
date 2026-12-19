/* PRINCE MOVIE — animation d'ouverture (v4, noir et blanc, façon cinéma)
   Rideau de lumière -> le logo apparaît -> le nom se resserre -> la caméra traverse le logo.
   Joue une fois par session (~3,3 s), se ferme d'un toucher, ne bloque jamais le site. */
(function () {
  "use strict";
  var KEY = "pm:intro:v4";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch (e) {}

  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BARS = 44;

  var css = [
    "#pm-intro{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;",
    "display:flex;align-items:center;justify-content:center;transition:opacity .55s ease}",
    "#pm-intro.pm-out{opacity:0;pointer-events:none}",

    /* rideau de lumière : fines barres verticales qui montent depuis le centre */
    "#pm-intro .pm-bars{position:absolute;inset:0;display:flex;align-items:stretch;justify-content:center;",
    "animation:pmBarsOut .7s cubic-bezier(.7,0,.3,1) 2.15s forwards}",
    "#pm-intro .pm-bars i{flex:1 1 0;transform-origin:50% 50%;transform:scaleY(0);opacity:0;",
    "background:linear-gradient(180deg,transparent 0%,rgba(255,255,255,.0) 8%,rgba(255,255,255,var(--a,.5)) 50%,rgba(255,255,255,.0) 92%,transparent 100%);",
    "animation:pmBar 1.35s cubic-bezier(.2,.8,.2,1) var(--d,0s) forwards}",
    "#pm-intro .pm-glow{position:absolute;left:50%;top:50%;width:70vmin;height:70vmin;margin:-35vmin 0 0 -35vmin;border-radius:50%;",
    "background:radial-gradient(circle,rgba(255,255,255,.28),rgba(255,255,255,0) 66%);opacity:0;",
    "animation:pmGlow 1.6s ease-out .45s forwards}",

    /* logo + nom */
    "#pm-intro .pm-center{position:relative;display:flex;flex-direction:column;align-items:center;gap:clamp(14px,3.4vmin,26px);",
    "padding:0 24px;text-align:center;transform-origin:50% 38%;animation:pmZoom .95s cubic-bezier(.75,0,.9,.4) 2.2s forwards}",
    "#pm-intro .pm-logo{width:clamp(96px,26vmin,150px);height:auto;opacity:0;transform:scale(.82);filter:blur(10px);",
    "animation:pmLogo 1.1s cubic-bezier(.2,.9,.2,1) .55s forwards}",
    "#pm-intro .pm-word{font:900 clamp(24px,7.4vw,50px)/1 Archivo,Poppins,system-ui,sans-serif;text-transform:uppercase;",
    "color:#fff;white-space:nowrap;letter-spacing:.7em;margin-right:-.7em;opacity:0;",
    "animation:pmWord 1.15s cubic-bezier(.2,.8,.2,1) 1.05s forwards}",
    "#pm-intro .pm-rule{height:1px;width:0;background:linear-gradient(90deg,transparent,#fff,transparent);",
    "animation:pmRule .9s ease 1.35s forwards}",
    /* reflet qui traverse le nom */
    "#pm-intro .pm-shine{position:absolute;top:0;bottom:0;width:22%;left:-30%;transform:skewX(-20deg);",
    "background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);animation:pmShine 1.1s ease 1.4s forwards}",

    "@keyframes pmBar{0%{transform:scaleY(0);opacity:0}25%{opacity:1}100%{transform:scaleY(1);opacity:.0}}",
    "@keyframes pmBarsOut{to{opacity:0}}",
    "@keyframes pmGlow{0%{opacity:0;transform:scale(.5)}40%{opacity:1}100%{opacity:.55;transform:scale(1.1)}}",
    "@keyframes pmLogo{to{opacity:1;transform:scale(1);filter:blur(0)}}",
    "@keyframes pmWord{0%{opacity:0;letter-spacing:.7em;margin-right:-.7em}100%{opacity:1;letter-spacing:.16em;margin-right:-.16em}}",
    "@keyframes pmRule{to{width:min(70vw,340px)}}",
    "@keyframes pmShine{to{left:125%}}",
    "@keyframes pmZoom{0%{transform:scale(1);opacity:1;filter:blur(0)}100%{transform:scale(34);opacity:0;filter:blur(6px)}}",
    "@media (prefers-reduced-motion:reduce){#pm-intro *{animation-duration:.01s!important;animation-delay:0s!important}}"
  ].join("");

  var style = document.createElement("style");
  style.id = "pm-intro-style";
  style.textContent = css;
  (document.head || root).appendChild(style);

  var box = document.createElement("div");
  box.id = "pm-intro";
  box.setAttribute("role", "presentation");

  /* barres : les plus proches du centre partent en premier, elles se déploient vers les bords */
  var bars = "";
  for (var i = 0; i < BARS; i++) {
    var dist = Math.abs(i - (BARS - 1) / 2) / ((BARS - 1) / 2);
    var delay = (0.15 + dist * 0.55 + Math.random() * 0.12).toFixed(2);
    var alpha = (0.28 + (1 - dist) * 0.5 + Math.random() * 0.15).toFixed(2);
    bars += '<i style="--d:' + delay + "s;--a:" + alpha + '"></i>';
  }

  box.innerHTML =
    '<div class="pm-bars">' + bars + "</div>" +
    '<div class="pm-glow"></div>' +
    '<div class="pm-center">' +
      '<img class="pm-logo" src="logo.svg" alt="" width="120" height="120" onerror="this.style.display=\'none\'">' +
      '<div class="pm-word" aria-label="PRINCE MOVIE">Prince Movie</div>' +
      '<div class="pm-rule"></div>' +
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
    }, 700);
  }

  box.addEventListener("click", close);
  box.addEventListener("touchstart", close, { passive: true });
  setTimeout(close, reduce ? 300 : 3250);
  setTimeout(close, 5000); /* garde-fou : l'intro ne peut jamais rester bloquée */
})();
