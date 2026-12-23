# Plan de réalisation — Noël 2026
Ce plan complète AGENTS.md et CDC.md. Il prévaut sur l'instruction de réaliser les deux expériences en une seule tâche. Ne pas développer au-delà de la phase demandée. Références à lire : CDC.md, AGENTS.md, chest-rare.png, chest-ultimate.png, storyboard.png. Les images sont des références artistiques, pas des assets à afficher. Le CDC prévaut sur les incohérences du storyboard.

## Phase 1 — Analyse et direction artistique
Sans coder, vérifier les cinq fichiers, inspecter réellement les images, proposer une architecture statique simple et un storyboard écran par écran pour chaque expérience. Décrire précisément la géométrie du coffre, matériaux PBR, éclairage, caméra, animation et effets de l'éveil. Identifier les risques mobiles et proposer les tests. Réponse concise, aucune modification du dépôt. Attendre validation.

## Phase 2 — The Second Awakening
Implémenter uniquement awakening/ et les utilitaires nécessaires. Respecter les textes et le maintien de 5 secondes. Tester sur viewport mobile, produire captures des états initial, maintien et final si possible. Préparer PR sans fusion automatique. Attendre validation.

## Phase 3 — Prototype visuel du coffre
Créer une scène Three.js fonctionnelle montrant le même coffre en états Rare et Ultime, avec rotation, éclairage studio, reflets et ouverture mécanique. Géométrie simple mais premium, fidèle aux références. Fournir captures ou preview mobile. Ne pas encore développer les 51 clics. Attendre validation artistique.

## Phase 4 — The Impossible Drop
Sur la base du coffre validé, implémenter la progression complète, les messages, succès, sons et révélation. Tester les 51 clics, rejeu et fallback. Préparer PR sans fusion automatique.

## Phase 5 — Livraison
Vérifier les deux expériences indépendantes, liens relatifs GitHub Pages, performance, audio, tactile, absence de secrets. Documenter les tests réellement exécutés. Préparer les deux URL et QR codes seulement après publication effective. Ne pas prétendre avoir activé le forfait ni envoyé le code Steam.

## Règles
Limiter les itérations et la consommation de tokens. Réutiliser les fichiers validés. Ne pas changer les textes, le nombre de clics ou la DA sans accord. Pas de personnages, d'images IA dans le rendu final, ni de musique protégée. Ne jamais intégrer le code Steam. Signaler les limitations de test et les écarts. Pour chaque nouvelle tâche, partir de la branche main actualisée après fusion des travaux validés, ou de la branche de travail explicitement désignée.
