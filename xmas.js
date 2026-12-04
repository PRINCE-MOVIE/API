// xmas.js — ambiance de fêtes (auto du 1er décembre au 6 janvier ; ?xmas=1 pour forcer, ?xmas=0 pour couper)
(function () {
  "use strict";
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var qs = new URLSearchParams(location.search).get("xmas");
  var season = m === 11 || (m === 0 && d <= 6);
  var off = false;
  try {
    if (qs === "1") localStorage.removeItem("prince:xmas-off");
    if (qs === "0") localStorage.setItem("prince:xmas-off", "1");
    off = localStorage.getItem("prince:xmas-off") === "1";
  } catch (e) { /* ignoré */ }
  if (!season && qs !== "1") return;

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0c.7 6.2 3 9.5 12 12-9 2.5-11.3 5.8-12 12-.7-6.2-3-9.5-12-12C9 9.5 11.3 6.2 12 0Z"/></svg>';
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }

  ready(function () {
    var body = document.body, page = body.getAttribute("data-page") || "";
    if (off) body.classList.add("xm-off");

    var glow = document.createElement("div"); glow.className = "xm-glow"; glow.setAttribute("aria-hidden", "true"); body.appendChild(glow);

    var brand = document.querySelector(".brand, .auth-logo-mobile");
    if (brand) { var a = document.createElement("span"); a.innerHTML = STAR; a.firstChild.setAttribute("class", "xm-spark"); brand.appendChild(a.firstChild);
      var b = document.createElement("span"); b.innerHTML = STAR; b.firstChild.setAttribute("class", "xm-spark s2"); brand.appendChild(b.firstChild); }

    var footer = document.querySelector(".footer, .auth-foot");
    if (footer) { var p = document.createElement("p"); p.className = "xm-greeting"; p.textContent = "✦ Joyeuses fêtes de la part de PRINCE MOVIE ✦"; footer.insertBefore(p, footer.firstChild); }

    var t = document.createElement("button"); t.type = "button"; t.className = "xm-toggle";
    t.innerHTML = STAR + "<span></span>";
    function sync() {
      var o = body.classList.contains("xm-off"), label = o ? "Activer l’ambiance de fêtes" : "Ambiance de fêtes";
      t.setAttribute("aria-pressed", String(!o)); t.setAttribute("aria-label", o ? label : "Désactiver l’ambiance de fêtes");
      t.title = o ? label : "Désactiver l’ambiance de fêtes"; t.lastChild.textContent = o ? "Fêtes : off" : "Fêtes";
    }
    t.addEventListener("click", function () {
      var o = body.classList.toggle("xm-off");
      try { if (o) localStorage.setItem("prince:xmas-off", "1"); else localStorage.removeItem("prince:xmas-off"); } catch (e) { /* ignoré */ }
      sync(); start();
    });
    sync(); body.appendChild(t);

    // Neige douce en 3 plans + poussière dorée
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cv = document.createElement("canvas"); cv.className = "xm-fx"; cv.setAttribute("aria-hidden", "true"); body.appendChild(cv);
    var ctx = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2), w = 0, h = 0, parts = [], raf = 0;

    function sprite(r, g, bl) {
      var c = document.createElement("canvas"); c.width = c.height = 64; var x = c.getContext("2d");
      var gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(" + r + "," + g + "," + bl + ",1)"); gr.addColorStop(.35, "rgba(" + r + "," + g + "," + bl + ",.55)"); gr.addColorStop(1, "rgba(" + r + "," + g + "," + bl + ",0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
    }
    var SNOW = sprite(255, 255, 255), GOLD = sprite(255, 214, 120), VIOLET = sprite(190, 140, 255);

    function size() { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function build() {
      var k = Math.min(1, Math.max(.45, w / 1400)); parts = [];
      function add(n, f) { for (var i = 0; i < Math.round(n * k); i++) parts.push(f()); }
      add(46, function () { return { s: SNOW, x: Math.random() * w, y: Math.random() * h, r: 3 + Math.random() * 3, vy: .25 + Math.random() * .25, a: Math.random() * 6.28, o: .35 }; });   // fond
      add(30, function () { return { s: SNOW, x: Math.random() * w, y: Math.random() * h, r: 5 + Math.random() * 4, vy: .5 + Math.random() * .4, a: Math.random() * 6.28, o: .6 }; });     // milieu
      add(9, function () { return { s: SNOW, x: Math.random() * w, y: Math.random() * h, r: 12 + Math.random() * 10, vy: .9 + Math.random() * .6, a: Math.random() * 6.28, o: .22 }; });   // proche, flou
      add(26, function () { return { s: Math.random() < .75 ? GOLD : VIOLET, x: Math.random() * w, y: Math.random() * h, r: 4 + Math.random() * 9, vy: -(.08 + Math.random() * .2), a: Math.random() * 6.28, o: .5, tw: .6 + Math.random() * 1.2, dust: true }; });
    }
    function tick(ts) {
      raf = 0; if (body.classList.contains("xm-off") || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var q = parts[i]; q.a += .01; q.y += q.vy; q.x += Math.sin(q.a) * (q.dust ? .25 : .45);
        if (q.vy > 0 && q.y > h + q.r) { q.y = -q.r; q.x = Math.random() * w; }
        if (q.vy < 0 && q.y < -q.r) { q.y = h + q.r; q.x = Math.random() * w; }
        if (q.x > w + q.r) q.x = -q.r; else if (q.x < -q.r) q.x = w + q.r;
        ctx.globalAlpha = q.dust ? q.o * (.45 + .55 * Math.abs(Math.sin(ts / 1000 * q.tw + q.a))) : q.o;
        ctx.drawImage(q.s, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
      ctx.globalAlpha = 1; raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !body.classList.contains("xm-off")) raf = requestAnimationFrame(tick); }
    size(); build();
    addEventListener("resize", function () { size(); build(); });
    document.addEventListener("visibilitychange", start);
    start();
  });
})();
