/* 
   INDICE
   1. Menu a tendina dell'header (mobile)
   2. Ricerca vocale (Web Speech API)
   3. Slider delle card con i pallini (telefono piccolo)
*/

/* 1. MENU A TENDINA DELL'HEADER */

// Apre/chiude il menu (classe .open) e aggiorna aria-expanded per gli screen reader
const toggle = document.querySelector(".menu-toggle");
toggle.addEventListener("click", function () {
  const aperto = document.querySelector(".header").classList.toggle("open");
  toggle.setAttribute("aria-expanded", aperto);
});

/* 2. RICERCA VOCALE */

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
        campo.value = e.results[0][0].transcript; // Il microfono mette il testo detto nel campo di ricerca.
        campo.focus();
      };
      rec.start();
    });
}

/* 3. SLIDER DELLE CARD */

const slider = document.querySelector(".card-component");
const cards = slider.querySelectorAll(".card");

// Contenitore dei pallini, inserito sotto lo slider (il CSS lo mostra solo a <=500px)
const dots = document.createElement("div");
dots.className = "card-dots";

// Un pallino per ogni card: al clic scorre fino a quella card
cards.forEach(function (card) {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.addEventListener("click", function () {
    card.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
  });
  dots.appendChild(dot);
});

slider.after(dots);

// Evidenzia il pallino della card visibile in base alla posizione di scorrimento
function aggiornaPallini() {
  const indice = Math.round(slider.scrollLeft / slider.clientWidth);
  Array.from(dots.children).forEach(function (dot, i) {
    dot.classList.toggle("current", i === indice);
  });
}

slider.addEventListener("scroll", aggiornaPallini);
aggiornaPallini();
