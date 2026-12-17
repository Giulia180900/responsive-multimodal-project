/* 
   INDICE
   1. Menu a tendina dell'header (mobile)
   2. Regole di validazione
   3. Esito della validazione sotto ai campi
   4. Modalità di ritiro e riepilogo
   5. Sintesi vocale (leggi riepilogo ed esito)
   6. Dettatura vocale (riconoscimento)
   7. Invio del form
*/

/* 1. MENU A TENDINA DELL'HEADER */

// Apre/chiude il menu (classe .open) e aggiorna aria-expanded per gli screen reader
const toggle = document.querySelector(".menu-toggle");
toggle.addEventListener("click", function () {
  const aperto = document.querySelector(".header").classList.toggle("open");
  toggle.setAttribute("aria-expanded", aperto);
});

/* 2. REGOLE DI VALIDAZIONE FORM
   Ogni funzione restituisce "" se il valore è corretto,
   altrimenti il messaggio d'errore da mostrare. */

// Nome: non vuoto, senza titoli (Prof., Dott.) e con almeno due parole
function controllaNome(valore) {
  valore = valore.trim();
  if (valore === "") return "Inserisci nome e cognome.";
  if (/\b(prof|dott|dr|ing|avv|sig)\b\.?/i.test(valore)) {
    return "Non inserire prefissi o titoli (es. Prof., Dott.).";
  }
  if (valore.split(/\s+/).length < 2)
    return "Inserisci sia il nome sia il cognome.";
  return "";
}

// Email: formato nome@dominio.estensione
function controllaEmail(valore) {
  if (valore === "") return "Inserisci un'email valida.";
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(valore.trim())) {
    return "Formato email non valido (es. nome@dominio.it).";
  }
  return "";
}

// Telefono: almeno 7 cifre (spazi e simboli ignorati)
function controllaTelefono(valore) {
  const cifre = valore.replace(/\D/g, "");
  if (cifre.length < 7) return "Inserisci un recapito telefonico valido.";
  return "";
}

/* 3. ESITO DELLA VALIDAZIONE */

// Scrive il messaggio sotto al campo (<p id="err-...">) e colora il bordo
function mostraEsito(input, messaggio) {
  const errore = document.getElementById("err-" + input.id);
  errore.textContent = messaggio;
  input.classList.toggle("invalid", messaggio !== "");
  input.classList.toggle("valid", messaggio === "");
}

// Collega ogni campo alla sua regola; il filtro ignora i campi assenti dalla pagina
const campi = [
  { input: document.getElementById("nome"), regola: controllaNome },
  { input: document.getElementById("email"), regola: controllaEmail },
  { input: document.getElementById("telefono"), regola: controllaTelefono },
].filter(function (campo) {
  return campo.input;
});

// Un campo viene controllato solo dopo che l'utente ci è passato (blur); da lì in poi a ogni tasto. Così la pagina non si apre con errori.
campi.forEach(function (campo) {
  let toccato = false;
  const verifica = function () {
    mostraEsito(campo.input, campo.regola(campo.input.value));
  };
  campo.input.addEventListener("blur", function () {
    toccato = true;
    verifica();
  });
  campo.input.addEventListener("input", function () {
    if (toccato) verifica();
  });
});

/* 4. MODALITÀ DI RITIRO E RIEPILOGO */

const modalita = document.getElementById("modalita");
const modalitaToggle = modalita.querySelector(".modes-toggle");

// Scrive sul bottone della tendina (mobile) la modalità scelta
function aggiornaToggle() {
  modalitaToggle.textContent = modalita.querySelector("input:checked").value;
}
aggiornaToggle();

// Quando cambia la modalità si aggiornano modalità e tempi nel riepilogo
document.querySelectorAll("#modalita input").forEach(function (radio) {
  radio.addEventListener("change", function () {
    document.getElementById("r-modalita").textContent = radio.value;
    document.getElementById("r-tempi").textContent = radio.dataset.tempi;
    aggiornaToggle();
  });
});

// Chiude la tendina delle modalità (mobile)
function chiudiModalita() {
  modalita.classList.remove("open");
  modalitaToggle.setAttribute("aria-expanded", "false");
}

// Apre/chiude la tendina; stopPropagation evita che il clic la richiuda subito
modalitaToggle.addEventListener("click", function (evento) {
  evento.stopPropagation();
  const aperto = modalita.classList.toggle("open");
  modalitaToggle.setAttribute("aria-expanded", aperto);
});

// Un clic ovunque (anche su una voce) chiude la tendina
document.addEventListener("click", chiudiModalita);

/* 5. SINTESI VOCALE */

// Legge un testo ad alta voce. Se si passa un bottone, questo prende la classe .attivo e aria-pressed finché la lettura è in corso.
function parla(testo, bottone) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const m = new SpeechSynthesisUtterance(testo);
  m.lang = "it-IT";
  if (bottone) {
    m.onstart = () => {
      bottone.classList.add("attivo");
      bottone.setAttribute("aria-pressed", "true");
    };
    m.onend = m.onerror = () => {
      bottone.classList.remove("attivo");
      bottone.setAttribute("aria-pressed", "false");
    };
  }
  speechSynthesis.speak(m);
}

// Bottone "Leggi riepilogo": legge modalità, tempi, spedizione e durata. Se è già in lettura, un secondo clic la ferma. Senza sintesi vocale il bottone viene tolto.
const leggi = document.getElementById("leggi");
if (!("speechSynthesis" in window)) {
  leggi.remove();
} else {
  leggi.addEventListener("click", function () {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      return;
    }
    // legge il testo attuale di un elemento (si aggiorna da solo se cambia)
    const t = (id) => document.getElementById(id).textContent.trim();
    parla(
      "Riepilogo. Modalità: " +
        t("r-modalita") +
        ". Tempi di arrivo: " +
        t("r-tempi") +
        ". Spedizione: " +
        t("r-spedizione") +
        ". Durata del prestito: " +
        t("r-durata") +
        ".",
      leggi,
    );
  });
}

/* 6. DETTATURA VOCALE */

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

// Sistema il testo riconosciuto in base al tipo di campo: email ("chiocciola" -> @, "punto" -> .) e telefono ("più" -> +)
function normalizza(tipo, t) {
  if (tipo === "email")
    return t
      .toLowerCase()
      .replace(/\s*chiocciola\s*/g, "@")
      .replace(/\s*punto\s*/g, ".")
      .replace(/\s+/g, "");
  if (tipo === "tel") return t.replace(/più/gi, "+").replace(/[^\d+ ]/g, "");
  return t;
}

// Ogni microfono detta nel campo indicato da data-target. Senza riconoscimento vocale il bottone viene disattivato.
document.querySelectorAll(".mic").forEach(function (btn) {
  if (!SR) {
    btn.disabled = true;
    btn.title = "Dettatura vocale non supportata da questo browser";
    return;
  }

  const input = document.getElementById(btn.dataset.target);
  btn.addEventListener("click", function () {
    const rec = new SR();
    rec.lang = "it-IT";
    rec.onstart = () => {
      btn.classList.add("ascolto");
      btn.setAttribute("aria-pressed", "true");
    };
    rec.onend = () => {
      btn.classList.remove("ascolto");
      btn.setAttribute("aria-pressed", "false");
    };
    rec.onresult = (e) => {
      input.value = normalizza(input.type, e.results[0][0].transcript);
      // simula l'uscita dal campo, così la validazione parte subito
      input.dispatchEvent(new Event("blur"));
    };
    rec.start();
  });
});

/* 7. INVIO DEL FORM */

// Al submit: controlla tutti i campi e il regolamento, mostra la conferma e, se è tutto corretto, la legge anche a voce
document
  .getElementById("form-richiesta")
  .addEventListener("submit", function (evento) {
    evento.preventDefault();

    let tuttoOk = true;
    campi.forEach(function (campo) {
      const messaggio = campo.regola(campo.input.value);
      mostraEsito(campo.input, messaggio);
      if (messaggio !== "") tuttoOk = false;
    });

    const regolamento = document.getElementById("regolamento");
    const erroreRegolamento = document.getElementById("err-regolamento");
    if (!regolamento.checked) {
      erroreRegolamento.textContent =
        "Conferma di aver letto il regolamento per procedere.";
      tuttoOk = false;
    } else {
      erroreRegolamento.textContent = "";
    }

    document.getElementById("successo").hidden = !tuttoOk;
    if (tuttoOk)
      parla(
        "Richiesta inviata. Riceverai un'email quando il volume sarà disponibile.",
      );
  });
