# Bilan final de la roadmap (v1.539, 15/12)

## Simulation finale
| Vérification | Résultat |
|---|---|
| Endurance du moteur : 600 duels + 150 mêlées (1 à 5 par camp), 6 races, niv. 1-100 | 0 exception, 0 dégât non numérique, toutes les fins valides |
| Partie réelle dans le navigateur, 326 px (création → 11 combats → plus de jetons) | 0 erreur ; cartes, butin, Équiper/Recycler, niveaux OK |
| Partie réelle 390 px | 0 erreur du jeu (le script s'est arrêté : un combat à ×1 a duré plus de 30 s) |
| Captures de milieu de partie (niv. 45/35/25) à 326/360/390 px | 0 erreur ; accueil, fiche, équipement, adversaires, donjons, Domaine lisibles |
| Régressions (expédition à 2 clients, ami de test, équipe 3v3, Forge, dégâts) | 0 erreur |

## Profils joueurs (banc, 12 vies × 20 duels = 240 combats par case, rivaux bruts +8 niveaux, bruit ±5 pts)
Victoires en %. Seuls les écarts entre profils comptent.

| Profil | niv. 10 | niv. 30 | niv. 50 | niv. 70 | niv. 90 |
|---|---|---|---|---|---|
| Hasard (éparpillé) | 12 | 59 | 44 | 11 | 15 |
| Optimisateur (⚡) | 14 | 59 | 50 | 6 | 26 |
| Spécialiste armes | 13 | 73 | 48 | 15 | 25 |
| Spécialiste sorts | **5** | 72 | **61** | **28** | **36** |
| Spécialiste familiers | 15 | 72 | 47 | 21 | 22 |
| Tank (passifs) | 16 | 75 | 57 | 12 | 29 |

- Les spécialistes battent l'éparpillé de +5 à +21 pts dès le niv. 30 : l'objectif « la spécialisation paie » est atteint.
- Sorts : le spécialiste est très faible au niv. 10 (−7 pts) et le plus fort ensuite.
- L'optimisateur qui choisit d'après le ⚡ fait à peine mieux que le hasard. Le ⚡ classe bien les cartes une par une, mais ne guide pas vers un plan d'ensemble.

## Corrigé dans cette passe (v1.539)
- Une arme proposée au niveau affichait « Gourdin de base » avec la pastille « Peu commun ». La pastille suit maintenant la rareté réelle de l'exemplaire.
- « 3 (1 places) » est devenu « 1 place ».

## Questions pour le responsable
1. Spécialiste sorts trop faible au début (niv. 1-15) : renforcer les premiers sorts, ou l'accepter comme un investissement ?
2. Expédition « au long cours » et « relique de duo » (construction commune) : il faut décider de leur forme avant de les coder.
3. Invitation en direct : à essayer avec un vrai ami (jamais testée sur le vrai réseau).
4. Sorts d'entraide dans la mêlée, le relais et les tournois par équipe : idée notée pour plus tard.

## Points à surveiller
- Duo classique un peu facile pour un optimisateur (63-75 %).
- Une équipe de 3 mages est injouable (voulu : classe d'équipe).
- Les combats à ×1 durent parfois plus de 30 s au niveau 2, avec « Passer » verrouillé au début.
