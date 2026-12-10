#!/usr/bin/env python3
"""Contrôle qualité de export/tout.json (à lancer avant chaque version, après outils/exporter.js).
Inspiré de i18n-check : cases à trous cohérentes, sigles, typographie, longueur des libellés, textes restés identiques.
Usage : python3 outils/verifier.py [--tout]   (sans --tout : 15 exemples par contrôle)"""
import json, re, sys, collections, os
racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tout = json.load(open(os.path.join(racine, "export", "tout.json"), encoding="utf-8"))
LIM = None if "--tout" in sys.argv else 15
pb = collections.defaultdict(list)
GRAMMAIRES = ("graffitis_et_couleurs", "titres", "noms_aleatoires")   # syntaxe {ms} @…@ : pas de contrôle de cases
# Largeur réelle des colonnes du jeu : compétences 20 (skill-menu.cc NAME_SIZE), capacités 31 (ability.cc),
# statuts de la barre latérale : anglais + 2.
LARGEUR = {"lex_libelles": 20, "libelles": 20, "noms_capacites": 31}

for cat, d in tout.items():
    for en, fr in d.items():
        if not isinstance(fr, str):
            continue
        for v in fr.split("¦"):
            v = re.sub(r"\{\{.*?\}\}", "", v)   # code Lua du jeu ({{ … }}) : pas du texte
            # Cases à trous : un numéro de case français ne dépasse pas le nombre de cases anglaises.
            if cat == "messages_a_trous":
                n = len(re.findall(r"\{\w+\}", en))
                idx = [int(x) for x in re.findall(r"\{[A-Za-z]+(\d)\}", v)]
                if idx and max(idx) > n:
                    pb["case inexistante"].append((cat, en, v))
            if cat.startswith(GRAMMAIRES):
                continue
            # Sigles du jeu en anglais (jamais CA, PV, PM, NX).
            if re.search(r"\b(?:CA|PV|PM|NX)\b", v) and not re.search(r"\b(?:CA|PV|PM|NX)\b", en):
                pb["sigle français"].append((cat, en, v))
            # Typographie : apostrophe droite, guillemets droits, pas d'espace avant ! ? ; (les « : » de touches sont tolérés).
            if re.search(r"[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]", v) and not re.search(r"[A-Za-z]'[A-Za-z]", en):
                pb["apostrophe droite"].append((cat, en, v))
            if re.search(r'"[^"<>]{2,}"', v) and not re.search(r'"', en):
                pb["guillemets droits"].append((cat, en, v))
            if re.search(r"[a-zà-ÿ»)][!?;]", v) and not cat.startswith("citations") and not re.search(r"« ?[\w-]+[!?] ?»", v):
                pb["espace manquante avant ! ? ;"].append((cat, en, v))
            # Nombres : ceux de l'anglais doivent rester.
            ne, nf = sorted(re.findall(r"\d+", en)), sorted(re.findall(r"\d+", v))
            if ne and ne != nf and not cat.startswith(("phrases_touches", "citations")) and not (set(ne) - set(nf) <= {"1"}):   # « 1 » s'écrit souvent « un »
                pb["nombres différents"].append((cat, en, v))
            # Longueur des libellés d'interface.
            if (cat in LARGEUR and len(v) > max(LARGEUR[cat], len(en) + 2)) or (cat == "statuts_lumieres" and len(v) > len(en) + 2):
                pb["libellé trop long"].append((cat, en, v))

total = sum(len(t) for t in tout.values())
print(f"{total} textes contrôlés")
for k, l in sorted(pb.items(), key=lambda x: -len(x[1])):
    print(f"\n== {k} : {len(l)}")
    for cat, en, v in l[:LIM]:
        print(f"  [{cat}] {en[:80]!r}\n      → {v[:100]!r}")
sys.exit(1 if pb else 0)
