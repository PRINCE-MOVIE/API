/* PRINCE MOVIE — formulaire de contact : prépare un e-mail (aucun serveur nécessaire). L'adresse se règle dans config.js (CONTACT_EMAIL). */
(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;
  var subject = document.getElementById("c-subject");
  var titleBox = document.getElementById("c-title-box");
  var note = document.getElementById("c-note");
  var to = (typeof CONFIG !== "undefined" && CONFIG.CONTACT_EMAIL) || "";

  var preset = new URLSearchParams(location.search).get("sujet");
  if (preset) for (var i = 0; i < subject.options.length; i++) if (subject.options[i].value === preset) subject.selectedIndex = i;
  function sync() { titleBox.hidden = subject.value !== "Demande de film ou série"; }
  subject.addEventListener("change", sync); sync();

  function say(text, bad) { note.hidden = false; note.textContent = text; note.classList.toggle("is-bad", Boolean(bad)); }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("c-name").value.trim();
    var email = document.getElementById("c-email").value.trim();
    var msg = document.getElementById("c-msg").value.trim();
    var title = document.getElementById("c-title").value.trim();
    if (!to) { say("Le formulaire n’est pas encore activé sur ce site. Réessayez plus tard.", true); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say("Indiquez une adresse e-mail valide pour que nous puissions vous répondre.", true); return; }
    if (msg.length < 5) { say("Écrivez votre message avant d’envoyer.", true); return; }
    var lines = [];
    if (title && !titleBox.hidden) lines.push("Titre demandé : " + title);
    lines.push("", msg, "", "— " + (name || "Visiteur") + " (" + email + ")");
    location.href = "mailto:" + encodeURIComponent(to).replace(/%40/g, "@") + "?subject=" + encodeURIComponent("[PRINCE MOVIE] " + subject.value) + "&body=" + encodeURIComponent(lines.join("\n"));
    say("Votre application de messagerie s’ouvre : il ne reste qu’à envoyer le message.");
  });
})();
