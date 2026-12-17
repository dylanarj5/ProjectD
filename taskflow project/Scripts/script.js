const CLE = "taskflow-taches";


const formulaire = document.getElementById("ajout");
const champTitre = document.getElementById("titre");
const champDescription = document.getElementById("description");
const champPriorite = document.getElementById("priorite");
const messageErreur = document.getElementById("erreur");
const messageVide = document.getElementById("vide");
const liste = document.getElementById("liste");
const texteTotal = document.getElementById("total");
const texteFinies = document.getElementById("finies");
const texteAttente = document.getElementById("attente");
const boutonsFiltre = document.querySelectorAll("[data-filtre]");

let taches = [];
let filtre = "toutes";


function charger() {
    try {
        const texte = localStorage.getItem(CLE);
        const donnees = JSON.parse(texte);
        if (Array.isArray(donnees)) {
            taches = donnees;
        }
    } catch (erreur) {
        taches = [];
    }
}

function sauvegarder() {
    const texte = JSON.stringify(taches);
    localStorage.setItem(CLE, texte);
}


function creerElement(balise, texte) {
    const element = document.createElement(balise);
    element.textContent = texte;
    return element;
}

function creerBouton(texte) {
    const bouton = creerElement("button", texte);
    bouton.type = "button";
    return bouton;
}

function creerCarte(tache) {
    const carte = document.createElement("article");
    carte.classList.add("carte");
    carte.classList.add(tache.priorite);
    let etat = "En attente";
    if (tache.terminee) {
        carte.classList.add("terminee");
        etat = "Terminée";
    }
    let nomPriorite = "Moyenne";
    if (tache.priorite === "basse") {
        nomPriorite = "Basse";
    } else if (tache.priorite === "haute") {
        nomPriorite = "Haute";
    }
    const priorite = creerElement("span", "Priorité : " + nomPriorite);
    priorite.className = "priorite";
    const titre = creerElement("h3", tache.titre);
    const description = creerElement("p", tache.description);
    description.className = "texte";
    const statut = creerElement("small", etat);
    const actions = creerActions(carte, tache);
    carte.appendChild(priorite);
    carte.appendChild(titre);
    carte.appendChild(description);
    carte.appendChild(statut);
    carte.appendChild(actions);
    return carte;
}

function creerActions(carte, tache) {
    const actions = document.createElement("div");
    actions.className = "actions";
    if (tache.terminee === false) {
        const boutonTerminer = creerBouton("Terminer");
        boutonTerminer.addEventListener("click", function () {
            terminer(tache);
        });
        actions.appendChild(boutonTerminer);
    }
    const boutonModifier = creerBouton("Modifier");
    boutonModifier.addEventListener("click", function () {
        modifier(carte, tache);
    });
    const boutonSupprimer = creerBouton("Supprimer");
    boutonSupprimer.addEventListener("click", function () {
        supprimer(tache.id);
    });
    actions.appendChild(boutonModifier);
    actions.appendChild(boutonSupprimer);
    return actions;
}


function estVisible(tache) {
    if (filtre === "toutes") {
        return true;
    }
    if (filtre === "terminees") {
        return tache.terminee === true;
    }
    return tache.terminee === false;
}

function afficher() {
    liste.innerHTML = "";
    let nombreVisibles = 0;
    for (let i = 0; i < taches.length; i++) {
        if (estVisible(taches[i])) {
            const carte = creerCarte(taches[i]);
            liste.appendChild(carte);
            nombreVisibles++;
        }
    }
    if (nombreVisibles === 0) {
        messageVide.textContent = "Aucune tâche à afficher.";
    } else {
        messageVide.textContent = "";
    }
    afficherStatistiques();
}

function afficherStatistiques() {
    let finies = 0;
    for (let i = 0; i < taches.length; i++) {
        if (taches[i].terminee) {
            finies++;
        }
    }
    texteTotal.textContent = taches.length;
    texteFinies.textContent = finies;
    texteAttente.textContent = taches.length - finies;
}


function ajouter(evenement) {
    evenement.preventDefault();
    const titre = champTitre.value.trim();
    if (titre === "") {
        messageErreur.textContent = "Saisissez un titre pour ajouter la tâche.";
        champTitre.focus();
        return;
    }
    const nouvelleTache = {
        id: Date.now(),
        titre: titre,
        description: champDescription.value.trim(),
        priorite: champPriorite.value,
        terminee: false
    };
    taches.push(nouvelleTache);
    messageErreur.textContent = "";
    formulaire.reset();
    sauvegarder();
    afficher();
}

function terminer(tache) {
    tache.terminee = true;
    sauvegarder();
    afficher();
}

function supprimer(id) {
    const tachesGardees = [];
    for (let i = 0; i < taches.length; i++) {
        if (taches[i].id !== id) {
            tachesGardees.push(taches[i]);
        }
    }
    taches = tachesGardees;
    sauvegarder();
    afficher();
}

function modifier(carte, tache) {
    carte.innerHTML = "";
    const titre = document.createElement("input");
    titre.value = tache.titre;
    titre.setAttribute("aria-label", "Titre");
    const description = document.createElement("textarea");
    description.value = tache.description;
    description.setAttribute("aria-label", "Description");
    const actions = document.createElement("div");
    actions.className = "actions";
    const boutonEnregistrer = creerBouton("Enregistrer");
    boutonEnregistrer.addEventListener("click", function () {
        const nouveauTitre = titre.value.trim();

        if (nouveauTitre === "") {
            titre.focus();
            return;
        }
        tache.titre = nouveauTitre;
        tache.description = description.value.trim();
        sauvegarder();
        afficher();
    });
    const boutonAnnuler = creerBouton("Annuler");
    boutonAnnuler.addEventListener("click", afficher);

    actions.appendChild(boutonEnregistrer);
    actions.appendChild(boutonAnnuler);

    carte.appendChild(titre);
    carte.appendChild(description);
    carte.appendChild(actions);

    titre.focus();
}

function choisirFiltre(boutonClique) {
    filtre = boutonClique.dataset.filtre;

    for (let i = 0; i < boutonsFiltre.length; i++) {
        boutonsFiltre[i].classList.remove("actif");
    }

    boutonClique.classList.add("actif");
    afficher();
}

formulaire.addEventListener("submit", ajouter);

for (let i = 0; i < boutonsFiltre.length; i++) {
    boutonsFiltre[i].addEventListener("click", function () {
        choisirFiltre(boutonsFiltre[i]);
    });
}

charger();
afficher();
