# DOUDLEDODU — Noël 2026
Deux expériences web indépendantes, mobile portrait, accessibles par QR code via GitHub Pages. Français. Aucun secret ni code Steam. Aucun backend, compte, tracking ou illustration IA dans le produit. Le pseudo est le seul identifiant. Pas de lien entre les cadeaux qui gâcherait la surprise.

## 1 — The Second Awakening (/awakening/)
DA Solo Leveling : interface système noire, bleu électrique puis violet, typographie futuriste, fenêtres fines lumineuses, profondeur, particules, éclairs, aura, distorsion. Aucun personnage ni téléphone dessiné, aucune décoration Noël avant la fin.
Storyboard 25–30 s environ :
- Identification du chasseur DOUDLEDODU, identité confirmée.
- Diagnostic 50 Mo, rang E, jauge rouge, potentiel bridé. Statistiques humoristiques sobres : potentiel exceptionnel, connexion catastrophique, limiteur forfait 2 €.
- « Le Système vous a sélectionné pour un second éveil. »
- Empreinte digitale lumineuse : « Maintenez votre doigt pour accepter l’éveil. » Maintien continu 5 s, progression 0–100 %, énergie retombe si relâché. Pointer events, annulation correcte, pas de menu contextuel. Aura et vibrations progressives si supportées.
- Explosion d'énergie, bref flash non stroboscopique puis silence, « LIMITES DÉPASSÉES ».
- Révélation RANG S — 20 GO / MOIS — PUISSANCE ×400 — recharge mensuelle automatique. Forfait envisagé, activation réelle par Papa séparément.
- « Message de l’administrateur du Système : Joyeux Noël mon grand ! Papa ❤️ »
Prévoir bouton initial discret pour autoriser audio, puis rejeu. Canvas 2D/CSS, Web Audio synthétique.

## 2 — The Impossible Drop (/impossible-drop/)
DA ouverture de récompense inspirée Brawl Stars, mais coffre véritablement 3D premium, métal poli brillant, couleurs saturées, reflets réalistes. Géométrie simplifiée : corps rectangulaire chanfreiné, couvercle renforcé articulé, quelques panneaux et bandes lumineuses, serrure centrale géométrique, pas de détails mécaniques excessifs. Vue trois-quarts, lévitation, éclairage studio et environnement réfléchissant procédural. Three.js PBR metalness élevée, roughness modérée, pas de texture externe nécessaire. Même géométrie à chaque palier, matériaux évolutifs, onde lumineuse, caméra dynamique, particules, rebond/compression/rotation à chaque tap, sons satisfaisants, vibrations facultatives. Fond radial coloré façon jeu vidéo. Aucun personnage, aucune moustache.
51 clics provisoires configurables après test. Progression déterministe, récompense garantie, nombre total caché. Rare vert émeraude 1–5 ; super rare bleu électrique 6–12 ; épique titane violet 13–20 ; mythique chrome rubis 21–30 ; légendaire or miroir 31–40 ; ultime iridescent 41–45 ; inconnue 46–49 ; faux dernier 50 ; exclusive 51 obsidienne/or/énergie multicolore. Intensité croissante, fissures lumineuses en fin de parcours. Chaque tap comptabilisé une seule fois ; messages lisibles même en tapant vite, sans blocages pénibles.
Messages aux clics :
5 « Pas mal, Doudledodu… »
10 « Ton père m’avait dit que tu avais un clic légendaire. »
15 « Pour l’instant, je demande à voir. »
20 « Analyse du pouce en cours… Potentiel intéressant. »
25 « Ton papa doit bien se marrer d’avoir codé ça. »
30 « Il m’avait demandé de faire durer un peu le plaisir. »
35 « Personnellement, je trouve ça légèrement abusé. »
40 « Attends… Je vérifie les instructions de ton père. »
41 « Ah oui. Il a écrit : Encore quelques clics, pour rigoler. »
45 « Tu sais que tes sœurs ont juste eu à ouvrir du papier cadeau ? »
48 « Respect. Même ton père n’aurait pas eu cette patience. »
49 silence, écran noir, « ALLEZ, UN DERNIER. »
50 « ERREUR : PAPA A DEMANDÉ UN CLIC SUPPLÉMENTAIRE. »
51 ouverture mécanique du couvercle, explosion dorée, récompense DOUDLEDODU EXCLUSIVE — 50 € STEAM. « Ton code d’activation t’attend dans ta boîte mail. » Aucun code dans le dépôt.
Succès : Pouce légendaire ; Résistance au troll paternel ; Fils légendaire (rareté unique au monde).
Final : « J’aurais pu simplement t’imprimer une carte cadeau Steam… Mais c’était beaucoup moins drôle. Joyeux Noël mon grand ! Papa ❤️ » Rejouable.

## Architecture et validation
HTML/CSS/JS statiques, chemins relatifs compatibles GitHub Pages sous /christmas-doudledodu/. Deux index.html indépendants, shared/ pour utilitaires. Three.js version épinglée, idéalement vendue localement si disponible, sinon CDN documenté et fallback CSS/SVG en cas d'échec WebGL ou réseau. Aucun build requis pour publier. Audio Web Audio après geste utilisateur, bouton mute, pas de musique protégée. Respect reduced-motion, éviter flashs rapides, limiter DPR et particules, suspendre rendu en arrière-plan. Responsive 320–430 px et desktop, safe areas, pas de scroll horizontal, texte lisible, contrôles tactiles. Tester maintien interrompu, maintien complet, 51 taps, rejeu, absence WebGL/audio/vibration, chemins GitHub Pages, aucune erreur console. Si navigateur de test disponible, captures des états clés et tests automatisés légers. Documenter limites réelles. README avec lancement local et publication Pages, deux URL finales. Ne pas sur-ingénieriser, livrer une V1 complète dans une seule tâche puis retouches ciblées. Les références visuelles sont indicatives ; le présent CDC prévaut sur leurs textes et détails.