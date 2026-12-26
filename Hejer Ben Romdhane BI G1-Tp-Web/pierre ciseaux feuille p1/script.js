var EMOJIS = { pierre: "✊", feuille: "✋", ciseaux: "✌️" };
var NOMS = ["pierre", "feuille", "ciseaux"];
var SCORE_MAX = 5;
var BAT = { pierre: "ciseaux", feuille: "pierre", ciseaux: "feuille" };

var scoreJoueur = 0;
var scoreOrdi = 0;
var numeroManche = 0;
var partieTerminee = false;
var minuteur = null;

var elScoreJoueur = document.getElementById("score-joueur");
var elScoreOrdi = document.getElementById("score-ordi");
var elChoixJoueur = document.getElementById("choix-joueur");
var elChoixOrdi = document.getElementById("choix-ordi");
var elResultat = document.getElementById("resultat");
var elHistorique = document.getElementById("liste-historique");
var boutonsChoix = document.querySelectorAll(".btn-choix");
var btnReset = document.getElementById("btn-reset");

function choixOrdinateur() {
  return NOMS[Math.floor(Math.random() * NOMS.length)];
}

function determinerResultat(joueur, ordi) {
  if (joueur === ordi) return "egalite";
  return BAT[joueur] === ordi ? "gagne" : "perdu";
}

function animerScore(element) {
  element.classList.remove("pop");
  void element.offsetWidth;
  element.classList.add("pop");
}

function activerBoutons(etat) {
  boutonsChoix.forEach(function (btn) { btn.disabled = !etat; });
}

function ajouterHistorique(joueur, ordi, resultat) {
  var vide = elHistorique.querySelector(".vide");
  if (vide) vide.remove();

  var texte = { gagne: "Gagné ✅", perdu: "Perdu ❌", egalite: "Égalité 🤝" };
  var li = document.createElement("li");
  li.classList.add(resultat);
  li.textContent = "Manche " + numeroManche + " : " + EMOJIS[joueur] + " " + joueur +
    " contre " + EMOJIS[ordi] + " " + ordi + " → " + texte[resultat];
  elHistorique.insertBefore(li, elHistorique.firstChild);
}

function terminerPartie() {
  partieTerminee = true;
  activerBoutons(false);
  btnReset.classList.add("pulse");

  if (scoreJoueur > scoreOrdi) {
    elResultat.textContent = "🏆 Bravo, vous remportez la partie !";
    elResultat.className = "resultat gagne";
  } else {
    elResultat.textContent = "💻 L'ordinateur remporte la partie...";
    elResultat.className = "resultat perdu";
  }
}

function jouer(choixJoueur) {
  if (partieTerminee) return;

  var choixOrdi = choixOrdinateur();
  var resultat = determinerResultat(choixJoueur, choixOrdi);
  numeroManche++;

  elChoixJoueur.textContent = "✊";
  elChoixOrdi.textContent = "✊";
  elChoixJoueur.classList.remove("secoue");
  elChoixOrdi.classList.remove("secoue");
  void elChoixJoueur.offsetWidth;
  elChoixJoueur.classList.add("secoue");
  elChoixOrdi.classList.add("secoue");

  activerBoutons(false);

  minuteur = setTimeout(function () {
    elChoixJoueur.textContent = EMOJIS[choixJoueur];
    elChoixOrdi.textContent = EMOJIS[choixOrdi];

    if (resultat === "gagne") {
      scoreJoueur++;
      elScoreJoueur.textContent = scoreJoueur;
      animerScore(elScoreJoueur);
      elResultat.textContent = "🎉 Vous avez gagné cette manche !";
    } else if (resultat === "perdu") {
      scoreOrdi++;
      elScoreOrdi.textContent = scoreOrdi;
      animerScore(elScoreOrdi);
      elResultat.textContent = "😢 Vous avez perdu cette manche...";
    } else {
      elResultat.textContent = "🤝 Égalité !";
    }
    elResultat.className = "resultat " + resultat;

    ajouterHistorique(choixJoueur, choixOrdi, resultat);

    if (scoreJoueur === SCORE_MAX || scoreOrdi === SCORE_MAX) {
      terminerPartie();
    } else {
      activerBoutons(true);
    }
  }, 600);
}

function reinitialiser() {
  clearTimeout(minuteur);
  scoreJoueur = 0;
  scoreOrdi = 0;
  numeroManche = 0;
  partieTerminee = false;

  elScoreJoueur.textContent = "0";
  elScoreOrdi.textContent = "0";
  elChoixJoueur.textContent = "❔";
  elChoixOrdi.textContent = "❔";
  elResultat.textContent = "Faites votre choix !";
  elResultat.className = "resultat";
  elHistorique.innerHTML = '<li class="vide">Aucune manche jouée pour le moment.</li>';

  activerBoutons(true);
  btnReset.classList.remove("pulse");
}

boutonsChoix.forEach(function (btn) {
  btn.addEventListener("click", function () {
    jouer(btn.dataset.choix);
  });
});

btnReset.addEventListener("click", reinitialiser);