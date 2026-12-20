# Répartition des cartes existantes par classe et par style (proposition du 20/12, rien de codé)

Constat clé : en Traversée SOLO les cartes de soutien (XSUP : 58 cartes, dont tous les buffs/soins/provocations) ne sont PAS proposées (js/81 : « en solo, pas de carte de soutien », le duel ne les lit pas). Les classes n'ont donc, seules, que des cartes générales + une carte « de classe » 6 fois sur 10. Il faut donc (a) des cartes de classe qui marchent en solo, (b) des pools exclusifs. Armes : la proposition de nouvelles armes (`wn`) passe pour Soigneur/Mage/Empoisonneur (filtre `!xcMagic`).

Légende : ✔ existe (humain) · ✚ à créer · ⇄ partagée avec une 2ᵉ classe (au plus 2).

## 🛡️ TANK (PV, encaisse) — éléments offensifs ×0,5
| Style | Cartes existantes | À créer |
|---|---|---|
| **Rempart (épines/riposte)** | ✔ Épines, ✔ Riposte, ✔ Peau de pierre, ✔ Bouclier (coup de bouclier), ✔ Posture de défi, ✔ Rugissement, ✔ Garde du corps, ✔ Provocation, ✔ Défi, ✔ Filet (contrôle), ✔ Séisme, familier ✔ Sanglier/Ours | Mur d'épines (renvoi qui monte), Contre-attaque de bouclier |
| **Endurance (régénération)** | ✔ Bon souffle, ✔ Phénix, ✔ Colosse (PV), ✔ Tête de mule (PV ×2,2), ✔ Potion, ✔ Carapace, ✔ Rempart, ✔ Couverture, ✔ Égide, familier ✔ Biche (soin) ⇄ Soigneur | Régénération passive en %, Second souffle (tank), Aura de fer |
| **Esquive (contre)** | ✔ Acrobate, ✔ Souplesse d'anguille (Agilité) ⇄ Distance, ✔ Feinte, ✔ Coup bas, ✔ Pieds légers ⇄ Distance/Duelliste, familier ✔ Renard (très dur à toucher) | Esquive parfaite (1 coup sur 3), Contre sur esquive |

## ⚔️ MÊLÉE (Force) — sorts d'éléments ×0,5, pas de soin
| Style | Existantes | À créer |
|---|---|---|
| **Berserker** | ✔ Force de taureau, ✔ Rage, ✔ Hargne, ✔ Vampirisme, ✔ Pyromane (coups enflamment), ✔ Coup d'avance, ✔ Bourreau, ✔ Taillade (saignement), ✔ Charge, familier ✔ Loup | Fureur sanglante (dégâts selon PV perdus), Soif de sang |
| **Duelliste (critiques, enchaînements)** | ✔ Œil aiguisé, ✔ Fine lame, ✔ Rafale, ✔ Frappe de l'ombre, ✔ Estoc, ✔ Marque du chasseur, ✔ Élan partagé, ✔ Pieds légers ⇄ Distance, ✔ Souplesse ⇄ Tank/Distance | Enchaînement (combo qui monte), Parade-riposte |
| **Briseur (garde, étourdissement)** | ✔ Fendre, ✔ Fracas, ✔ Brise-os, ✔ Bond écrasant, ✔ Rompre la garde, ✔ Entaille, ✔ Fissure, ✔ Coup fatal | Casse-armure (cumul), Frappe sismique |

## 🏹 DISTANCE (Agilité/Vitesse)
| Style | Existantes | À créer |
|---|---|---|
| **Tireur d'élite** | ✔ Œil aiguisé ⇄ Mêlée, ✔ Tir visé, ✔ Tir précis, ✔ Tir du traqueur, ✔ Œil de faucon, ✔ Percée, ✔ Coup d'avance | Balle perforante, Concentration (crit croissant) |
| **Volée** | ✔ Rafale, ✔ Pluie de flèches, ✔ Volée, ✔ Pieds légers (Vitesse), ✔ Flèche empoisonnée ⇄ Empoisonneur, ✔ Tir de couverture | Carquois sans fond, Tir multiple |
| **Piégeur / Harceleur** | ✔ Souplesse d'anguille (Agilité), ✔ Acrobate ⇄ Tank, ✔ Filet ⇄ Tank, ✔ Bombe, ✔ Piège, ✔ Repousse, ✔ Harcèlement, ✔ Tir de repli, familier ✔ Chat | Pièges à mâchoires (saignement), Fumigène (esquive) |

## 💚 SOIGNEUR (Magie, offensive faible) — attaques ×0,5, soins ×1,4 ; combat LONG, polyvalent « moyen partout »
| Style | Existantes | À créer |
|---|---|---|
| **Soutien (soins)** | ✔ Soin du compagnon, ✔ Soin de groupe, ✔ Soin d'urgence, ✔ Ferveur, ✔ Renouveau, ✔ Aura apaisante, ✔ Purification, ✔ Lien vital, ✔ Premiers secours, ✔ Bon souffle, ✔ Potion, familier ✔ Biche | **SORTS de soin pour soi (solo)** : Soin, Cercle de vie, Aura régénérante |
| **Bénédictions (buffs)** | ✔ Bénédiction, ✔ Hymne guerrier, ✔ Hâte, ✔ Célérité, ✔ Surcharge, ✔ Protection, ✔ Barrière arcanique, ✔ Ordre de bataille | Buffs qui s'appliquent à SOI en solo (Hâte, Rage bénie, Bouclier de lumière) |
| **Lumière (soin → dégâts)** | ✔ Lame de l'aurore, ✔ Vampirisme, ✔ Drain d'âme, ✔ Baiser glacé (givre vampirique) ⇄ Mage, ✔ Feu vampirique ⇄ Mage | Châtiment (soin converti en dégâts), Jugement sacré |

## ✨ MAGE (Magie) — soins ×0,5, attaques ×1,3
| Style | Existantes | À créer |
|---|---|---|
| **Pyromane** | ✔ Boule de feu, ✔ Météore, ✔ Lance ardente, ✔ Rideau de flammes, ✔ Déflagration, ✔ Tornade de feu, ✔ Savoir arcanique | Fournaise (brûlure qui cumule), Maître du feu |
| **Cryomancien** | ✔ Souffle de givre, ✔ Pointe de glace, ✔ Linceul de givre, ✔ Éclat polaire, ✔ Cage de glace, ✔ Chaîne de glace, ✔ Tornade de givre, ✔ Brume glaciale, ✔ Comète de glace | Hiver éternel, Brisure renforcée |
| **Arcaniste (foudre, temps)** | ✔ Éclair, ✔ Arc électrique, ✔ Chaîne d'éclairs, ✔ Orage, ✔ Arrêt du temps, ✔ Trou noir, ✔ Tempête, ✔ Foudre glacée, ✔ Comète orageuse, ✔ Nova arcanique, ✔ Trait du néant, ✔ Foudre en chaîne | Condensateur (recharge réduite), Surcharge arcanique |
Les RÉACTIONS (choc thermique feu+givre, conduction foudre+gel…) récompensent le mixage de deux styles : c'est la voie « run mixte ».

## 🧪 EMPOISONNEUR (Magie/Agilité) — éléments feu/givre/foudre ×0,6, poison ×1,4 ; combat LONG
| Style | Existantes | À créer |
|---|---|---|
| **Poison cumulatif** | ✔ Nuage toxique, ✔ Dard venimeux, ✔ Toxine mortelle, ✔ Putréfaction, ✔ Venin cumulé, ✔ Flèche empoisonnée ⇄ Distance, ✔ Nuée toxique, ✔ Miasme | Poison qui accélère, Immunité au poison, Toxine rémanente |
| **Malédictions** | ✔ Fléau, ✔ Malédiction, ✔ Lenteur, ✔ Brise-armure, ✔ Entrave, ✔ Éclipse, ✔ Gel, ✔ Harcèlement ⇄ Distance | Affaiblissement (−PV max), Marque de mort |
| **Alchimiste** | ✔ Gaz explosif, ✔ Foudre toxique, ✔ Bombe, ✔ Frappe de l'ombre, ✔ Coup bas (×2 sur empoisonné), ✔ Potion, ✔ Vampirisme (poison) | Fioles (soin tiré du poison), Réaction en chaîne, Serpent familier |

## Boosters de stats (une carte = 1 ou 2 classes)
- Force de taureau (Force) → **Mêlée** (+ Tank « lourd » au besoin) · Savoir arcanique (Magie) → **Mage, Soigneur, Empoisonneur** · Souplesse d'anguille (Agilité) → **Distance, Tank Esquive** · Pieds légers (Vitesse) → **Distance, Mêlée Duelliste** · Colosse (PV ×1,33), Tête de mule (PV ×2,2) → **Tank** (Colosse aussi Soigneur).
- Cartes retirées des classes : Régénération (jetons, sans effet en run), Chapardage (monstres sans arme).

## Familiers par classe
Tank : Sanglier, Ours · Mêlée : Loup, Chien · Distance : Chat, Renard · Soigneur : Biche · Mage/Empoisonneur : Chat (ou familiers de race) ; Lien de meute / Hurlement du chef : Mêlée et Distance.

## Cartes à créer (estimation)
≈ 3 à 4 par style (18 styles) + SORTS DE SOIN pour soi (Soigneur solo) + buffs applicables à soi en solo : ≈ 60-75 cartes. Les 58 cartes de soutien actuelles resteraient pour les modes en équipe ; en SOLO il faut des équivalents qui agissent sur soi.

## Mécanique proposée
1. Offres : les 3 cartes viennent UNIQUEMENT du pool de la classe (≈ 25-30 cartes), pondéré vers les styles déjà choisis ; la 1ʳᵉ carte de chaque style garantie dans les premières offres.
2. Bonus de style à 3 / 5 / 7 cartes du même style (comme les panoplies) : se spécialiser se mérite ; sans bon tirage le run est plus dur.
3. Affinités : multiplicateurs d'élément/soin par classe (voir titres).
4. Armes : verrouillées au départ ; seulement `wq` (rareté) et `wev` (évolution), jamais `wn` ni remplacement.
5. Solo : chaque style doit pouvoir gagner seul ; mesure au banc (cible : style spécialisé ≥ 40-50 % de réussite, mixte 20-30 %).
