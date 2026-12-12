# Les 8 prompts à coller dans Antigravity

**Mode d'emploi.** Un prompt par conversation avec l'agent, dans l'ordre. Colle le texte du bloc tel quel.
L'agent propose d'abord un plan : relis-le, réponds « OK » ou corrige. Quand il a fini, fais les vérifications de l'étape **en cliquant dans le site**.
Si tout est bon, fais un commit (« Étape N terminée ») avant de passer à la suite. Si quelque chose ne va pas, décris ce que tu vois à l'agent, ou colle son résumé dans Claude pour qu'on corrige le prompt.

Durée indicative : une à trois heures par étape.

---

## Étape 1 · Socle du projet

```
Lis AGENTS.md et docs/cahier-technique.md en entier.
Crée le socle du prototype Wakisa :
- projet Next.js (App Router) + TypeScript + Tailwind, export statique (output: 'export') ;
- lib/reglages.ts avec les constantes de la section 6 du cahier ;
- lib/format.ts avec formatPrix() (ex. 275000 → "275 000 GNF") ;
- lib/commande.ts avec les statuts et changerStatut() qui refuse les transitions non prévues (section 5) ;
- lib/etat-demo.ts : état de la démo dans localStorage, initialisé depuis data/*.json, avec reinitialiserDemo() ;
- les fichiers data/*.json de la section 7, avec des données factices réalistes ;
- les composants de base : Bouton (48 px min, pleine largeur), Carte, EnTete, Prix, Badge « Vendeur vérifié », BandeauDemo (changer de rôle + réinitialiser).
Pas encore d'écrans métier : une page d'accueil provisoire qui affiche le bandeau et la liste des produits suffit.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Le site démarre et affiche la liste des 8 produits avec des prix au format `275 000 GNF`.
- [ ] Le bandeau « Démo » permet de changer de rôle. Après un rechargement, le rôle choisi est conservé.
- [ ] « Réinitialiser la démo » remet tout à zéro.
- [ ] `npm run build` fonctionne sans erreur (demande-le à l'agent).

---

## Étape 2 · Accueil, profil, connexion, confiance

```
Suis la skill wakisa-ecran.
Construis les écrans 17 (Accueil visiteur), 4 (Choix du profil), 19 (Connexion) et 18 (Argent protégé) du cahier technique.
La connexion accepte n'importe quel numéro guinéen, puis affiche une bulle "SMS (démo) : votre code est 1234".
Après connexion, chaque rôle arrive sur son espace (boutiquier → catalogue, grossiste → espace grossiste, transporteur → espace transporteur, équipe Wakisa → admin commandes), même si ces pages sont encore vides.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Sur le téléphone (ou à 360 px de large), l'accueil tient en un écran et demi au maximum.
- [ ] Producteur et Importateur sont grisés, avec la mention « Bientôt disponible ».
- [ ] La connexion avec le code `1234` mène au bon espace selon le profil.
- [ ] La page « Argent protégé » montre les 4 étapes et les délais (24 h, 72 h).

---

## Étape 3 · Catalogue et fiche produit

```
Suis la skill wakisa-ecran.
Construis les écrans 1 (Catalogue gros) et 2 (Fiche produit).
Le palier de prix doit s'appliquer tout seul selon la quantité choisie, avec un message clair (ex. "Prix palette appliqué : 260 000 GNF le sac").
Le coût de livraison se calcule avec data/tarifs-livraison.json selon le quartier et le poids total (moto, tricycle ou camionnette).
Le bouton "Commander" crée une commande au statut "creee" et ouvre une page provisoire de paiement. "Demander un devis" ouvre une page provisoire.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] La recherche « riz » et le filtre par catégorie fonctionnent.
- [ ] Riz 50 kg : à 5 sacs, le prix « sac » s'applique ; à 12 sacs, le prix « 10 sacs et + » ; à 60 sacs, le prix « palette ».
- [ ] La livraison change quand on change de quartier ou de quantité (moto, puis tricycle, puis camionnette).
- [ ] Les photos s'affichent vite, même avec la connexion lente simulée (demande à l'agent de tester en « Slow 4G »).

---

## Étape 4 · Paiement, suivi et code de remise

```
Suis la skill wakisa-ecran.
Construis les écrans 20 (Paiement), 8 (Suivi et code de remise) et 33 (Refus à la livraison).
Paiement : Orange Money et Areeba affichent un écran qui imite la confirmation mobile money, avec "Démo : aucun argent n'est débité" → statut "payee". "À la livraison" → statut "a_payer_livraison".
Le suivi affiche les étapes du cycle de vie, le code de remise à 4 chiffres et son QR code (bibliothèque qrcode).
Le refus demande un motif et une photo (champ simulé) → statuts "refusee" puis "litige".
Toutes les transitions passent par changerStatut().
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Après un paiement Orange Money simulé, le suivi affiche « Payée » et un code de remise avec son QR code.
- [ ] Le code de remise reste le même après un rechargement de la page.
- [ ] Le refus est impossible sans motif ni photo, et affiche « décision sous 72 h ».

---

## Étape 5 · Demande de devis côté boutiquier et côté grossiste

```
Suis la skill wakisa-ecran.
Construis les écrans 3 (Demande de devis), 9 (Espace grossiste) et 10 (Répondre au devis).
Le boutiquier publie une demande. Deux grossistes factices répondent tout seuls en quelques secondes (simulation), et le grossiste connecté (rôle grossiste) peut aussi répondre lui-même depuis son espace.
L'écran 10 affiche avant l'envoi la commission (COMMISSION_GROS) et le montant net reçu.
Le boutiquier compare les offres et "Choisir cette offre" crée la commande ("creee") puis ouvre le paiement.
L'espace grossiste montre le temps restant sur 24 h pour chaque demande.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Une demande de 12 sacs de riz reçoit au moins 2 offres.
- [ ] En passant au rôle grossiste (bandeau Démo), la demande apparaît avec le temps restant. On peut y répondre, et la réponse apparaît côté boutiquier.
- [ ] La commission et le montant net sont justes : 2,5 % du prix total.

---

## Étape 6 · Grossiste : produits et remise au coursier

```
Suis la skill wakisa-ecran.
Construis les écrans 13 (Gestion des produits) et 11 (Remise au coursier).
Gestion : liste des produits du grossiste, ajout et modification avec paliers (unité, quantité minimum, prix). Un nouveau produit apparaît tout de suite dans le catalogue boutiquier.
Remise : le grossiste marque la commande "preparee", puis "Scanner le QR du coursier" ouvre un faux viseur de caméra, qui valide au bout de 2 secondes → statut "remise_coursier".
Si REGLE_PAIEMENT_VENDEUR vaut 'au_scan_retrait', le vendeur est marqué payé à ce moment-là.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Un produit ajouté côté grossiste apparaît dans le catalogue côté boutiquier.
- [ ] Après le scan simulé, le suivi du boutiquier affiche « Remise au coursier ».

---

## Étape 7 · Transporteur et administration

```
Suis la skill wakisa-ecran.
Construis les écrans transporteur 29, 25, 38, 39 et les écrans admin 14, 31, 15, 32.
Transporteur : les commandes au statut "remise_coursier" deviennent des missions proposées. Accepter → "Je pars" ("en_route") → saisir le code de remise. Code correct → "livree", puis "cloturee" selon la règle de paiement. Mauvais code → message d'erreur (3 essais).
Commandes dont la livraison est « à convenir avec le vendeur » (plus de 1 500 kg, champ livraisonAConvenir) : le transporteur voit « Rémunération sur devis », jamais 0 GNF.
Admin : mise en page large sur ordinateur, en plus du mobile. Valider ou refuser les dossiers vendeurs, liste des commandes filtrable par statut, litiges avec décision (rembourser ou payer le vendeur → "cloturee"), versements et commissions du mois calculés depuis les commandes clôturées.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Le parcours complet de la section 4 du cahier se fait de bout en bout, en changeant de rôle avec le bandeau.
- [ ] Après la livraison, l'admin voit la commande « Clôturée », un versement vendeur (montant moins la commission) et un versement transporteur.
- [ ] Un litige peut être tranché, et la commande passe alors à « Clôturée ».

---

## Étape 8 · Finition, légèreté et mise en ligne

```
Relis AGENTS.md. Prépare le prototype pour les tests terrain :
1. Joue le parcours de démo de la section 4 du cahier dans le navigateur intégré à 360 px et corrige tout bug ou lien mort.
2. Lance Lighthouse (mobile) sur les écrans 17, 1, 2 et 8. Objectif : Performance ≥ 80 sur chacun. Corrige ce qui pèse (images, JavaScript inutile, polices) et donne-moi les scores avant et après.
3. Relis tous les textes : français simple, pas de champ entre crochets, mention "Démo" sur chaque action simulée.
4. Ajoute sur l'accueil un lien discret "Démo guidée" qui rappelle les 6 étapes du parcours.
5. Prépare le déploiement statique (Vercel ou Firebase Hosting) et écris dans README.md les commandes exactes pour mettre en ligne.
Propose ton plan avant de coder.
```

**À vérifier**
- [ ] Les scores Lighthouse mobile sont d'au moins 80 sur les 4 écrans.
- [ ] Le site est en ligne : le lien s'ouvre sur ton téléphone, en 4G.
- [ ] Tu fais toi-même le parcours de démo en moins de 5 minutes, chronomètre en main.
- [ ] Ensuite : le test terrain avec 5 personnes (`docs/test-terrain.md`).
