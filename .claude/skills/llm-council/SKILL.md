---
name: llm-council
description: Conseil de LLM pour les décisions difficiles ou à fort enjeu (équilibrage contesté, choix d'architecture, arbitrage de conception, idée du responsable à challenger, bug dont la cause reste incertaine). Plusieurs sous-agents (modèles différents) répondent chacun de leur côté, se critiquent à l'aveugle, puis un président synthétise. À utiliser quand une seule réponse risque d'être biaisée ; pas pour les tâches simples.
---

# LLM Council

## Quand l'utiliser
- Décision de conception ou d'équilibrage où plusieurs options se défendent, ou irréversible/coûteuse.
- Idée du responsable à critiquer (règle « esprit critique constructif »).
- Diagnostic dont la cause reste incertaine après une 1re enquête.
- Jamais pour une tâche mécanique, une mesure, un correctif évident (coût en tokens ×5 à ×8).

## Procédure
1. **Cadrer** la question en un texte autonome : contexte du jeu utile, contraintes (CLAUDE.md), options connues, ce qui est déjà mesuré. Ne pas y glisser ma préférence (sinon biais).
2. **Étape 1 — avis indépendants.** Lancer 4 ou 5 agents EN PARALLÈLE (un seul message, plusieurs appels Agent), même question, `model` différents (opus, sonnet, haiku, fable si disponible) et un angle imposé chacun : (a) avocat de l'option A, (b) avocat de l'option B, (c) sceptique/risques et cas limites, (d) joueur/UX, (e) technique/coût de mise en œuvre. Chaque agent répond en ≤ 250 mots : recommandation, 3 raisons, 1 risque. Ils n'ont pas accès aux réponses des autres.
3. **Étape 2 — revue à l'aveugle.** Retirer les noms/modèles, étiqueter A, B, C, D. Lancer 2-3 agents qui classent les réponses (meilleure → pire), citent l'erreur ou l'angle mort le plus grave de chacune, et disent ce qui manque à toutes.
4. **Étape 3 — président.** Moi (ou un agent opus) : synthèse = décision recommandée, points d'accord, désaccords restants, ce qui reste à MESURER. Ne pas voter à la majorité : peser les arguments, privilégier ce que le code ou une mesure peut vérifier.
5. **Rendre compte** au responsable en français, court : question, décision, 2-3 raisons, désaccord principal, mesure à faire. Si un avis repose sur un fait du code, le vérifier avant de s'y fier.

## Garde-fous
- Les agents ne modifient aucun fichier et ne publient rien (consigne explicite dans leur prompt : lecture seule).
- Le conseil éclaire ; la décision finale reste au responsable pour ce qui lui est réservé (CLAUDE.md).
- Pas de données privées ni de secrets dans les prompts.
