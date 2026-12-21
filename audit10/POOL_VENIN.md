# Pool « Venin cumulatif » (Empoisonneur humain) — brouillon du 21/12
Objectif : 20 cartes (6 existantes + 14 à écrire), rareté par exemplaire sauf pivots (rareté unique). Déblocage : 30 cartes de la classe (10 par style) au niveau 1, +3 par niveau de classe jusqu'à 60.
Existantes : Nuée venimeuse, Goutte à goutte, Dose double, Concentré, Catalyseur, Festin de venin.
À écrire (idées, rien codé) : EMPILER — Crachat acide (1 marqueur, recharge courte), Morsure du serpent (technique d'arme, +1 marqueur), Spores (zone, 1 marqueur chacun), Piqûre perfide (1 marqueur/3 coups) ; AMPLIFIER — Toxine résistante (le poison ignore l'esquive), Venin tenace (+2 tours de poison), Poison contagieux (marqueurs propagés à la mort) ; DÉCLENCHER — Crise (consomme les marqueurs : dégâts par marqueur), Pic de venin (déclenche sans consommer), Septicémie (doublement conditionnel à 4 marqueurs) ; SOUTENIR — Antidote (purge l'allié, garde 1 marqueur sur l'ennemi), Peau toxique (épines de poison), Sang-froid (réduit les dégâts reçus selon les marqueurs de l'ennemi), Cuve (réserve de marqueurs pour le prochain combat de la Traversée).
Pivots à rareté unique : Catalyseur, Crise, Septicémie, Contagion.

## Propositions du 21/12 (en attente de choix)
Styles candidats pour l'Empoisonneur : A Venin cumulatif (empiler, amplifier, déclencher) ; B Malédictions (affaiblir : −dégâts, −vitesse, marques, cibles qui se punissent) ; C Alchimiste (poisons en zone, gaz, bombes, potions, soin tiré du poison) ; D Peste (contagion : le poison saute d'une cible à l'autre, mort = explosion) ; E Assassin (poison + coups critiques, exécution des cibles empoisonnées) ; F Dompteur de serpents (familiers venimeux). Recommandation : A, B, C (déjà amorcés) — D et E en réserve.
Raretés : cartes de base = communes, améliorables (5 raretés) ; cartes d'engrenage = peu commune/rare, 3 raretés (rare → légendaire) ; pivots = rareté UNIQUE (rare ou épique) sans variante ; 2 à 3 « signatures » légendaires par style, uniquement ainsi. Courbe de drop : niveau de classe + progression du run (étage/jour), pas le niveau du cogneur.

## Règle de conception SOLO + MULTI (21/12, demande du responsable)
Chaque carte est écrite UNE fois, avec un comportement défini pour les deux contextes :
1. Données, pas de code propre à un mode : champs génériques lus par les deux moteurs (duel `simulate` et mêlée `simulateMelee`), comme RPX/MARK (facteur, marqueurs, durée, déclencheur).
2. Portée explicite `tg` : 'self' | 'foe' (la cible visée) | 'foes' (toute l'équipe adverse) | 'ally' | 'allies'. En solo : 'ally' se replie sur soi, 'allies' sur soi, 'foes' sur l'adversaire unique. En multi : la vraie portée, effet dilué par le nombre (formule d'équipe XSK) et plafonné.
3. Choix de cible multi : « le plus dangereux » (comme XSUP) ou « le plus empoisonné » ; en solo la cible est unique : la carte doit rester utile.
4. Marqueurs : propriétaire (`d.poo`) et compteur par cible ; en équipe les marqueurs posés par un allié comptent pour les réactions d'équipe (« 🤝 Combo d'équipe »).
5. Test de recette par carte : 1 lancer en duel, 1 en mêlée 3v3, sans erreur ; ablation mesurée aux deux endroits.
6. Textes : une seule description avec la mention de portée en pastille (🎯 1 cible / 👥 Équipe) ; le niveau de classe/style voyage dans la clé (déjà : classe:style:nc:ns).
