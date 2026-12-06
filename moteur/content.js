console.log(`DCSS Traducteur chargé !
            ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠸⣆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⢳⣄⡙⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⢿⣿⠈⢿⣿⣷⣤⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠘⣿⣶⣶⣽⣿⣿⣿⣿⣶⣄⡀⢀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⢀⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⢀⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⡀⠀⢠⠄⠀⠀⠀⠀⠀⠀⠀
⠀⢸⣿⣿⠿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣇⠀⣿⡄⠀⠀⠀⠀⠀⠀⠀
⠀⠀⣿⣿⣀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠘⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⡀⠀⠀⠀⠀⠀⠀
⠀⠈⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⡀⠀⠀⠀⠀
⠀⠀⠀⠀⠈⠛⠿⠛⠛⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣄⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡆⢰
⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠃⢸
⠀⠀⠀⠀⠀⠀⠀⠀⢠⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣄⠘
⠀⠀⠀⠀⠀⠀⠀⠀⢸⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣧
⠀⠀⠀⠀⠀⠀⠀⠀⠘⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣟
⠀⠀⠀⠀⠆⠀⠀⠀⠀⠀⠈⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿`);

// Garde-fous contre les boucles DOM et les remplacements anormalement volumineux.
const DCSS_MAX_TEXTE_SOURCE = 8000;
const DCSS_MAX_TEXTE_TRADUIT = 20000;
const DCSS_CONFIG_OBSERVATION = {
    childList: true,
    subtree: true,
    characterData: true
};

const DCSS_DICTIONNAIRE = (typeof traductions === "object" && traductions) ? traductions : {};
const DCSS_FRAGMENTS = Object.entries(DCSS_DICTIONNAIRE)
    // Clé commençant par « ~ » : morceau de phrase remplacé n'importe où dans le texte.
    .map(([anglais, francais]) => (anglais && anglais.startsWith("~") && anglais.length > 8) ? [anglais.slice(1), francais] : [anglais, francais])
    .filter(([anglais]) => anglais && (
        anglais.endsWith(" ") ||
        anglais.startsWith(".") ||
        anglais.endsWith("+") ||
        anglais.endsWith("[") ||
        DCSS_DICTIONNAIRE["~" + anglais] !== undefined
    ))
    // Les fragments les plus longs passent d'abord pour éviter les collisions.
    .sort((a, b) => b[0].length - a[0].length);

// Texte en colonnes (en-têtes de tableaux : « Skill    Level  Cost  Apt »). Le dictionnaire stocke une seule espace ;
// si le français a autant de mots que l’anglais, chaque mot est replacé à la colonne de l’original pour que le tableau reste droit.
function realignerColonnes(original, traduit) {
    if (original.includes("\n") || !/\S {2,}\S/.test(original)) return traduit;
    const mots = [...original.matchAll(/\S+/g)];
    const fr = traduit.split(" ");
    if (mots.length !== fr.length) return traduit;
    let sortie = "";
    for (let i = 0; i < fr.length; i++) {
        if (i > 0 && sortie.length >= mots[i].index) sortie += " ";
        while (sortie.length < mots[i].index) sortie += " ";
        sortie += fr[i];
    }
    return sortie;
}

// Fiche d'un sort : bloc de statistiques aligné sur les deux-points (« Power: », « Defences: »...).
// Chaque ligne est traduite à part et réalignée sur une largeur commune (largeur anglaise + 1, au moins 10).
const DCSS_STATS_SORT = { "Power": "Puissance", "Damage": "Dégâts", "Accuracy": "Précision", "Range": "Portée", "Noise": "Bruit",
    "Defences": "Défenses", "Resists": "Résistance", "Cooldown": "Recharge", "Max HP loss": "Perte HP max", "Charge time": "Durée charge",
    "Bonus AC": "Bonus AC", "Self drain": "Auto-drain" };
const DCSS_VALEURS_SORT = [
    [/\bNone \(50% rC for icy explosions\)/g, "Aucune (50 % rC pour les explosions de glace)"],
    [/\(50% for electric explosions, 100% otherwise\)/g, "(50 % pour les explosions électriques, 100 % sinon)"],
    [/\(50% for explosion, 100% otherwise\)/g, "(50 % pour l’explosion, 100 % sinon)"],
    [/\(x3 for rubble, x1 otherwise\)/g, "(x3 pour les gravats, x1 sinon)"],
    [/\(x1 for icy explosions\)/g, "(x1 pour les explosions de glace)"],
    [/\(explosion only\)/g, "(explosion seulement)"], [/\(main blast only\)/g, "(souffle principal seulement)"],
    [/\(initial damage only\)/g, "(dégâts initiaux seulement)"], [/\(one beam each\)/g, "(un rayon chacun)"],
    [/\((\d+)% per level\)/g, "($1 % par niveau)"], [/\(max power: /g, "(puissance max : "],
    [/\bVaries\b/g, "Variable"], [/\bNone\b/g, "Aucune"], [/\bnone\b/g, "aucune"], [/\bWill\b/g, "Volonté"],
    [/\bflying\b/g, "vol"], [/\bgelatinous\b/g, "gélatineux"], [/\binsubstantial\b/g, "immatériel"],
    [/\bN\/A\b/g, "N/D"], [/ turns\b/g, " tours"], [/(\d)%/g, "$1 %"]];
const DCSS_RE_LIGNE_STAT = /^( *)(Power|Damage|Accuracy|Range|Noise|Defences|Resists|Cooldown|Max HP loss|Charge time|Bonus AC|Self drain): ?(.*)$/;
const DCSS_RE_LIGNE_NIVEAU = /^Level: (\d+)(\s+)Schools?: ([A-Za-z/]+)(?:(\s+)Fail: ?(.*))?$/;
function traduireStatsSort(texte) {
    if (!texte.includes("\n") || !/(?:^|\n)(?: *(?:Power|Accuracy|Defences|Resists)|Level: \d+\s+Schools?|  +[A-Z][\w ]*): /.test(texte)) return null;
    const lignes = texte.split("\n");
    let change = false;
    for (let i = 0; i < lignes.length; i++) {
        const l = lignes[i];
        if (!l.trim()) continue;
        let m = l.match(DCSS_RE_LIGNE_NIVEAU);
        if (m) {
            if (m[3].split("/").some(e => !Object.prototype.hasOwnProperty.call(DCSS_ECOLES, e))) return null;
            lignes[i] = `Niveau : ${m[1]}${m[2]}École${m[3].includes("/") ? "s" : ""} : ${ecolesFr(m[3])}` + (m[4] !== undefined ? `${m[4]}Échec : ${valeurStat(m[5])}` : "");
            change = true; continue;
        }
        m = l.match(DCSS_RE_LIGNE_STAT);
        if (!m) return null;
        const largeur = Math.max(m[1].length + m[2].length + 1, 10);
        const fr = DCSS_STATS_SORT[m[2]];
        lignes[i] = fr.padStart(largeur) + " : " + valeurStat(m[3]);
        change = true;
    }
    return change ? lignes.join("\n") : null;
}
function valeurStat(v) {
    let r = v;
    for (const [re, fr] of DCSS_VALEURS_SORT) r = r.replace(re, fr);
    return r;
}

function traduireChaine(texte) {
    if (typeof texte !== "string" || texte.length === 0) return texte;
    // Ne jamais transformer les nœuds qui ne contiennent que des espaces :
    // espacesAvant et espacesApres les couvriraient tous les deux et doubleraient le texte.
    if (texte.trim().length === 0) return texte;
    // Une seule cellule UI ne devrait jamais contenir autant de texte.
    if (texte.length > DCSS_MAX_TEXTE_SOURCE) return texte;
    const stats = traduireStatsSort(texte);
    if (stats !== null) return stats;

    if (Object.prototype.hasOwnProperty.call(DCSS_DICTIONNAIRE, texte)) {
        return DCSS_DICTIONNAIRE[texte];
    }

    const espacesAvant = (texte.match(/^\s*/) || [""])[0];
    const espacesApres = (texte.match(/\s*$/) || [""])[0];
    const fin = espacesApres.length ? texte.length - espacesApres.length : texte.length;
    const coeur = texte.slice(espacesAvant.length, fin);

    if (Object.prototype.hasOwnProperty.call(DCSS_DICTIONNAIRE, coeur)) {
        const valeur = espacesAvant + DCSS_DICTIONNAIRE[coeur] + espacesApres;
        return valeur.length <= DCSS_MAX_TEXTE_TRADUIT ? valeur : texte;
    }

    // Texte multi-lignes : le dictionnaire officiel stocke les textes avec une seule espace.
    const coeurNormalise = coeur.replace(/\s+/g, " ");
    if (coeurNormalise !== coeur && Object.prototype.hasOwnProperty.call(DCSS_DICTIONNAIRE, coeurNormalise)) {
        const valeur = espacesAvant + realignerColonnes(coeur, DCSS_DICTIONNAIRE[coeurNormalise]) + espacesApres;
        return valeur.length <= DCSS_MAX_TEXTE_TRADUIT ? valeur : texte;
    }

    const appliquerFragments = (base) => {
        let r = base;
        for (const [anglais, francais] of DCSS_FRAGMENTS) {
            if (!r.includes(anglais)) continue;
            const prochain = r.split(anglais).join(francais);
            // Si une règle de fragment multiplie le texte de façon anormale, abandonne.
            if (prochain.length > Math.max(2000, coeur.length * 6 + 500)) {
                console.warn("[DCSS Traducteur] Remplacement trop volumineux ignoré :", anglais);
                return null;
            }
            r = prochain;
        }
        return r;
    };
    let resultat = appliquerFragments(coeur);
    if (resultat === null) return texte;
    // Texte sur plusieurs lignes : on retente avec les espaces normalisées (descriptions longues).
    if (resultat === coeur && coeurNormalise !== coeur) {
        const essai = appliquerFragments(coeurNormalise);
        if (essai !== null && essai !== coeurNormalise) resultat = essai;
    }

    const regles = globalThis.DCSS_TRADUCTION_REGLES || [];
    for (const regle of regles) {
        if (!regle || !(regle.regex instanceof RegExp) || typeof regle.translate !== "function") continue;
        const correspondance = resultat.match(regle.regex);
        if (!correspondance) continue;

        try {
            const candidat = regle.translate(correspondance, resultat);
            if (typeof candidat === "string" && candidat !== resultat) {
                if (candidat.length > Math.max(2000, texte.length * 6 + 500)) {
                    console.warn("[DCSS Traducteur] Résultat de règle trop volumineux ignoré.");
                    return texte;
                }
                resultat = candidat;
                break;
            }
        } catch (erreur) {
            console.error("[DCSS Traducteur] Une règle de traduction a échoué :", erreur);
        }
    }

    const final = espacesAvant + resultat + espacesApres;
    if (final.length > DCSS_MAX_TEXTE_TRADUIT) return texte;
    return final;
}

// Textes à colonnes (écran d'aide) : un même nœud contient plusieurs lignes avec deux colonnes
// alignées par des espaces. On remplace chaque libellé puis on ajuste les espaces qui le suivent
// pour que la colonne de droite ne bouge pas. Liste : globalThis.DCSS_COLONNES = [[anglais, français], ...]
const DCSS_COLONNES = (globalThis.DCSS_COLONNES || [])
    .slice()
    .sort((a, b) => b[0].length - a[0].length)
    .map(([en, fr]) => ({
        en, fr,
        regex: new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "( *)", "g")
    }));

function traduireColonnes(texte) {
    if (!DCSS_COLONNES.length || typeof texte !== "string") return texte;
    let resultat = texte;
    for (const { en, fr, regex } of DCSS_COLONNES) {
        if (!resultat.includes(en)) continue;
        resultat = resultat.replace(regex, (m, espaces, decalage, tout) => {
            if (espaces.length) {
                // Même largeur qu'en anglais : on complète (ou on retire) des espaces.
                return fr + " ".repeat(Math.max(1, espaces.length + en.length - fr.length));
            }
            const manque = Math.max(0, en.length - fr.length);
            const suite = tout.charAt(decalage + m.length);
            // Libellé suivi directement d'une autre balise (touche...) : on décale avant le « : »
            // pour que le texte reste collé ; sinon on complète après (invisible en fin de ligne).
            const collee = suite ? suite !== "\n" : /\(e?$|\(aussi$/.test(fr);
            if (manque && collee && fr.startsWith(":")) return " ".repeat(manque) + fr;
            return fr + " ".repeat(manque);
        });
    }
    return resultat;
}

// ---------------------------------------------------------------------------------------------
// Noms de sorts (donnees/sorts/noms.js). Beaucoup de mots (Slow, Haste, Pain...) existent aussi en
// anglais courant : on ne les remplace donc que dans un contexte sûr :
//   - début de ligne d'un menu de sorts (« a - Blink », « Blink  Translocation », « Blink 68% ... ») ;
//   - après « Cast: », « Memorise », « Forget », « parchment of », « memory of », « to cast ».
// Les noms d'écoles de magie (Fire, Ice, Hexes...) ne sont traduits que sur les lignes de sorts.
// ---------------------------------------------------------------------------------------------
const DCSS_SORTS = (globalThis.DCSS_TRADUCTIONS || {}).sorts || {};
// Réglage OPTIONS.js : "anglais" (défaut) = les noms de sorts et d'écoles restent en anglais ; seules les phrases autour sont traduites.
const DCSS_SORTS_EN = ((globalThis.DCSS_OPTIONS || {}).nomsDeSorts || "anglais") !== "francais";
const DCSS_ECOLES = {
    Conjuration: "Conjuration", Hexes: "Maléfices", Fire: "Feu", Ice: "Glace", Air: "Air", Earth: "Terre",
    Necromancy: "Nécromancie", Summoning: "Invocation", Translocation: "Translocation",
    Alchemy: "Alchimie", Forgecraft: "Forge"
};
const DCSS_ECHAPPER = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const DCSS_NOMS_SORTS = Object.keys(DCSS_SORTS).sort((a, b) => b.length - a.length).map(DCSS_ECHAPPER).join("|");
const DCSS_ECOLE_ALT = Object.keys(DCSS_ECOLES).join("|");
const DCSS_ECOLES_LISTE = "(?:" + DCSS_ECOLE_ALT + ")(?:\\/(?:" + DCSS_ECOLE_ALT + "))*";
const deSort = nom => (DCSS_SORTS_EN && /^[AEIOUY]/.test(nom) ? "d’" : "de ") + sortFr(nom);   // « de Blink » / « d’Apportation »
const sortFr = nom => (!DCSS_SORTS_EN && Object.prototype.hasOwnProperty.call(DCSS_SORTS, nom)) ? DCSS_SORTS[nom] : nom;
const ecolesFr = liste => DCSS_SORTS_EN ? liste : liste.split("/").map(e => DCSS_ECOLES[e] || e).join("/");

let DCSS_RE_LIGNE_SORT = null, DCSS_RE_CONTEXTE_SORT = null, DCSS_RE_ECOLES = null, DCSS_RE_PARCHEMIN = null, DCSS_PHRASES_SORTS = [];
if (DCSS_NOMS_SORTS) {
    // Début de ligne, avec ou sans « a - » devant, suivi d'espaces d'alignement.
    DCSS_RE_LIGNE_SORT = new RegExp(
        "^(\\s*(?:[a-zA-Z] [-+#] )?)(" + DCSS_NOMS_SORTS + ")( +)(?=(\\d+%|" + DCSS_ECOLES_LISTE + "\\b)|\\S)", "gm");
    DCSS_RE_CONTEXTE_SORT = new RegExp(
        "(Cast: |Memorise |Forget |memory of |parchment of |to cast |death for )(" + DCSS_NOMS_SORTS + ")(?![\\w'’])", "g");
    DCSS_RE_ECOLES = new RegExp("(" + DCSS_ECOLES_LISTE + ")( *)(?![\\w])", "g");
    DCSS_RE_PARCHEMIN = new RegExp("\\b(an?|the) parchment of (" + DCSS_NOMS_SORTS + ")(?![\\w'’])", "g");
    const N = "(" + DCSS_NOMS_SORTS + ")";
    DCSS_PHRASES_SORTS = [
        [new RegExp("^Forget " + N + ", freeing (\\d+) spell levels for a total of (\\d+)\\?$"),
            (m, n, a, b) => "Oublier " + sortFr(n) + ", libérer " + a + " niveaux de sort, pour un total de " + b + " ?"],
        [new RegExp("^Memorise " + N + ", consuming (\\d+) spell levels and leaving (\\d+)\\?$"),
            (m, n, a, b) => "Mémoriser " + sortFr(n) + ", consommer " + a + " niveaux de sort et en laisser " + b + " ?"],
        [new RegExp("^Your memory of " + N + " unravels\\.$"),
            (m, n) => "Votre souvenir " + deSort(n) + " s’efface."],
        [new RegExp("^You have harvested enough death to cast " + N + " an additional time\\.$"),
            (m, n) => "Vous avez récolté assez de mort pour lancer " + sortFr(n) + " une fois de plus."],
        [new RegExp("^You have harvested as much death for " + N + " as you can hold at once\\.$"),
            (m, n) => "Vous avez récolté tout ce que " + sortFr(n) + " peut contenir de mort."],
        [/^You have harvested enough death to cast this spell (\d+) times?\. \(Maximum of (\d+)\.\)$/,
            (m, a, b) => "Vous avez récolté assez de mort pour lancer ce sort " + a + " fois. (Maximum : " + b + ".)"],
        [new RegExp("^Level: (\\d+)(\\s+)Schools?: (" + DCSS_ECOLES_LISTE + ")(\\s+)Fail: (\\d+%)$"),
            (m, n, e1, ec, e2, f) => "Niveau : " + n + e1 + (ec.includes("/") ? "Écoles : " : "École : ") + ecolesFr(ec) + e2 + "Échec : " + f]
    ];
}

function traduireSorts(texte) {
    if (!DCSS_RE_LIGNE_SORT || typeof texte !== "string" || texte.length > 600) return texte;
    // Phrases entières (confirmations, messages) : on garde les espaces autour.
    const coeur = texte.trim();
    if (coeur && coeur !== texte) {
        const t = traduireSorts(coeur);
        if (t !== coeur) return texte.slice(0, texte.indexOf(coeur)) + t + texte.slice(texte.indexOf(coeur) + coeur.length);
    }
    for (const [regex, fabrique] of DCSS_PHRASES_SORTS) {
        const m = texte.match(regex);
        if (m) return fabrique(...m);
    }
    let resultat = texte;
    let ligneDeSort = false;

    if (!DCSS_SORTS_EN) resultat = resultat.replace(DCSS_RE_LIGNE_SORT, (m, debut, nom, espaces, suite) => {
        // Un seul espace : seulement si un pourcentage ou une école de magie suit (« Blink 68% », « Blink Hexes »).
        if (espaces.length < 2 && !suite) return m;
        ligneDeSort = true;
        const fr = DCSS_SORTS[nom];
        const n = espaces.length >= 2 ? Math.max(1, espaces.length + nom.length - fr.length) : 1;
        return debut + fr + " ".repeat(n);
    });
    resultat = resultat.replace(DCSS_RE_CONTEXTE_SORT, (m, avant, nom) => {
        ligneDeSort = true;
        return (avant === "Cast: " ? "Lancer : " : avant) + sortFr(nom);
    });
    if (ligneDeSort && !DCSS_SORTS_EN) {
        resultat = resultat.replace(DCSS_RE_ECOLES, (m, liste, espaces) => {
            const fr = ecolesFr(liste);
            return fr + (espaces.length >= 2 ? " ".repeat(Math.max(1, espaces.length + liste.length - fr.length)) : espaces);
        });
    }
    return resultat;
}

// Tableau des compétences : le nom est suivi d'espaces qui alignent les chiffres. On traduit le nom
// en ajustant ces espaces pour que les colonnes restent droites, même si le nom français est plus long ou plus court.
const DCSS_COMPETENCES = ["Fighting", "Short Blades", "Long Blades", "Maces & Flails", "Axes", "Polearms", "Staves", "Unarmed Combat",
    "Ranged Weapons", "Bows", "Crossbows", "Slings", "Throwing", "Armour", "Dodging", "Shields", "Stealth", "Spellcasting", "Conjurations", "Hexes",
    "Summonings", "Necromancy", "Translocations", "Transmutations", "Alchemy", "Fire Magic", "Ice Magic", "Air Magic", "Earth Magic",
    "Poison Magic", "Invocations", "Evocations", "Shapeshifting", "Forgecraft", "Magic"];
const DCSS_RE_COMPETENCES = new RegExp("(^|[^A-Za-z&])(" + DCSS_COMPETENCES.slice().sort((a, b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")( {2,}| +(?=[\\d-]))", "g");
const DCSS_RE_ENTETE_COMP = /Skill( +)Level( +)Train( +)Apt/g;
function traduireCompetences(texte) {
    if (typeof texte !== "string" || texte.length > 200) return texte;
    let r = texte.replace(DCSS_RE_ENTETE_COMP, (m, a, b, c) => {
        const pad = (n, d) => " ".repeat(Math.max(1, n + d));
        return "Comp." + a + "Niv." + pad(b.length, 1) + "Entr." + c + "Apt";
    });
    r = r.replace(DCSS_RE_COMPETENCES, (m, avant, nom, espaces) => {
        const fr = traduireChaine(nom);
        if (fr === nom) return m;
        return avant + fr + " ".repeat(Math.max(1, espaces.length + nom.length - fr.length));
    });
    return r;
}

// Mode « noms de sorts en anglais » : « a parchment of Slow » -> « un parchemin de Slow ».
// Règle placée en DERNIER (les règles précises, comme « You pick up a parchment of X... », passent avant).
if (DCSS_SORTS_EN && DCSS_RE_PARCHEMIN) {
    globalThis.DCSS_TRADUCTION_REGLES = (globalThis.DCSS_TRADUCTION_REGLES || []).concat([{
        regex: /parchments? of /,
        translate: (m, t) => t.replace(DCSS_RE_PARCHEMIN, (x, art, nom) => (art === "the" ? "le" : "un") + " parchemin " + deSort(nom))
    }]);
}

// Mode « noms de sorts en anglais » : une ligne de menu de sorts (« a - Blink   Translocation   68% ») reste telle quelle,
// pour que ni le nom ni l'école (Hexes, Necromancy...) ne soient traduits par les règles générales.
const DCSS_RE_UNE_LIGNE_SORT = (DCSS_SORTS_EN && DCSS_RE_LIGNE_SORT) ? new RegExp(DCSS_RE_LIGNE_SORT.source) : null;
function estLigneDeSort(ligne) {
    if (typeof globalThis.DCSS_EST_LIGNE_CAPACITE === "function" && globalThis.DCSS_EST_LIGNE_CAPACITE(ligne)) return false;
    const m = DCSS_RE_UNE_LIGNE_SORT.exec(ligne);
    return !!m && (m[3].length >= 2 || !!m[4]);
}
function traduireEnProtegeantLesSorts(texte, traduire) {
    if (!DCSS_RE_UNE_LIGNE_SORT || texte.length > 600) return null;
    const lignes = texte.split("\n");
    if (!lignes.some(estLigneDeSort)) return null;
    return lignes.map(l => (estLigneDeSort(l) ? l : traduire(l))).join("\n");
}

globalThis.DCSS_TRADUIRE_CHAINE = function chaine(texte) {
    if (DCSS_RE_UNE_LIGNE_SORT && typeof texte === "string") {
        const protege = traduireEnProtegeantLesSorts(texte, chaine);
        if (protege !== null) return protege;
    }
    texte = traduireCompetences(texte);
    texte = traduireSorts(texte);
    // Les libellés à colonnes d'abord (ils ne touchent qu'à des phrases précises), puis le moteur normal.
    const apresColonnes = traduireColonnes(texte);
    return traduireNomsArtefacts(texte, conserverLargeur(texte, traduireChaine(apresColonnes)));
};
// Noms aléatoires d'artefacts : le reste de la phrase est traduit normalement, puis le nom anglais restant
// (« de Lonely Yaks ») est remplacé par sa traduction faite avec la grammaire du jeu (moteur/graffitis.js).
const DCSS_RE_ARTEFACT = /(?<=\b[a-z]+ )of ((?:the )?[A-Z][^{}()"\n.,!?;:]*?(?:, [A-Z][\w’'-]*)?)(?= \{| \(| \[|[.,!?;:]|\s*$)/g;
let dcssDansArtefact = false;   // évite que la retraduction de secours ne se rappelle elle-même
// « of » n'est pas dans le nom, il se traduit : « of Winter » → « de Winter », « of Ice » → « d’Ice » (noms anglais : h aspiré) ;
// « of the Lonely Yaks » → « des Lonely Yaks », « of the Death Scarab » → « du Death Scarab », « of the Eagle » → « de l’Eagle ».
function dcssDeNom(nom) {
    const voy = (w) => /^[AEIOUYÀÂÉÈÊÎÔÛaeiouy]/.test(w);
    const t = nom.match(/^the (.+)$/);
    if (!t) return (voy(nom) ? "d’" : "de ") + nom;
    const n = t[1];
    if (/s$/.test(n.split(" ").pop())) return "des " + n;
    return voy(n) ? "de l’" + n : "du " + n;
}
function traduireNomsArtefacts(anglais, sortie) {
    if (dcssDansArtefact || typeof sortie !== "string" || !globalThis.DCSS_GRAFFITIS || !globalThis.DCSS_GRAFFITIS.nomArtefact || anglais.indexOf(" of ") === -1) return sortie;
    let m; DCSS_RE_ARTEFACT.lastIndex = 0;
    while ((m = DCSS_RE_ARTEFACT.exec(anglais))) {
        // Le nom donné au hasard à l'arme reste en anglais (« l’épée longue +2 des Lonely Yaks »).
        // Tout « of Nom » en majuscule derrière un objet est un nom d'artefact (les egos du jeu sont en minuscules),
        // seulement derrière un objet : « +2 long sword », « ring », « amulet », « talisman » (pas « altar of Trog », « search of the Orb »)
        if (!/(?:[+-]\d+ [a-z' -]+|\b(?:ring|amulet|talisman)) $/.test(anglais.slice(0, m.index))) continue;
        const nu = m[1].replace(/^the /, "");
        const en = dcssDeNom(m[1]);
        const re = new RegExp("(?:\\b[Dd]e (?:la |l’)?|\\b[Dd]u |\\b[Dd]es |\\bd’)(?:the )?" + DCSS_ECHAPPER(nu) + "(?![\\p{L}’'-])", "u");
        if (re.test(sortie)) { sortie = sortie.replace(re, () => en); continue; }
        // Sinon (nom laissé en anglais sans « de », ou traduit à tort comme un mot : « de lumière ») : on retraduit avec un nom bidon, puis on remet le nom anglais.
        const essai = anglais.slice(0, m.index) + "of Zqxw" + anglais.slice(m.index + m[0].length);
        dcssDansArtefact = true;
        let base;
        try { base = traduireChaine(essai); } finally { dcssDansArtefact = false; }
        const i = base.search(/\b(?:de |d’)Zqxw\b/);
        if (i === -1) continue;
        return base.replace(/\b(?:de |d’)Zqxw\b/, () => en);
    }
    return sortie;
}
// Tableaux en police fixe (compétences...) : le jeu complète les mots par des espaces pour aligner les colonnes.
// Si la traduction n'a pas la même longueur, on retire ou ajoute des espaces finaux pour garder la même largeur.
function conserverLargeur(original, sortie) {
    if (sortie === original || original.length > 80 || /[\n\r]/.test(original)) return sortie;
    const fin = (original.match(/ +$/) || [""])[0];
    if (fin.length < 2 || !sortie.endsWith(fin)) return sortie;
    const delta = original.length - sortie.length;
    if (delta === 0) return sortie;
    return sortie.slice(0, sortie.length - fin.length) + " ".repeat(Math.max(1, fin.length + delta));
}
// Permet aux règles et à l'audit de savoir si un texte est dans le dictionnaire,
// même quand sa traduction est identique à l'anglais (ex. « Berserk »).
globalThis.DCSS_EST_CONNU = texte =>
    Object.prototype.hasOwnProperty.call(DCSS_DICTIONNAIRE, texte) ||
    Object.prototype.hasOwnProperty.call(DCSS_DICTIONNAIRE, texte.replace(/\s+/g, " ").trim());

// Cache : évite de retraduire cent fois le même texte à chaque changement de la page.
const memo = new Map();
// Liste des textes produits par le traducteur : le diagnostic s'en sert
// pour ne pas les signaler comme "non traduits".
globalThis.DCSS_SORTIES = globalThis.DCSS_SORTIES || new Set();
function traduireMemo(texte) {
    if (memo.has(texte)) return memo.get(texte);
    globalThis.DCSS_NOM_JOUEUR = false;
    const resultat = globalThis.DCSS_TRADUIRE_CHAINE(texte);
    if (globalThis.DCSS_NOM_JOUEUR) return resultat; // texte contenant le nom du joueur : on ne le garde nulle part
    if (memo.size > 20000) memo.clear();
    memo.set(texte, resultat);
    if (typeof resultat === "string" && resultat !== texte) {
        if (globalThis.DCSS_SORTIES.size > 20000) globalThis.DCSS_SORTIES.clear();
        globalThis.DCSS_SORTIES.add(resultat.replace(/\s+/g, " ").trim());
    }
    return resultat;
}


// ---------------------------------------------------------------------------------------------
// Phrases à touches (astuces, tutoriel) : le jeu colore les touches (<w>x</w>) au milieu des phrases,
// ce qui coupe la phrase en plusieurs nœuds texte. On reconnaît alors la phrase ENTIÈRE sur l'élément
// parent : chaque élément enfant (la touche colorée) devient « Ⓚ », et seule une phrase complète
// connue (donnees/interface/phrases_touches.js) est traduite. Garde-fou : aucun morceau isolé n'est
// traduit, donc aucun risque ailleurs dans le jeu. Coût : une recherche dans un tableau par parent.
// ---------------------------------------------------------------------------------------------
const DCSS_PHRASES_TOUCHES = new Map(Object.entries(globalThis.DCSS_PHRASES_TOUCHES || {}));
const dcssSigTouches = s => s.replace(/\s+/g, " ").trim();
// Phrases du tutoriel où le jeu colle le nom d'une touche dans le texte ($cmd[...] → « Ctrl-P », « > »…) : Ⓒ = cette touche.
// Chaque phrase devient une expression régulière où Ⓒ accepte n'importe quel nom de touche court, recopié dans le français.
const DCSS_PHRASES_CMD = Object.entries(globalThis.DCSS_PHRASES_TOUCHES_CMD || {}).map(([en, fr]) => ({
    re: new RegExp("^" + dcssSigTouches(en).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/Ⓒ/g, "(\\S{1,12}?)") + "$"), fr }));
function traduirePhraseCmd(sig) {
    for (const { re, fr } of DCSS_PHRASES_CMD) {
        const m = sig.match(re); if (!m) continue;
        let k = 1; return fr.replace(/Ⓒ/g, () => m[k++] || "");
    }
    return null;
}
if (DCSS_PHRASES_CMD.length) {   // phrase d'un seul tenant (sans touche colorée) : règle générale
    globalThis.DCSS_TRADUCTION_REGLES = (globalThis.DCSS_TRADUCTION_REGLES || []).concat([{
        regex: /^[\s\S]{20,}$/, translate: (m, t) => (t.indexOf("Ⓚ") === -1 && traduirePhraseCmd(dcssSigTouches(t))) || t }]);
}
// Deux formes dans la page : (1) texte et touches colorées frères dans un même élément (fenêtres d'aide) ;
// (2) journal des messages : chaque morceau de couleur est un <span> frère, la touche est un <span> « [X] ».
const DCSS_RE_TOUCHE = /^\[[^\]\n]{1,15}\]$/;
function traduirePhraseATouches(noeud) {
    const parent = noeud.parentElement;
    if (!parent) return false;
    if (parent.childElementCount > 0 && parent.childNodes.length >= 2) return traduirePhraseATouchesDans(parent, false);
    const gp = parent.parentElement;
    if (parent.childElementCount === 0 && gp && gp.childElementCount >= 2 && gp.childElementCount <= 40
        && [...gp.children].some(e => DCSS_RE_TOUCHE.test(e.textContent))) return traduirePhraseATouchesDans(gp, true);
    return false;
}
function traduirePhraseATouchesDans(parent, modeSpans) {
    const contenu = parent.textContent;
    if (parent.__dcssTouches === contenu) return false;          // déjà examiné, rien n'a changé
    parent.__dcssTouches = contenu;
    const parts = [[]], textes = [""];
    const ajouterTexte = t => { parts[parts.length - 1].push(t); textes[textes.length - 1] += t.nodeValue; };
    for (const enfant of parent.childNodes) {
        if (enfant.nodeType === Node.TEXT_NODE) ajouterTexte(enfant);
        else if (enfant.nodeType === Node.ELEMENT_NODE) {
            if (modeSpans && !DCSS_RE_TOUCHE.test(enfant.textContent)) {
                if (enfant.childElementCount) return false;
                for (const t of enfant.childNodes) if (t.nodeType === Node.TEXT_NODE) ajouterTexte(t);
            } else { parts.push([]); textes.push(""); }
        }
    }
    if (parts.length < 2) return false;
    // Paragraphe par paragraphe (une fenêtre peut contenir plusieurs paragraphes).
    let change = false;
    const resultat = textes.join("Ⓚ").split(/(\n[ \t]*\n)/).map(bloc => {
        const sigBloc = dcssSigTouches(bloc);
        const fr = DCSS_PHRASES_TOUCHES.has(sigBloc) ? DCSS_PHRASES_TOUCHES.get(sigBloc) : (sigBloc.indexOf("Ⓚ") !== -1 && DCSS_PHRASES_CMD.length ? traduirePhraseCmd(sigBloc) : undefined);
        if (typeof fr !== "string") return bloc;
        change = true;
        // Texte d'aide mis en page sur plusieurs lignes : on recoupe la traduction de la même façon.
        const texte = /\n/.test(bloc.trim()) && !/\n/.test(fr) && globalThis.DCSS_ENVELOPPER ? globalThis.DCSS_ENVELOPPER(fr) : fr;
        return bloc.match(/^\s*/)[0] + texte + bloc.match(/\s*$/)[0];
    }).join("");
    if (!change) return false;
    const morceaux = resultat.split("Ⓚ");
    if (morceaux.length !== parts.length) return false;
    for (let i = 0; i < parts.length; i++) {
        if (!parts[i].length) { if (morceaux[i].trim()) return false; continue; }
    }
    for (let i = 0; i < parts.length; i++) {
        if (!parts[i].length) continue;
        parts[i][0].nodeValue = morceaux[i];
        for (let j = 1; j < parts[i].length; j++) parts[i][j].nodeValue = "";
    }
    parent.__dcssTouches = parent.textContent;
    return true;
}

// Fenêtres de description : le jeu coupe chaque paragraphe en lignes séparées par des <br> (fmt_body_txt de
// WebTiles). Une ligne seule n'a pas de sens ; on traduit le paragraphe entier puis on le recoupe à 80 colonnes.
function traduireParagrapheCoupe(noeud) {
    const parent = noeud.parentElement;
    if (!parent || parent.__dcssParagraphe || !parent.closest("pre")) return false;
    let br = 0;
    for (const n of parent.childNodes) {
        if (n.nodeName === "BR") br++;
        else if (n.nodeType !== Node.TEXT_NODE) return false;   // couleurs mélangées : on laisse le traitement ligne par ligne
    }
    if (!br) return false;
    const en = [...parent.childNodes].map(n => n.nodeType === Node.TEXT_NODE ? n.nodeValue : " ").join("").replace(/\s+/g, " ").trim();   // <br> = espace
    if (en.length < 20 || en.length > DCSS_MAX_TEXTE_SOURCE) return false;
    const fr = traduireMemo(en);
    if (typeof fr !== "string" || fr === en) return false;
    parent.__dcssParagraphe = true;
    parent.textContent = /\n/.test(fr) || typeof globalThis.DCSS_ENVELOPPER !== "function" ? fr : globalThis.DCSS_ENVELOPPER(fr);
    return true;
}

function traduireNoeudTexte(noeud) {
    if (!noeud || noeud.nodeType !== Node.TEXT_NODE) return;
    if (noeud.nextSibling && noeud.nextSibling.nodeName === "BR" && traduireParagrapheCoupe(noeud)) return;
    if (DCSS_PHRASES_TOUCHES.size || DCSS_PHRASES_CMD.length) traduirePhraseATouches(noeud);   // ne fait rien si la phrase n'est pas connue
    const original = noeud.nodeValue;
    if (typeof original !== "string") return;
    if (original.length > DCSS_MAX_TEXTE_SOURCE) {
        // Gros textes (manuel du jeu...) : traduction paragraphe par paragraphe.
        if (noeud.__dcssManuelSortie === original || typeof globalThis.DCSS_TRADUIRE_MANUEL !== "function") return;
        if (!original.includes("\n\n")) return;
        const resultat = globalThis.DCSS_TRADUIRE_MANUEL(original);
        if (resultat !== original) {
            noeud.__dcssManuelSortie = resultat;
            noeud.nodeValue = resultat;
        }
        return;
    }

    let traduit = traduireMemo(original);
    if ((typeof traduit !== "string" || traduit === original) && original.includes("\n\n") && typeof globalThis.DCSS_TRADUIRE_MANUEL === "function") {
        traduit = globalThis.DCSS_TRADUIRE_MANUEL(original);   // plusieurs paragraphes d'aide dans un seul texte
    }
    if (typeof traduit !== "string" || traduit === original) return;
    if (traduit.length > DCSS_MAX_TEXTE_TRADUIT) return;

    const longueurEn = noeud.__dcssFr === original && noeud.__dcssLongEn != null ? noeud.__dcssLongEn : original.length;
    noeud.nodeValue = traduit;
    noeud.__dcssFr = traduit;
    noeud.__dcssLongEn = longueurEn;
    if (traduit.length > longueurEn) compenserLargeurMenu(noeud);
}

// Haut et bas des menus : le jeu complète ces lignes avec des espaces jusqu'à une largeur fixe (80 colonnes) et la
// fenêtre prend la largeur de la ligne la plus longue. Une traduction plus longue que l'anglais l'élargirait :
// on retire autant d'espaces dans les grands blancs de la même ligne.
function compenserLargeurMenu(noeud) {
    const zone = noeud.parentElement && noeud.parentElement.closest(".menu_more, .menu_title");
    if (!zone) return;
    const textes = [];
    const parcours = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
    for (let t = parcours.nextNode(); t; t = parcours.nextNode()) textes.push(t);
    // Ligne par ligne (un saut de ligne dans un nœud termine la ligne).
    let ligne = [], surplus = 0;
    const regler = () => {
        for (let i = ligne.length - 1; i >= 0 && surplus > 0; i--) {
            const t = ligne[i];
            const v = t.nodeValue.replace(/ {3,}/g, b => { const r = Math.min(surplus, b.length - 2); surplus -= r; return b.slice(r); });
            if (v !== t.nodeValue) {
                const enAvant = t.__dcssLongEn != null ? t.__dcssLongEn : t.nodeValue.length;
                t.nodeValue = v; t.__dcssFr = v; t.__dcssLongEn = enAvant;
            }
        }
        ligne = []; surplus = 0;
    };
    for (const t of textes) {
        const morceaux = t.nodeValue.split("\n");
        if (morceaux.length > 1) regler();
        ligne.push(t);
        if (t.__dcssLongEn != null) surplus += t.nodeValue.length - t.__dcssLongEn;
    }
    if (surplus > 0) regler();
}

const DCSS_SELECTEURS = [".menu.menu_", ".describe-generic", ".game_message", "#prompt", ".prompt", "#ui-stack"];
const DCSS_SELECTEUR_ZONES = DCSS_SELECTEURS.join(",");

function traduireTextesDe(racine) {
    const walker = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    let noeud;
    while ((noeud = walker.nextNode())) traduireNoeudTexte(noeud);
}

// Balayage complet de la page (démarrage + filet de sécurité quand tout est calme).
function traduireDCSS() {
    const zones = new Set();
    document.querySelectorAll(DCSS_SELECTEUR_ZONES).forEach(zone => zones.add(zone));
    for (const zone of zones) traduireTextesDe(zone);
    detecterAide();
}

// Traduction incrémentale : on ne retraite que ce qui vient de changer.
function traduireNoeudsModifies(noeuds) {
    for (const noeud of noeuds) {
        if (!noeud.isConnected) continue;
        if (noeud.nodeType === Node.TEXT_NODE) {
            const parent = noeud.parentElement;
            if (parent && parent.closest(DCSS_SELECTEUR_ZONES)) traduireNoeudTexte(noeud);
        } else if (noeud.nodeType === Node.ELEMENT_NODE) {
            if (noeud.closest(DCSS_SELECTEUR_ZONES)) traduireTextesDe(noeud);
            else noeud.querySelectorAll(DCSS_SELECTEUR_ZONES).forEach(traduireTextesDe);
        }
    }
}

// Détection de l'écran « Dungeon Crawl Help » : on note dans la page la liste brute de ses textes,
// lisible depuis la console : JSON.parse(document.documentElement.dataset.dcssAide || "null")
let aideDerniere = "";
function detecterAide() {
    const fenetres = document.querySelectorAll("#ui-stack");
    for (const fenetre of fenetres) {
        const texte = fenetre.textContent || "";
        if (!/Dungeon Crawl Help|Aide de Dungeon Crawl|Game Saving and Quitting|Sauvegarde et sortie du jeu/.test(texte)) continue;
        const walker = document.createTreeWalker(fenetre, NodeFilter.SHOW_TEXT);
        const lignes = [];
        let n;
        while ((n = walker.nextNode()) && lignes.length < 400) {
            if (n.nodeValue.trim()) lignes.push(n.nodeValue);
        }
        const instantane = JSON.stringify({ detectee: true, noeuds: lignes });
        if (instantane !== aideDerniere) {
            aideDerniere = instantane;
            document.documentElement.dataset.dcssAide = instantane;
        }
        return;
    }
    if (aideDerniere) { aideDerniere = ""; delete document.documentElement.dataset.dcssAide; }
}

// On déconnecte l'observateur pendant nos propres remplacements : il ne doit pas
// relancer immédiatement le traducteur sur les modifications qu'il vient de faire.
let traductionProgrammee = false;
let traducteurObserver;
const enAttente = new Set();
let balayageTotal = false;
let minuteurCalme = null;
const DCSS_SEUIL_BALAYAGE = 400;   // au-delà, un balayage complet est plus simple et plus sûr

function noterChangements(enregistrements) {
    for (const r of enregistrements) {
        if (r.type === "characterData") enAttente.add(r.target);
        else for (const n of r.addedNodes) enAttente.add(n);
    }
    if (enAttente.size > DCSS_SEUIL_BALAYAGE) { enAttente.clear(); balayageTotal = true; }
    programmerTraduction();
    // Filet de sécurité : un balayage complet, mais seulement quand la page se calme.
    clearTimeout(minuteurCalme);
    minuteurCalme = setTimeout(() => { balayageTotal = true; programmerTraduction(); }, 1500);
}

function programmerTraduction() {
    if (traductionProgrammee) return;
    traductionProgrammee = true;
    requestAnimationFrame(() => {
        traductionProgrammee = false;
        if (!document.body) return;

        traducteurObserver.disconnect();
        try {
            if (balayageTotal) {
                balayageTotal = false;
                enAttente.clear();
                traduireDCSS();
            } else if (enAttente.size) {
                const lot = Array.from(enAttente);
                enAttente.clear();
                traduireNoeudsModifies(lot);
                if (document.getElementById("ui-stack") || aideDerniere) detecterAide();
            }
        } catch (erreur) {
            console.error("[DCSS Traducteur] Erreur pendant la traduction :", erreur);
        } finally {
            // Ignore les records produits par les changements du traducteur.
            traducteurObserver.takeRecords();
            traducteurObserver.observe(document.body, DCSS_CONFIG_OBSERVATION);
        }
    });
}

// Première traduction avant d'activer la surveillance.
traduireDCSS();
traducteurObserver = new MutationObserver(noterChangements);
if (document.body) traducteurObserver.observe(document.body, DCSS_CONFIG_OBSERVATION);
console.log("DCSS Traducteur v0.10 (aide + officiel + objets + sorts + combat) : actif. Textes officiels :", Object.keys((globalThis.DCSS_TRADUCTIONS || {}).officiel || {}).length, "\nDCSS Traduction automatique activée (observateur protégé) !");
