/* 
   INDICE
   1. Riferimenti agli elementi della pagina
   2. Menu a tendina dell'header (mobile)
   3. Ordinamento dei risultati
   4. Riquadri Filtri e Ordina (mobile)
   5. Bottoni Salva e Cita
   6. Sede di riferimento e geolocalizzazione
   7. Ricerca vocale (Web Speech API)
*/

/* 1. RIFERIMENTI AGLI ELEMENTI */
const grid = document.querySelector(".grid");
const resultsHeader = document.querySelector(".results-header");
const filtersPanel = document.querySelector(".grid > aside:first-child");
const filtersBtn = document.querySelector(".filters-btn");
const sortBtn = document.querySelector(".sort-btn");
const sortMenu = document.querySelector(".sort-menu");
const select = document.querySelector(".results-header select");
const finestra = document.getElementById("finestra-citazione");
const testo = document.getElementById("testo-citazione");

/* 2. MENU A TENDINA DELL'HEADER */

// Apre/chiude il menu (classe .open) e aggiorna aria-expanded per gli screen reader
const toggle = document.querySelector(".menu-toggle");
toggle.addEventListener("click", function () {
  const aperto = document.querySelector(".header").classList.toggle("open");
  toggle.setAttribute("aria-expanded", aperto);
});

/* 3. ORDINAMENTO DEI RISULTATI */

const risultati = document.querySelector(".results");
// Elenco delle schede nell'ordine originale (= ordine di rilevanza)
const schede = Array.from(risultati.querySelectorAll(".card"));

// Riordina le schede in base alla voce scelta:
// 0 rilevanza, 1 più recenti, 2 più antichi, 3 autore A-Z.
// Legge data-anno e data-autore scritti nell'HTML di ogni scheda.
function ordina(i) {
  const copia = schede.slice();
  if (i === 1) copia.sort((a, b) => b.dataset.anno - a.dataset.anno);
  if (i === 2) copia.sort((a, b) => a.dataset.anno - b.dataset.anno);
  if (i === 3)
    copia.sort((a, b) =>
      a.dataset.autore.localeCompare(b.dataset.autore, "it"),
    );

  copia.forEach(function (c) {
    risultati.appendChild(c);
  });
}

// Select nativo (desktop e tablet)
select.addEventListener("change", function () {
  ordina(select.selectedIndex);
});

/* 4. RIQUADRI FILTRI E ORDINA (MOBILE) */

// Chiude entrambi i riquadri a comparsa
function closeAll() {
  grid.classList.remove("filters-open");
  sortMenu.classList.remove("open");
}

// Evidenzia nel riquadro la voce di ordinamento attualmente scelta
function evidenziaScelta() {
  sortMenu.querySelectorAll("button").forEach(function (voce, i) {
    voce.classList.toggle("current", i === select.selectedIndex);
  });
}

// Crea le voci del riquadro Ordina copiandole dal select nativo
Array.from(select.options).forEach(function (option, i) {
  const voce = document.createElement("button");
  voce.type = "button";
  voce.textContent = option.textContent;
  voce.addEventListener("click", function () {
    select.selectedIndex = i;
    ordina(i);
    evidenziaScelta();
    closeAll();
  });
  sortMenu.appendChild(voce);
});
evidenziaScelta();

// Bottone Filtri: apre il riquadro subito sotto la barra dei risultati
filtersBtn.addEventListener("click", function () {
  const opening = !grid.classList.contains("filters-open");
  closeAll();
  if (opening) {
    filtersPanel.style.top =
      resultsHeader.offsetTop + resultsHeader.offsetHeight + "px";
    grid.classList.add("filters-open");
  }
});

// Bottone Ordina: apre/chiude il riquadro dell'ordinamento
sortBtn.addEventListener("click", function () {
  const opening = !sortMenu.classList.contains("open");
  closeAll();
  if (opening) sortMenu.classList.add("open");
});

/* 5. BOTTONI SALVA E CITA */

// Salva: alterna il testo Salva / Salvato e la classe .saved
document.querySelectorAll(".save").forEach(function (bottone) {
  bottone.addEventListener("click", function () {
    bottone.classList.toggle("saved");
    bottone.textContent = bottone.classList.contains("saved")
      ? "Salvato"
      : "Salva";
  });
});

// Cita: mostra nella finestra la citazione scritta in data-citazione
document.querySelectorAll(".cite").forEach(function (bottone) {
  bottone.addEventListener("click", function () {
    testo.textContent = bottone.dataset.citazione;
    finestra.showModal(); // <dialog> gestisce da solo sfondo e tasto Esc
  });
});

document.getElementById("chiudi").addEventListener("click", function () {
  finestra.close();
});

// Copia la citazione negli appunti e chiude la finestra
document.getElementById("copia").addEventListener("click", function () {
  navigator.clipboard.writeText(testo.textContent);
  finestra.close();
});

/* 6. SEDE DI RIFERIMENTO E GEOLOCALIZZAZIONE */

// Sedi disponibili con le coordinate usate per trovare la più vicina
const SEDI = {
  bologna: {
    nome: "Bologna",
    biblioteca: "Bibl. Umanistica Centrale",
    lat: 44.4949,
    lon: 11.3426,
  },
  milano: {
    nome: "Milano",
    biblioteca: "Bibl. Braidense",
    lat: 45.4642,
    lon: 9.19,
  },
  firenze: {
    nome: "Firenze",
    biblioteca: "Bibl. Nazionale Centrale",
    lat: 43.7696,
    lon: 11.2558,
  },
  roma: {
    nome: "Roma",
    biblioteca: "Bibl. Nazionale Centrale",
    lat: 41.9028,
    lon: 12.4964,
  },
};

const geoCitta = document.getElementById("geo-citta");
const geoNote = document.getElementById("geo-note");
const geoSelect = document.getElementById("geo-select");
const geoLocate = document.getElementById("geo-locate");

// Applica una sede: aggiorna la fascia in alto e tutti i testi
// marcati con .sede-nome (filtro "In sede" e stato delle schede)
function impostaSede(chiave) {
  const sede = SEDI[chiave];
  document.querySelectorAll(".sede-nome").forEach(function (el) {
    el.textContent = sede.nome;
  });
  geoSelect.value = chiave;
  geoCitta.textContent = sede.nome;
  geoNote.textContent = "· " + sede.biblioteca;
}

// Scelta manuale dal menu (disponibile su tutte le piattaforme)
geoSelect.addEventListener("change", function () {
  impostaSede(geoSelect.value);
});

// "Usa la mia posizione" (visibile solo su mobile): sceglie la sede più vicina
geoLocate.addEventListener("click", function () {
  if (!navigator.geolocation) {
    geoNote.textContent = "· Geolocalizzazione non supportata";
    return;
  }
  geoNote.textContent = "· Rilevo la posizione…";
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      // distanza approssimata
      let migliore = null;
      let minimo = Infinity;
      Object.keys(SEDI).forEach(function (chiave) {
        const dLat = SEDI[chiave].lat - pos.coords.latitude;
        const dLon =
          (SEDI[chiave].lon - pos.coords.longitude) *
          Math.cos((pos.coords.latitude * Math.PI) / 180);
        const d = dLat * dLat + dLon * dLon;
        if (d < minimo) {
          minimo = d;
          migliore = chiave;
        }
      });
      impostaSede(migliore);
    },
    function () {
      impostaSede(geoSelect.value);
      geoNote.textContent =
        "· Posizione non disponibile, scegli la sede dal menu";
    },
  );
});

/* 7. RICERCA VOCALE (Web Speech API) */

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = document.querySelector(".search-bar .mic");
const campo = document.querySelector(".search-bar input");

if (mic) {
  if (!SR)
    mic.remove(); // Se il browser non supporta il riconoscimento, il bottone viene tolto.
  else
    mic.addEventListener("click", function () {
      const rec = new SR();
      rec.lang = "it-IT";
      rec.onstart = () => mic.classList.add("ascolto");
      rec.onend = () => mic.classList.remove("ascolto");
      rec.onresult = (e) => {
        campo.value = e.results[0][0].transcript; // Il microfono dà il testo detto al campo di ricerca.
        campo.focus();
      };
      rec.start();
    });
}
