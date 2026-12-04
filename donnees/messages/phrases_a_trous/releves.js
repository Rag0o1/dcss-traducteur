// Textes remontés par le relevé quotidien en mode spectateur (dossier « claude stockage\releves » sur le PC).
// Chaque bloc porte la date du relevé.
(() => {
    const R = [];
    const T1 = s => { const f = globalThis.DCSS_TRADUIRE_CHAINE; return f ? f(s) : s; };
    const traduit = en => { const r = T1(en); return r && r !== en ? r : null; };
    const X = (s, f) => R.push({ regex: s, translate: f });
    // « the orc knight » → « le chevalier orc » (complément d'objet), via une phrase déjà traduite.
    const cod = x => { const m = T1("You bite " + x + ".").match(/^Vous mordez (.+)\.$/); return m ? m[1] : null; };
    const de = t => t.replace(/^le /, "du ").replace(/^les /, "des ").replace(/^la /, "de la ").replace(/^l’/, "de l’").replace(/^(?!du |des |de )/, "de ");
    const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);

    // --- Relevé du 04/12/2026 ---
    // Fin de description de monstre coupée par une couleur : « , poisoned, weak, 87% to hit) »
    const ETAT = { "wandering": "errant", "hasn't noticed you": "ne vous a pas remarqué", "not watching you": "ne vous regarde pas", "asleep": "endormi",
        "ally target": "cible alliée", "weak": "affaibli", "strong": "fort", "poisoned": "empoisonné", "very poisoned": "gravement empoisonné",
        "extremely poisoned": "extrêmement empoisonné", "summoned": "convoqué", "frenzied and wild": "frénétique et sauvage",
        "lightly drained": "légèrement drainé", "confused": "confus", "slow": "ralenti", "fast": "rapide", "paralysed": "paralysé",
        "reflecting blocked projectiles": "renvoie les projectiles bloqués" };
    const etat = e => { let q;
        if ((q = e.match(/^(\d+)% to hit$/))) return `${q[1]} % de toucher`;
        if ((q = e.match(/^chance to weaken: (\d+)%$/))) return `chance d’affaiblir : ${q[1]} %`;
        if ((q = e.match(/^chance to affect: (\d+)%$/))) return `chance d’affecter : ${q[1]} %`;
        return ETAT[e] || null; };
    X(/^, (.+)\)$/, m => { const e = m[1].split(", ").map(etat); return e.some(x => !x) ? null : `, ${e.join(", ")})`; });

    const FIXES = {
        "A glowing mist starts to gather...": "Une brume lumineuse commence à se former…",
        "A tyrant's trap.": "Un piège de tyran.",
        "Restarting spell": "Reprise du sort",
        "You conjure a prism of explosive energy!": "Vous faites apparaître un prisme d’énergie explosive !",
        "You sense a monster nearby.": "Vous sentez un monstre à proximité.",
        "Your mindless puppet stays behind to rot.": "Votre marionnette sans esprit reste en arrière pour pourrir.",
        "Your mindless puppet stays behind.": "Votre marionnette sans esprit reste en arrière.",
        "Your unholy channel expires.": "Votre canal impie prend fin.",
        "Your unholy channel is weakening.": "Votre canal impie faiblit.",
        "A wild whirl of ice shoots out from the thermic dynamo at you.": "Un tourbillon de glace sauvage jaillit de la dynamo thermique vers vous.",
        "Some rock shatters into small pieces.": "De la roche vole en petits morceaux.",
        "The roots erupt in riotous growth!": "Les racines jaillissent en une croissance effrénée !",
        "The tree burns like a torch!": "L’arbre brûle comme une torche !",
        "A malevolent force fills the Dungeon...": "Une force malveillante emplit le Donjon…",
        "Found a gold piece.": "Vous trouvez une pièce d’or.",
        "Keep equipping yourself?": "Continuer à vous équiper ?",
        "Abilities": "Capacités",
        "(Press": "(Appuyez sur",
        "to maintain the ray.)": "pour maintenir le rayon.)",
        "Quiver which action? ([": "Préparer quelle action ? ([",
        "] all abilities [": "] toutes les capacités [",
        "] all spells [": "] tous les sorts [",
        "] inventory [": "] inventaire [",
        "] focus mode:": "] mode focus :",
        "] to clear)": "] pour effacer)",
    };
    X(/^.+$/, m => Object.prototype.hasOwnProperty.call(FIXES, m[0]) ? FIXES[m[0]] : null);
    X(/^An? (stone staircase|staircase) to the (.+)\.$/, m => { const r = T1(`There is a ${m[1]} to the ${m[2]} here.`).match(/^Il y a (.+) ici\.$/);
        return r ? majuscule(r[1]) + "." : null; });
    // Message répété : « … x3 »
    X(/^(.+?) x(\d+)$/, m => { const t = traduit(m[1]); return t ? `${t} x${m[2]}` : null; });
    X(/^It affects your shielding \(([+-]\d+)\)\.$/, m => `Cela modifie votre SH (${m[1]}).`);
    X(/^Your spell failure would improve by up to (\d+)% \(press '!' for details\)\.$/, m =>
        `Votre taux d’échec des sorts baisserait jusqu’à ${m[1]} % (appuyez sur « ! » pour les détails).`);
    X(/^You fall into a shaft and drop (\d+) floors?!$/, m => `Vous tombez dans un puits et descendez ${m[1] === "1" ? "d’un niveau" : `de ${m[1]} niveaux`} !`);
    X(/^Your spectral (.+) fades into mist!$/, m => { const n = cod("the spectral " + m[1]); if (!n) return null;
        return `${n.replace(/^(?:le |la |l’)/, "Votre ")} se dissipe en brume !`; });
    X(/^The blast of energy engulfs (.+?)(!+)$/, m => { const n = cod(m[1]); return n ? `La décharge d’énergie engloutit ${n} ${m[2]}` : null; });
    X(/^You stick (.+) like a pincushion(!+)$/, m => { const n = cod(m[1]); return n ? `Vous transformez ${n} en pelote d’épingles ${m[2]}` : null; });
    X(/^You melt (.+) terribly([.!])$/, m => { const n = cod(m[1]); return n ? `Vous faites terriblement fondre ${n}${m[2] === "!" ? " !" : "."}` : null; });
    X(/^Your bite misses (.+)\.$/, m => { const n = cod(m[1]); return n ? `Votre morsure rate ${n}.` : null; });
    X(/^You break free of (.+)!$/, m => { const n = cod(m[1]); return n ? `Vous vous libérez ${de(n)} !` : null; });
    X(/^The (.+?) hits (.+) and shatters for extra damage(!*)$/, m => {
        const r = T1(`The ${m[1]} hits ${m[2]}.`); if (r === `The ${m[1]} hits ${m[2]}.`) return null;
        return `${r.replace(/\.$/, "")} et se brise, infligeant des dégâts supplémentaires${m[3] ? " " + m[3] : "."}`; });
    // Rencontre suivie d'une description : « You encounter 2 kobolds. A kobold is wielding … »
    const PARTICIPE = [[/, brandissant /g, " brandit "], [/, portant dans les mains /g, " tient "], [/, portant /g, " porte "], [/, avec en carquois /g, " a en carquois "],
        [/ et brandissant /g, " et brandit "], [/ et portant dans les mains /g, " et tient "], [/ et portant /g, " et porte "], [/ et avec en carquois /g, " et a en carquois "]];
    const estEnTrain = (sujet, reste) => {   // « A kobold is wielding X » → « Un kobold brandit X »
        const r = T1(`${sujet}, ${reste}`); if (r === `${sujet}, ${reste}`) return null;
        let t = r; for (const [re, v] of PARTICIPE) t = t.replace(re, v);
        return /brandissant|portant|avec en carquois/.test(t) ? null : majuscule(t);
    };
    X(/^(You encounter [^.]+\.) (An? [^.]+?|They) (?:is|are) ((?:wielding|wearing|carrying|quivering) .+)\.$/, m => {
        const a = traduit(m[1]); if (!a) return null;
        let b;
        if (m[2] === "They") { b = estEnTrain("a kobold", m[3]); if (b) b = b.replace(/^Un kobold/, "Il"); }
        else b = estEnTrain(m[2].replace(/^A/, "a"), m[3]);
        return b ? `${a} ${b}.` : null; });
    // Armes dansantes
    X(/^You encounter (an? dancing .+)\.$/, m => {
        const parts = m[1].split(/ and (?=an? dancing )/).map(p => {
            const o = T1(p.replace(/ dancing /, " ")); if (o === p.replace(/ dancing /, " ")) return null;
            return o + (/^une /.test(o) ? " dansante" : " dansant"); });
        if (parts.some(x => !x)) return null;
        return `Vous rencontrez ${parts.join(" et ")}.`; });
    // Monstre convoqué en nom propre majuscule : « a Hell Sentinel (summoned) »
    X(/^an? ([A-Z][\w' -]+) \(summoned\)$/, m => { const n = traduit("a " + m[1].toLowerCase()); return n ? `${n} (convoqué${/^une /.test(n) ? "e" : ""})` : null; });
    // Menu « préparer » (quiver) : « f - Zap: wand of flame (57) », « o - Abil: Berserk », « l - Evoke: +0 lightning rod (1/4) »
    const ACTION = { "Zap": "Utiliser", "Evoke": "Évoquer", "Abil": "Capacité" };
    X(/^([a-zA-Z] - )(Zap|Evoke|Abil): (.+)$/, m => { const o = T1(m[3]); return (o !== m[3] || /^[A-Z][\w' ]+$/.test(m[3])) ? `${m[1]}${ACTION[m[2]]} : ${o}` : null; });
    // Objet lié par Ashenzari : « c - the bound +0 helmet of X (worn) {…} »
    X(/^([a-zA-Z] - )the bound (.+)$/, m => {
        const ligne = m[1] + "the " + m[2], r = T1(ligne); if (r === ligne) return null;
        const f = /^[a-zA-Z] - (?:la |une |l’(?:amulette|armure|épée|arme))/.test(r);
        if (/\((?:portée?|arme)\)/.test(r)) return r.replace(/\((portée?|arme)\)/, (x, y) => `(${y === "arme" ? y : f ? "portée" : "porté"}, lié${f ? "e" : ""})`);
        return r + ` (lié${f ? "e" : ""})`; });

    globalThis.DCSS_TRADUCTION_REGLES = (globalThis.DCSS_TRADUCTION_REGLES || []).concat(R);
})();
