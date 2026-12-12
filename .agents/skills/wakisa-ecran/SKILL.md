---
name: wakisa-ecran
description: Construire ou modifier un écran du prototype Wakisa (page Next.js mobile, légère, en français, données factices). À utiliser dès qu'une tâche crée, change ou corrige un écran listé dans docs/cahier-technique.md.
---

# Construire un écran Wakisa

## Avant de coder

1. Trouve l'écran dans `docs/cahier-technique.md`, section « Écrans » : son numéro, son rôle, son contenu et ses actions.
2. Repère les données qu'il lit ou modifie (section « Données ») et, s'il touche une commande, les statuts concernés (section « Cycle de vie »).
3. Vérifie s'il existe déjà des composants réutilisables dans `components/` (Bouton, Carte, EnTete, BandeauDemo, Prix, Badge, EtapesCommande).

## En codant

- Une page par écran dans `app/`. Garde le numéro de la maquette en commentaire en haut du fichier : `// Écran 1 · Catalogue gros`.
- Mise en page à 360 px de large d'abord. Un seul bouton principal par écran, en bas, pleine largeur, d'au moins 48 px de haut.
- Textes en français simple, comme écrits dans le cahier. Prix via la fonction `formatPrix()` de `lib/` (par exemple `275 000 GNF`).
- Données : uniquement `data/*.json` et l'état de démo de `lib/etat-demo.ts`. Aucun appel réseau.
- Toute action simulée (paiement, SMS, scan) affiche un petit écran ou une bannière qui imite l'action réelle, avec la mention « Démo ».
- Les changements de statut d'une commande passent uniquement par la fonction `changerStatut()` de `lib/commande.ts`, qui refuse les transitions non prévues.
- Pas d'image décorative. Photos produits en WebP de moins de 80 Ko, avec `loading="lazy"`.

## Après avoir codé

1. Lance le site et ouvre l'écran dans le navigateur intégré, à 360 px de large.
2. Vérifie :
   - le texte ne déborde pas et le bouton principal est visible sans faire défiler, si possible ;
   - chaque bouton mène quelque part (pas de lien mort) ;
   - le statut de la commande change comme prévu, et reste correct après un rechargement de la page ;
   - le bouton « Réinitialiser la démo » remet tout à zéro.
3. Fais une capture d'écran et résume en trois lignes : ce que fait l'écran, comment le tester, ce qui manque.
