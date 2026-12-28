# Fort Tonton — Chapter 14
Base gh-pages 31ffd9e. Travail isolé dans fort-tonton/. Conserver awakening, impossible-drop et patience sans modification. Aucun code cadeau. Étape 1 : police Anton et licence. Prochaine étape : moteur mobile, portrait et musiques.
Étape 2 : portrait transparent, vallée tropicale et trois pistes Sound (30 combat, 20 boss, 16 pub) intégrés aux ressources.
Étape 3 : HUD, identification et 112 impacts programmés. Reste à relier le troll, le rendu et la fin.
Étape 4 : les deux parcours rejoignent la publicité et la récompense. Jeu complet à tester.

Étape 5. Carte A5 monochrome validée avec ZXing après rendu du PDF. URL décodée https://tigtigdev.github.io/christmas-doudledodu/fort-tonton/
Tests tactiles Chromium en temps accéléré aux formats 320 × 568 et 430 × 932. Acceptation, trois refus, publicité bloquée pendant 15 s, compteur, retour accueil et nouvelle partie réussis.
Lancement local depuis la racine de cette branche avec python -m http.server 8000, ouvrir /fort-tonton/. Publier uniquement ce sous-dossier.

Étape 6 — Livraison
- Déploiement GitHub Pages réussi pour 2340054 (exécution 52374655949). Différence avec 31ffd9e limitée aux 12 nouveaux fichiers de fort-tonton/. Les dossiers historiques sont identiques.
- Test local en temps réel sur Chromium tactile simulé 390 × 844, 136 s et 59,3 images/s en moyenne sur la machine cloud, zéro erreur JS. Les dernières retouches de présentation et de chargement ont été retestées à 320 et 430 px.
- Tests sur téléphone physique, vibrations et écoute sur haut-parleur non réalisés. Accès direct à github.io bloqué par le proxy du terminal et de Chromium. Déploiement confirmé via GitHub Actions.
- Pour poursuivre, récupérer gh-pages à jour et recopier uniquement fort-tonton/ après tests. Conserver ce suivi sur la branche fort-tonton.
