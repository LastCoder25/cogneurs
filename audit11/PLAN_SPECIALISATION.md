# Plan de spécialisation des cogneurs (30/12) — points de stats, prérequis, passifs, adaptation des cartes

Statut : PROPOSITION, rien de codé. Sources : mesures du 30/12 (t_fm, t_pur, t_abl, t_duelfm, SPEC, PV par Force), CLAUDE.md.

## 1. Constats mesurés (point de départ)
- Force et Magie sont quasi identiques aux niv. 1-10 (écart ≈ 1) ; l'écart se creuse dès le niv. 30 et devient net au niv. 60 (Magie 54 contre Force 23 pour un cogneur de sorts). La Magie croît plus vite que la Force pour tous les profils.
- Duel direct mage (sorts) contre guerrier PUR (arme, techniques, compétences, sans sorts) : le mage gagne 94 % au niv. 30 avant les ×3 de techniques (v1.1147), 73 % après ; plateau ≈ 66-70 % quels que soient les leviers de dégâts, de PV, de bonus de spécialisation (symétriques).
- Cause : un sort apporte des EFFETS (contrôle, armure, dégâts sur la durée, soins) que la Magie ne conditionne pas ; une action martiale n'apporte que des dégâts. Un guerrier qui lance un sort de contrôle obtient donc quasiment le même effet qu'un mage.
- Les modes calibrés sur le cogneur (jetons, tournois, donjons) neutralisent l'écart ; il compte pour les duels entre amis, la Traversée, le multi.

## 2. Principe directeur : l'EFFICACITÉ D'UNE CARTE DÉPEND DE LA STAT QUI LA PORTE
- Sorts : dégâts ET effets (chance de contrôle, % d'armure, soin, durée) × `effM = clamp(Magie ÷ seuil de la carte, 0,4 → 1,25)`.
- Armes, techniques, compétences martiales : dégâts ET effets × `effF` selon la Force (déjà fait pour les dégâts : FMF, v1.1146).
- Seuil de la carte = Magie (ou Force) typique du niveau × coefficient de rareté : commun 0,6 · peu commun 0,8 · rare 1,0 · épique 1,2 · légendaire 1,4. Les cartes de contrôle léger ont un seuil bas (0,6-0,8) pour rester accessibles à un guerrier ; les gros dégâts et gros effets ont un seuil haut (1,2-1,4).
- C'est un prérequis DOUX (efficacité réduite) plutôt qu'une interdiction : aucune carte n'est refusée à l'offre, mais la carte affiche « Magie requise 18 (tu as 11) : effet ×0,6 ». Évite les offres mortes et garde le « on peut changer de voie ».

## 3. Moyens de faire diverger les stats (sans quoi 2 n'a pas d'effet avant le niv. 30)
1. POINTS DE STATS : 2-3 par niveau (PV, Force, Magie, Agilité, Vitesse) ; la valeur d'un point est réglée pour qu'un investissement total = +40-60 % de la stat au même niveau (croissance naturelle ≈ 0,3 Force/niveau : sans échelle, les points écrasent tout) ; auto-répartition suggérée (selon les cartes) + préréglages ; remise à zéro à la réincarnation (et aux éclats ✨ ?) ; sauvegardes existantes : points rétroactifs répartis auto ; rivaux répartis selon leur style.
2. PRÉREQUIS D'ÉQUIPEMENT : lourd (Force : PV, armure), cuir (Agilité/Vitesse), tissu (Magie) ; même logique douce (stats de la pièce ×effM si la stat du porteur est sous le prérequis) ; s'appuie sur les panoplies Brute/Défense/Agilité/Arcane.
3. PASSIFS À COMPROMIS : « Armure lourde » +40 % PV −25 % Agilité/Vitesse, « Esprit vif » +Magie −Force… (la Vitesse règle la fréquence d'action : −25 % coûte de vraies actions). PASSIFS % PV : il en existe déjà (Colosse, Immortel) ; en ajouter 2-3 du type « +x % PV par carte martiale équipée ».
4. PV PAR FORCE (modeste, ex. 1-3 PV par point) : utile surtout au niv. 60 (mesuré) ; à n'ajouter qu'après 1.
5. DÉFENSE PHYSIQUE / MAGIQUE (phase 2) : armures lourdes réduisent les coups, robes réduisent les sorts ; 2 stats de plus.
6. ENDURANCE / MANA : reportés (5-6 actions par combat : ressource jamais vide).

## 4. Adaptation par catégorie de carte
| Catégorie | Changement |
|---|---|
| Sorts de base d'élément (feu/givre/foudre/poison, 101 humains + races) | seuil de Magie par rareté ; effets (étourdir, armure, DoT, soins) × effM ; quelques sorts de CONTRÔLE léger à seuil bas pour les guerriers |
| Sorts martiaux de classe `ms` (140) | seuil de Force (comme les armes) ; leurs effets (armure, étourdissement, vol de vie) × effF |
| Techniques d'arme (30) et compétences martiales (Bond, Ombre, Filet, Chapardage, Rafale) | seuil de Force ; effets × effF ; ajouter de l'armure/contrôle/saignement durable à davantage de techniques ; techniques communes et légendaires manquantes ; famille souple et distance à compléter (audit du 30/12) |
| Passifs | catalogue de passifs à compromis de stats et « % PV » ; passifs qui lisent Force/Magie (déjà RPX) ; ceux de classe : Tank (PV↑ Agilité↓), Mage (Magie↑ PV↓) |
| Équipement | prérequis de stats par type (lourd/cuir/tissu) ; stats principales alignées sur le type ; panoplies déjà alignées sur les 4 styles |
| Cartes de donjon (Grand donjon) | passifs et sorts de donjon : même règle d'efficacité ; ajouter quelques cartes de donjon à compromis ; renforts (+5-25 %) inchangés |
| Cartes de la Traversée (archétypes 60 par style, cartes de classe) | les styles martiaux (Tank/Mêlée/Distance) lisent la Force, les styles de sorts la Magie ; archétypes hybrides (tank qui lance des sorts) rendus possibles par les points de stats |
| Ultimes | inchangés (barre de charge) ; seuils éventuels plus tard |
| Familiers | inchangés (suivent le maître) |

## 5. Étapes, mesures, risques
1. Prototype au banc (sans interface) : points de stats simulés (mage tout Magie, guerrier tout Force/PV), valeur du point réglée ; critère : mage pur ≈ 60 % contre guerrier pur à 10/30/60, hybride ≈ 50 %.
2. `effM`/`effF` sur les effets de sorts et de techniques (interrupteur) + affichage « requis/ton niveau » sur les cartes ; mesure par carte (t_abl).
3. Écran d'attribution des points au niveau gagné (1 rangée, préréglages, auto) ; rivaux ; migration.
4. Prérequis d'équipement et passifs à compromis ; Règles/tuto/Glossaire.
5. Revue UX/CSS, toutes races (Force typique par race : orc/golem plus fort, Esprit/robot plus faible), remesure Traversée solo/duo/équipe, Grand donjon.
Risques : inflation de stats (combiner points + PV par Force + passifs % + équipement) ; texte verbeux sur les cartes (garder des pastilles) ; rivaux et calibrage à refaire ; combat manuel ; coût de calcul du ⚡ (power() lit les stats).

## 6. Ajout (30/12) — passifs : prérequis doux comme les sorts
Chaque passif porte une AFFINITÉ (F, M ou neutre) et un SEUIL (stat typique du niveau × coefficient de rareté) ; sa valeur est multipliée par `clamp(stat ÷ seuil, 0,6 → 1,4)`. Un passif orienté guerrier (régénération, vampirisme, épines, riposte, petits boucliers physiques) vaut plus avec de la Force ; un passif orienté mage (bouclier de mana, puissance de sorts, recharges) vaut plus avec de la Magie ; la carte affiche « Force requise 12 (tu as 8) : effet ×0,7 ». Pas de verrou dur : on peut toujours prendre la carte et changer de voie. Table d'affinités par catégorie d'effet (RPX/PVXT/ARMH), un seul point d'entrée dans les deux moteurs.
