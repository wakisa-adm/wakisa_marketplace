# Règles du projet : prototype Wakisa

Ces règles s'appliquent à toute tâche dans ce dossier. Lis-les avant de coder.

## Ce que l'on construit

Un **prototype de démonstration** de Wakisa, une marketplace de gros (grossistes vers boutiquiers) à Conakry, en Guinée.
Il sert à **montrer le parcours à de vrais grossistes et boutiquiers** pour obtenir leurs engagements écrits.
Ce n'est pas encore la vraie plateforme.

Documents de référence (à lire avant toute étape) :
- `docs/cahier-technique.md` : écrans, données, cycle de vie d'une commande, règles de simulation.
- `docs/prompts.md` : les 8 étapes de construction, dans l'ordre.

## Règles absolues

1. **Tout est simulé.** Aucun vrai paiement, aucun vrai SMS, aucune vraie API externe, aucun compte réel.
   Les codes SMS, les paiements Orange Money ou Areeba et les scans de QR code sont imités dans l'interface.
   Chaque écran simulé affiche discrètement la mention « Démo ».
2. **Pas de serveur ni de base de données.** Les données de départ sont dans `data/*.json`.
   L'état de la démo (commandes, devis, statuts) est gardé dans le navigateur (localStorage), avec un bouton « Réinitialiser la démo ».
3. **Site statique**, exportable avec `next build` (`output: 'export'`), déployable gratuitement.
4. **Léger avant tout.** Cible : petit téléphone Android, connexion lente, data chère.
   - Pas de bibliothèque d'interface lourde (pas de MUI, Chakra, Bootstrap, librairie d'animations).
   - Polices système uniquement, aucune police téléchargée.
   - Images en WebP, moins de 80 Ko chacune, chargées en différé.
   - Objectif : score Lighthouse mobile ≥ 80 (Performance) sur chaque page clé.
5. **Mobile d'abord.** Conçu pour 360 px de large. Les écrans d'administration ont en plus une mise en page large pour ordinateur.
6. **Français simple.** Phrases courtes, mots du marché (sac, carton, palette, quartier, coursier). Gros boutons (au moins 48 px de haut), peu de champs à remplir.
7. **Monnaie : franc guinéen (GNF)**, affiché avec des espaces : `275 000 GNF`. Le code doit accepter d'autres monnaies plus tard (EUR, XOF), mais seule GNF s'affiche dans la démo.
8. **Ne pas inventer de fonctionnalité** absente du cahier technique. En cas de doute, demande avant de coder.
9. **Hors périmètre de ce prototype :** détail aux particuliers, diaspora, producteurs, transport longue distance, importateurs, audit des fournisseurs chinois, vrai séquestre. Le profil « Producteur » apparaît seulement comme « Bientôt disponible ».

## Technique

- Next.js (App Router) + TypeScript + Tailwind CSS. Rien d'autre sans demander.
- Génération des QR codes : une petite bibliothèque légère (par exemple `qrcode`), et c'est la seule dépendance ajoutée.
- Structure :
  - `app/` : les pages, une par écran du cahier technique.
  - `components/` : boutons, cartes, en-tête, bandeau démo.
  - `data/` : données factices JSON.
  - `lib/` : état de la démo, cycle de vie des commandes, formatage des prix, réglages (`lib/reglages.ts`).
- Le nom affiché de la plateforme vient de `NOM_PLATEFORME` dans `lib/reglages.ts`, jamais écrit en dur.
- Les règles qui pourraient changer (commission, moment du paiement du vendeur, délais) sont des constantes dans `lib/reglages.ts`, jamais écrites en dur dans les pages.

## Façon de travailler

- Avant chaque étape : propose un plan court (fichiers créés ou modifiés, écrans touchés) et attends la validation.
- Après chaque étape : lance le site, vérifie les écrans dans le navigateur intégré à 360 px de large, puis donne un résumé : ce qui marche, ce qui reste, comment le tester en cliquant.
- Une étape à la fois. Ne commence pas l'étape suivante sans qu'on te le demande.
- Avant `npm run build`, arrête le serveur de dev (et ne lance jamais `npm install` en même temps). Relance le serveur après le build.
- Pour construire ou modifier un écran, suis la skill `wakisa-ecran`.
