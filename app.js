// =====================================================================
//  PROGRAMM der App „IGT: Lernstoff“
//  Liest die Inhaltsliste (inhalte.js) und baut daraus die Knöpfe.
//  Welche Seite gerade zu sehen ist, steht in der Adresse nach dem #:
//    #/                       → Fächer
//    #/ait                    → Lehrjahre von AIT
//    #/ait/jg3                → Themen im 3. Lehrjahr
//    #/ait/jg3/waermepumpe    → Blätter und Selbstcheck
// =====================================================================
(function () {
  "use strict";

  var haupt = document.getElementById("haupt");
  var titel = document.getElementById("titel");
  var zurueck = document.getElementById("zurueck");

  // Farbstreifen links am Knopf: der Reihe nach die Leitungs-Kennfarben
  // (KW grün, WW orange, Z violett, VL rot, RL blau, G gelb, ABL braun, AL olivgrün)
  var KENNFARBEN = ["#2e9b4f", "#e07a1f", "#7b4bb0", "#c8322b", "#2f6fc0", "#e8c21a", "#8a5a2b", "#6b7a2a"];

  // Einen großen Knopf bauen (eigentlich ein Link, darum <a>)
  function knopf(name, info, ziel, nr) {
    var a = document.createElement("a");
    a.className = "knopf";
    a.href = ziel;
    var streifen = document.createElement("span");
    streifen.className = "knopf-streifen";
    streifen.style.background = KENNFARBEN[nr % KENNFARBEN.length];
    a.appendChild(streifen);
    var text = document.createElement("span");
    text.className = "knopf-text";
    var gross = document.createElement("span");
    gross.className = "knopf-name";
    gross.textContent = name;
    text.appendChild(gross);
    if (info) {
      var klein = document.createElement("span");
      klein.className = "knopf-info";
      klein.textContent = info;
      text.appendChild(klein);
    }
    a.appendChild(text);
    return a;
  }

  function suche(liste, id) {
    if (!liste || !id) return null;
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }

  function zeichnen() {
    // Adresse zerlegen: "#/ait/jg3" → ["ait", "jg3"]
    var teile = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    var fach = suche(INHALTE.faecher, teile[0]);
    var jahr = fach && suche(fach.lehrjahre, teile[1]);
    var thema = jahr && suche(jahr.themen, teile[2]);

    var ueberschrift, zurueckZiel, knoepfe = [];

    if (thema) {
      ueberschrift = thema.name;
      zurueckZiel = "#/" + fach.id + "/" + jahr.id;
      thema.teile.forEach(function (t, i) { knoepfe.push(knopf(t.name, t.info, t.datei, i)); });
    } else if (jahr) {
      ueberschrift = fach.name + " · " + jahr.name;
      zurueckZiel = "#/" + fach.id;
      jahr.themen.forEach(function (t, i) { knoepfe.push(knopf(t.name, t.info, "#/" + fach.id + "/" + jahr.id + "/" + t.id, i)); });
    } else if (fach) {
      ueberschrift = fach.name;
      zurueckZiel = "#/";
      fach.lehrjahre.forEach(function (j, i) { knoepfe.push(knopf(j.name, null, "#/" + fach.id + "/" + j.id, i)); });
    } else {
      ueberschrift = "IGT: Lernstoff";
      zurueckZiel = null;
      INHALTE.faecher.forEach(function (f, i) { knoepfe.push(knopf(f.name, f.info, "#/" + f.id, i + 4)); });   // Fächer starten mit Blau
    }

    // Auf der Startseite steht der Name im Logo-Stil: „IGT_“ klein, „Lernstoff“ groß
    if (zurueckZiel) {
      titel.textContent = ueberschrift;
    } else {
      titel.innerHTML = '<span class="logo-klein">IGT_</span>Lernstoff';
    }
    titel.classList.toggle("logo", !zurueckZiel);
    document.title = zurueckZiel ? ueberschrift + " – IGT: Lernstoff" : "IGT: Lernstoff";
    if (zurueckZiel) { zurueck.href = zurueckZiel; zurueck.hidden = false; } else { zurueck.hidden = true; }

    haupt.innerHTML = "";
    if (!zurueckZiel) {
      var gruss = document.createElement("p");
      gruss.className = "gruss";
      gruss.textContent = "Was lernst du heute?";
      haupt.appendChild(gruss);
      var hallo = document.createElement("p");
      hallo.className = "hinweis";
      hallo.textContent = "Wähle dein Fach.";
      haupt.appendChild(hallo);
    }
    var liste = document.createElement("nav");
    liste.className = "knopf-liste";
    knoepfe.forEach(function (k) { liste.appendChild(k); });
    haupt.appendChild(liste);
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", zeichnen);
  zeichnen();

  // Offline-Speicher einschalten (geht nur über http/https, nicht als Datei)
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Gab es schon eine alte Fassung? Nur dann ist ein Wechsel ein echtes Update (nicht der erste Besuch).
    var hatteAlte = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      // Beim Zurückholen der App (sie war im Hintergrund) nach einer neuen Fassung fragen
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") reg.update().catch(function () {});
      });
    }).catch(function () { /* ohne Offline geht es auch */ });

    // Neue Fassung ist fertig geladen → Hinweis unten anzeigen, Tippen lädt neu
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hatteAlte || document.getElementById("update-hinweis")) return;
      var k = document.createElement("button");
      k.type = "button"; k.id = "update-hinweis"; k.className = "update-hinweis";
      k.textContent = "Neue Version da – tippen zum Laden";
      k.addEventListener("click", function () { location.reload(); });
      document.body.appendChild(k);
    });
  }
})();
