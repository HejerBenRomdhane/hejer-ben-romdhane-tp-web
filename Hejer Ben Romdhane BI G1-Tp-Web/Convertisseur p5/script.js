const TAUX_DEVISES = {
  TND: 1,
  EUR: 3.35,
  USD: 2.95,
  GBP: 3.85
};

const CATEGORIES = {
  longueur: {
    nom: "Longueur",
    unites: {
      mm: { nom: "Millimètre (mm)", sym: "mm", facteur: 0.001 },
      cm: { nom: "Centimètre (cm)", sym: "cm", facteur: 0.01 },
      m: { nom: "Mètre (m)", sym: "m", facteur: 1 },
      km: { nom: "Kilomètre (km)", sym: "km", facteur: 1000 },
      in: { nom: "Pouce (in)", sym: "in", facteur: 0.0254 },
      ft: { nom: "Pied (ft)", sym: "ft", facteur: 0.3048 },
      mi: { nom: "Mile (mi)", sym: "mi", facteur: 1609.344 }
    }
  },
  masse: {
    nom: "Masse",
    unites: {
      mg: { nom: "Milligramme (mg)", sym: "mg", facteur: 0.000001 },
      g: { nom: "Gramme (g)", sym: "g", facteur: 0.001 },
      kg: { nom: "Kilogramme (kg)", sym: "kg", facteur: 1 },
      t: { nom: "Tonne (t)", sym: "t", facteur: 1000 },
      oz: { nom: "Once (oz)", sym: "oz", facteur: 0.028349523125 },
      lb: { nom: "Livre (lb)", sym: "lb", facteur: 0.45359237 }
    }
  },
  temperature: {
    nom: "Température",
    unites: {
      C: { nom: "Celsius (°C)", sym: "°C", versCelsius: v => v, depuisCelsius: v => v },
      F: { nom: "Fahrenheit (°F)", sym: "°F", versCelsius: v => (v - 32) * 5 / 9, depuisCelsius: v => v * 9 / 5 + 32 },
      K: { nom: "Kelvin (K)", sym: "K", versCelsius: v => v - 273.15, depuisCelsius: v => v + 273.15 }
    }
  },
  devises: {
    nom: "Devises",
    unites: {
      TND: { nom: "Dinar tunisien (TND)", sym: "TND", facteur: TAUX_DEVISES.TND },
      EUR: { nom: "Euro (EUR)", sym: "EUR", facteur: TAUX_DEVISES.EUR },
      USD: { nom: "Dollar américain (USD)", sym: "USD", facteur: TAUX_DEVISES.USD },
      GBP: { nom: "Livre sterling (GBP)", sym: "GBP", facteur: TAUX_DEVISES.GBP }
    }
  }
};

const ZERO_ABSOLU = -273.15;

const champValeur = document.getElementById("valeur");
const selectDe = document.getElementById("de");
const selectVers = document.getElementById("vers");
const boutonInverser = document.getElementById("inverser");
const zoneOnglets = document.getElementById("onglets");
const zoneErreur = document.getElementById("erreur");
const zoneResultat = document.getElementById("resultat");
const zoneDetail = document.getElementById("detail");
const zoneNote = document.getElementById("note");

let categorieCourante = "longueur";
let champTouche = false;

function formaterNombre(n) {
  const propre = Number(n.toPrecision(12));
  if (propre === 0) return "0";
  const absolu = Math.abs(propre);
  if (absolu >= 1e15 || absolu < 1e-6) {
    return propre.toExponential(4).replace(".", ",").replace("e", " × 10^").replace("+", "");
  }
  return propre.toLocaleString("fr-FR", { maximumFractionDigits: 6 });
}

function lireValeur(texte) {
  const nettoye = texte.trim().replace(/\s/g, "").replace(",", ".");
  if (nettoye === "") return { erreur: "Saisissez une valeur à convertir." };
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(nettoye)) {
    return { erreur: "La valeur doit être un nombre (exemple : 12,5)." };
  }
  return { nombre: Number(nettoye) };
}

function convertir(nombre, categorie, codeDe, codeVers) {
  const unites = CATEGORIES[categorie].unites;
  const de = unites[codeDe];
  const vers = unites[codeVers];

  if (categorie === "temperature") {
    const celsius = de.versCelsius(nombre);
    if (celsius < ZERO_ABSOLU - 1e-9) {
      return { erreur: "Cette température est inférieure au zéro absolu." };
    }
    return { resultat: vers.depuisCelsius(celsius) };
  }

  const enBase = nombre * de.facteur;
  return { resultat: enBase / vers.facteur };
}

function remplirSelects() {
  const unites = CATEGORIES[categorieCourante].unites;
  const codes = Object.keys(unites);
  const options = codes.map(code => `<option value="${code}">${unites[code].nom}</option>`).join("");
  selectDe.innerHTML = options;
  selectVers.innerHTML = options;
  selectDe.value = codes[0];
  selectVers.value = codes[1];
}

function creerOnglets() {
  zoneOnglets.innerHTML = "";
  Object.keys(CATEGORIES).forEach(cle => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "onglet" + (cle === categorieCourante ? " actif" : "");
    bouton.textContent = CATEGORIES[cle].nom;
    bouton.setAttribute("role", "tab");
    bouton.setAttribute("aria-selected", cle === categorieCourante);
    bouton.addEventListener("click", () => changerCategorie(cle));
    zoneOnglets.appendChild(bouton);
  });
}

function changerCategorie(cle) {
  categorieCourante = cle;
  creerOnglets();
  remplirSelects();
  zoneNote.hidden = cle !== "devises";
  mettreAJour();
}

function afficherVide(message) {
  zoneResultat.textContent = message;
  zoneResultat.classList.add("vide");
  zoneDetail.textContent = "";
}

function mettreAJour() {
  const lecture = lireValeur(champValeur.value);

  if (lecture.erreur) {
    if (champTouche) {
      zoneErreur.textContent = lecture.erreur;
      champValeur.classList.add("invalide");
    } else {
      zoneErreur.textContent = "";
      champValeur.classList.remove("invalide");
    }
    afficherVide("Saisissez une valeur pour voir le résultat.");
    return;
  }

  const calcul = convertir(lecture.nombre, categorieCourante, selectDe.value, selectVers.value);

  if (calcul.erreur) {
    zoneErreur.textContent = calcul.erreur;
    champValeur.classList.add("invalide");
    afficherVide("Aucun résultat.");
    return;
  }

  zoneErreur.textContent = "";
  champValeur.classList.remove("invalide");

  const unites = CATEGORIES[categorieCourante].unites;
  const symDe = unites[selectDe.value].sym;
  const symVers = unites[selectVers.value].sym;

  zoneResultat.classList.remove("vide");
  zoneResultat.textContent = `${formaterNombre(calcul.resultat)} ${symVers}`;
  zoneDetail.textContent = `${formaterNombre(lecture.nombre)} ${symDe} = ${formaterNombre(calcul.resultat)} ${symVers}`;
}

function inverserUnites() {
  const temporaire = selectDe.value;
  selectDe.value = selectVers.value;
  selectVers.value = temporaire;
  mettreAJour();
}

champValeur.addEventListener("input", () => {
  champTouche = true;
  mettreAJour();
});
selectDe.addEventListener("change", mettreAJour);
selectVers.addEventListener("change", mettreAJour);
boutonInverser.addEventListener("click", inverserUnites);
document.getElementById("form").addEventListener("submit", e => e.preventDefault());

creerOnglets();
remplirSelects();
mettreAJour();