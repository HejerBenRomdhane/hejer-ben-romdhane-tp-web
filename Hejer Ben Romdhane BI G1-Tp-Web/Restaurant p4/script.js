const burger = document.getElementById("burger");
const menu = document.getElementById("menu");

function basculerMenu(ouvrir) {
  const estOuvert = ouvrir ?? !menu.classList.contains("ouvert");
  menu.classList.toggle("ouvert", estOuvert);
  burger.setAttribute("aria-expanded", estOuvert);
  burger.setAttribute("aria-label", estOuvert ? "Fermer le menu" : "Ouvrir le menu");
}

burger.addEventListener("click", () => basculerMenu());

menu.querySelectorAll("a").forEach(lien =>
  lien.addEventListener("click", () => basculerMenu(false))
);

document.addEventListener("keydown", e => {
  if (e.key === "Escape") basculerMenu(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 820) basculerMenu(false);
});

const form = document.getElementById("form-resa");
const champNom = document.getElementById("nom");
const champDate = document.getElementById("date");
const champPersonnes = document.getElementById("personnes");
const messageSucces = document.getElementById("succes");

const aujourdhui = new Date();
const dateMin = aujourdhui.toISOString().split("T")[0];
champDate.min = dateMin;

function afficherErreur(champ, message) {
  const zone = document.getElementById("err-" + champ.id);
  zone.textContent = message;
  champ.classList.toggle("invalide", message !== "");
  champ.classList.toggle("valide", message === "");
  return message === "";
}

function validerNom() {
  const valeur = champNom.value.trim();
  if (valeur === "") return afficherErreur(champNom, "Saisissez votre nom.");
  if (valeur.length < 3) return afficherErreur(champNom, "Le nom doit contenir au moins 3 caractères.");
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\u0600-\u06FF' -]+$/.test(valeur))
    return afficherErreur(champNom, "Le nom ne doit contenir que des lettres.");
  return afficherErreur(champNom, "");
}

function validerDate() {
  const valeur = champDate.value;
  if (valeur === "") return afficherErreur(champDate, "Choisissez une date.");
  if (valeur < dateMin) return afficherErreur(champDate, "La date ne peut pas être dans le passé.");
  return afficherErreur(champDate, "");
}

function validerPersonnes() {
  const valeur = champPersonnes.value;
  if (valeur === "") return afficherErreur(champPersonnes, "Indiquez le nombre de personnes.");
  const n = Number(valeur);
  if (!Number.isInteger(n) || n < 1) return afficherErreur(champPersonnes, "Il faut au moins 1 personne.");
  if (n > 12) return afficherErreur(champPersonnes, "Pour plus de 12 personnes, appelez-nous au +216 71 000 000.");
  return afficherErreur(champPersonnes, "");
}

champNom.addEventListener("blur", validerNom);
champDate.addEventListener("change", validerDate);
champPersonnes.addEventListener("blur", validerPersonnes);

form.addEventListener("submit", e => {
  e.preventDefault();
  messageSucces.hidden = true;

  const resultats = [validerNom(), validerDate(), validerPersonnes()];
  if (!resultats.every(Boolean)) return;

  const dateFr = new Date(champDate.value).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  const n = Number(champPersonnes.value);

  messageSucces.textContent =
    `Merci ${champNom.value.trim()} ! Demande reçue pour ${n} personne${n > 1 ? "s" : ""} le ${dateFr}. Nous vous confirmons la table par téléphone.`;
  messageSucces.hidden = false;

  form.reset();
  [champNom, champDate, champPersonnes].forEach(c => c.classList.remove("valide", "invalide"));
});