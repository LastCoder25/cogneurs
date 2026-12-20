# Étude (20/12) — Slay the Spire, nos modes, et la place des cogneurs

Statut : étude de conception, AUCUN code. Sources web = guides de fans et interviews (pas de postmortem officiel trouvé) : à lire comme indicatif.

## 1. Slay the Spire : ce qui compte vraiment
- **Tout tourne autour du run** : 1 personnage = 1 classe, ~75 cartes de classe (chiffre rapporté d'une interview du designer), carte de 3 actes (≈ 45-90 min), mort = retour au choix du personnage.
- **Deck bâti pendant le run** ; la puissance ne se garde PAS d'un run à l'autre : les concepteurs ont refusé le modèle « Hades » (puissance permanente), selon un guide de fans.
- **Méta-progression = variété, pas puissance** : ~3 paliers de cartes/reliques par personnage, débloqués au score cumulé (seuils rapportés : 300 / 750 / 1000 / 1500 / 2000), + Ascensions 1-20 (difficulté) par personnage. Le 2 (accès anticipé) remplace par la « Timeline » (contenu, personnages, événements).
- **Les synergies font les archétypes** : 3-4 archétypes par classe, reliques et cartes qui se répondent. Les cartes isolées pèsent peu ; c'est la combinaison qui gagne.
- **Le joueur décide à chaque tour** (main, énergie). Chez nous le combat est automatique : le joueur décide seulement à l'offre de cartes (3 choix) et, en manuel, au tour.
Sources : saschb2b.github.io/game-mechanics (ascension, design-tensions), pcgamer.com (cartes ~75 / « reduce the card pool »), gamedeveloper.com (Road to the IGF), wikipedia.

## 2. Notre structure aujourd'hui (lue dans le code)
| Élément | Fait |
|---|---|
| Unité de jeu | le COGNEUR persistant (niv. 1→100, réincarnations, équipement, coffre, ≤ 5 par race) |
| Traversée / expédition | le double « depuis zéro » (`expBlank`) : seul le NIVEAU (stats), la race et l'apparence entrent ; ni cartes, ni arme, ni équipement du cogneur |
| Méta-progression de run | XP de classe PAR COMPTE et par classe (`st.xcx`, niv. 1→10) ; cartes de classe débloquées par niveau (`XCU`) ; 1 carte solo par classe passe aux cogneurs normaux dès le niv. 5 de classe (`CLSOLO`) |
| Courbe | niv. 10 de classe = 2 430 XP ; une Traversée réussie rang 1 ≈ 260 XP (≈ 9-10 Traversées), une expédition 10/10 ≈ 130×(1+0,04·palier) (≈ 15 à 30 expéditions) ; ≈ 55-60 runs pour les 6 classes |
| Contenu de classe | ≈ 9-13 cartes de soutien par classe + 1 carte solo ; le reste vient du pool général de montée de niveau |

## 3. Le désaccord « Traversée vs liste de cogneurs » (calculé)
Corvées quotidiennes PAR cogneur (constantes du code, estimation) : 10 combats (`FIGHTS`) + 1 donjon + 1 tournoi du jour + 1 à 3 expéditions (1 jeton / 8 h) + Tour 1/7 + Traversée (illimitée, récompenses 1×/jour) ≈ 14-16 actions. À 5 cogneurs ≈ 70-80 actions/jour, à 2 races ≈ 150. Slay the Spire : 1 run à la fois.
Conséquences : (a) tout multiplie par N cogneurs sauf la Traversée, qui n'utilise qu'un cogneur « vidé » ; (b) l'équipement, la Forge, les prix de tournoi n'ont AUCUN effet dans les runs ; (c) la maîtrise de classe étant par compte, 5 cogneurs de la même classe ne se différencient pas ; (d) le joueur qui aime « plusieurs cogneurs à spécialiser » n'a pas de lien entre cette spécialisation et le mode le plus Slay-the-Spire du jeu.

## 4. Inventaire des modes
| Mode | Rôle | Lien avec classes/styles | Verdict |
|---|---|---|---|
| Combats à jetons | boucle d'XP quotidienne, butin | cartes de niveau (pool général) | garder (base) |
| Grand donjon (1/jour/cogneur) | renforcer le cogneur (cartes de donjon, renforts) | aucun | garder en « plus » (idée du responsable) |
| Traversée solo (+ duo) | LE run à la Slay the Spire | XP de classe, offres de classe | cœur candidat |
| Expéditions duo/3v3/5v5 | même moteur de run, 10 vagues linéaires, équipe | XP de classe, cartes de soutien | doublon partiel de la Traversée : à fusionner en « format équipe » du même run |
| Tournois (jour, Coupes, relais, mêlée, Grand, Championnat) | classement calibré, 1 pièce au champion | aucun | 6 variantes d'un même tableau : garder le jour + 1-2 événements, le reste = habillage |
| Tour (hebdo) et Endurance | enchaînement jusqu'à la chute, Renommée | aucun | quasi identiques : fusion candidate (Boss du monde et Défi du vieux maître : non réexaminés ici) |
| Duels (Boulon, amis), manuel | expression du joueur, social | cartes du cogneur | garder, léger |
| Forge, Atelier, costumes, Reliquaire | puits d'éclats / cosmétique | — | garder |

## 5. Trois trajectoires
- **A — Slay the Spire pur** : 1 héros par race×classe, Traversée centrale, donjons en bonus. Supprime les 5 cogneurs, l'équipement, la réincarnation, les tournois : réécriture totale. NON recommandé.
- **B — Deux piliers** : cogneurs persistants inchangés + Traversée/expédition = laboratoire de classes dont les déblocages (cartes par style) alimentent le pool du compte, donc les récompenses des cogneurs normaux. Peu coûteux (CLSOLO est déjà le prototype). Défaut : le run ignore toujours le cogneur.
- **C — B + lien cogneur → run** (RECOMMANDÉE) : chaque cogneur a une classe et un STYLE d'orientation ; il entre dans le run avec cette identité (+ éventuellement 1 « relique de signature » tirée de son arme) et gagne sa PROPRE maîtrise de style ; en mode normal, l'orientation pondère ses offres et active le bonus 3/5/7 (déjà codé en expédition : +10/+20/+32 %). Les 5 cogneurs d'une race deviennent 5 spécialisations.

## 6. Condition de réussite (mesurée, pas supposée)
Mes mesures du 20/12 : une carte isolée ne pèse rien (écarts ≈ ±7 pts, dilution du deck, tirage d'action ∝ puissance^8). Il faut des synergies À SEUILS (type 3/5/7 de TFT / Backpack Battles, plus adaptées à un combat automatique que le tour par tour de STS) et des déclencheurs déterministes. Procédure : prototyper UN style (≈ 8 cartes + bonus de seuil) ; critère : style pur ≥ +15 pts contre mixte à même niveau (N ≥ 100) ; seulement ensuite généraliser (≈ 700 cartes si 6 races × 6 classes × 3 styles × 8 : générateur par modèles, humain d'abord).

## 7. Décisions à prendre
1. Trajectoire B ou C ? 2. Maîtrise de style : par compte (cartes) + par cogneur (style) ? 3. Fusionner Tour/Endurance et Expédition/Traversée ? 4. Prototype : quel style en premier (suggestion : Empoisonneur « poison cumulatif »).
