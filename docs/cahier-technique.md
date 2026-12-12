# Cahier technique : prototype de démonstration Wakisa

Version 1 · décembre 2026 · tiré du livre blanc « Kmakity Marché » (version 1). La plateforme s'appelle désormais **Wakisa** (nom de travail) : le nom affiché vient de la constante `NOM_PLATEFORME`.

## 1. Objectif

Montrer en **moins de 5 minutes, sur un téléphone**, le parcours complet d'une commande en gros à Conakry :
catalogue → prix par palier → demande de devis → commande → paiement (simulé) → remise au coursier → livraison → code de remise → vendeur et transporteur payés (simulé).

Le prototype doit aussi :
- être utilisable **sans aide** par un grossiste ou un boutiquier de Madina ;
- être **en ligne** avec un lien à partager par WhatsApp ;
- rester **léger** sur un petit Android (Lighthouse mobile ≥ 80).

## 2. Mode démo

- Un **bandeau « Démo »** fin en haut de chaque page, avec deux actions :
  - **Changer de rôle** : boutiquier, grossiste, transporteur, équipe Wakisa. Cela permet de jouer tout le parcours sur un seul téléphone.
  - **Réinitialiser la démo** : remet les données de départ.
- Les comptes de démo existent déjà (voir Données). La connexion se fait avec n'importe quel numéro, et le « code SMS » s'affiche à l'écran (toujours `1234`).
- Tout l'état est gardé dans le localStorage du navigateur. Chaque testeur a donc sa propre démo.
- **Le rôle suit la page** : une page ouverte par son adresse (lien partagé) met le bandeau sur le bon rôle (`/admin` → équipe Wakisa, `/grossiste` → grossiste, `/transporteur` → transporteur, pages d'achat → boutiquier). Les pages publiques (accueil, profil, connexion, argent protégé, démo guidée) gardent le rôle actuel.
- **Démo guidée** (`/demo-guidee`) : lien discret sur l'accueil, qui rappelle les 6 étapes du parcours de la section 4, avec un lien vers l'écran de départ de chaque rôle.
- Sur le catalogue, un rappel « N offre(s) reçue(s) sur votre demande de devis → Voir » mène à la liste des offres, à côté du panier et de « Mes commandes ».
- La démo n'est **pas indexée** par les moteurs de recherche (balise `noindex` sur toutes les pages, `robots.txt` qui interdit tout) : ce sont de fausses données.

## 3. Écrans du prototype (22 + 6 en option)

Les numéros sont ceux de la maquette B2B. Rôles : **T** = tous, **B** = boutiquier, **G** = grossiste, **C** = transporteur (coursier), **A** = administration.

### Cœur de la démo (22 écrans)

| N° | Écran | Rôle | Contenu et actions |
|---|---|---|---|
| 17 | Accueil visiteur | T | Promesse en une phrase, 3 raisons de faire confiance (vendeurs vérifiés, livraison à tarif fixe, argent libéré à la remise), boutons « Voir le catalogue » et « Se connecter » |
| 4 | Choix du profil | T | Boutiquier, Grossiste, Transporteur. « Producteur » et « Importateur » grisés avec la mention « Bientôt disponible » |
| 19 | Connexion | T | Numéro de téléphone, puis code SMS à 4 chiffres. Le code de démo `1234` s'affiche dans une bulle « SMS (démo) » |
| 18 | Argent protégé | T | Les 4 étapes : je commande → le vendeur prépare → je vérifie et donne mon code → le vendeur est payé. Délais tirés de `lib/reglages.ts` |
| 1 | Catalogue gros | B | Recherche, quartier de livraison, catégories (riz, sucre, huile, farine, oignons, lait), cartes produit avec photo, prix « dès … GNF », quantité minimum, badge « Vendeur vérifié ». Bandeau « Demander un devis ». En haut : « Mon panier » (s'il n'est pas vide) et « Mes commandes (N) » |
| 2 | Fiche produit | B | Paliers (sac / carton / palette) avec quantité minimum et prix, choix de la quantité (le palier s'applique tout seul), coût de livraison selon le quartier (sur le poids total du panier), boutons « Ajouter au panier » et « Demander un devis ». Produit déjà dans le panier : « Déjà 10 sacs dans votre panier », champ prérempli, bouton « Mettre à jour le panier » (la quantité est remplacée, jamais additionnée). Produit d'un autre grossiste : « Votre panier contient des produits de [grossiste]. Terminez cette commande ou videz le panier. » |
| 3 | Demande de devis | B | Formulaire court (produit, quantité, quartier, date souhaitée), puis liste des offres reçues (simulées : 2 à 3 grossistes répondent avec prix et délai), « Choisir cette offre » |
| — | Panier | B | Un seul grossiste. Lignes avec le prix de leur palier, « Changer la quantité » (retour à la fiche), « Retirer ». Marchandises, livraison sur le poids total (véhicule), total, quartier. « Commander » (bloqué au-delà de 1 500 kg : livraison à convenir), « Vider le panier » |
| — | Mes commandes | B | Toutes les commandes du boutiquier, la plus récente en haut : produits, vendeur, date, total, statut. Mène au paiement ou au suivi |
| 20 | Paiement | B | Récapitulatif (lignes, quantités, prix, livraison), adresse avec point de repère, choix Orange Money / Areeba / Paiement à la livraison. Mobile money : écran imitant la confirmation (« Démo : aucun argent n'est débité ») |
| 8 | Suivi et code de remise | B | Étapes de la commande (cycle de vie), code de remise à 4 chiffres et son QR code, rappel : « Vérifiez la marchandise avant de donner votre code » |
| 33 | Refus à la livraison | B | Motif (liste), photo obligatoire (champ simulé), message : « Seule la course est facturée au vendeur, décision sous 72 h » |
| 9 | Espace grossiste | G | Demandes de devis à traiter (avec le temps restant sur 24 h), commandes à préparer, raccourcis |
| 10 | Répondre au devis | G | Prix total, délai de préparation. Affiche avant l'envoi la commission Wakisa et le montant net reçu |
| 13 | Gestion des produits | G | Liste de ses produits, ajout ou modification : nom, catégorie, photo (simulée), paliers (unité, quantité minimum, prix) |
| 11 | Remise au coursier | G | Commande préparée, bouton « Scanner le QR du coursier » (scan simulé), passage au statut « Remise au coursier » |
| 29 | Espace transporteur | C | Missions proposées : trajet (marché de Madina → quartier), poids, véhicule, rémunération |
| 25 | Mission de transport | C | Détail de la mission, « Accepter » ou « Refuser » |
| 38 | Mission en cours | C | Étapes retrait → en route → livraison, contacts (fictifs) du vendeur et de l'acheteur, bouton « Remettre la marchandise ». Écran de remise « Remise à l'acheteur » : bouton facultatif « Photographier la marchandise » (appareil photo du téléphone, image réduite, jamais envoyée ni enregistrée), bouton principal « Scanner le QR de l'acheteur » (scan simulé), puis « Pas de QR ? Saisir le code » (4 chiffres, 3 essais). Après 3 mauvais codes, la saisie est bloquée mais le scan reste possible |
| 39 | Livraison confirmée | C | QR scanné ou code correct : confirmation, preuve de remise (photo prise à la remise, perdue au rechargement ; sinon photo simulée), « Paiement envoyé sur votre mobile money (démo) » |
| 14 | Admin · vendeurs | A | Dossiers de vérification à valider (pièce, photo du dépôt, mobile money), boutons Valider / Refuser |
| 31 | Admin · commandes | A | Toutes les commandes avec leur statut, filtre par statut |
| 15 | Admin · litiges | A | Commandes refusées ou en litige : motif, photo, code. Décision : rembourser l'acheteur ou payer le vendeur |
| 32 | Admin · versements | A | Versements vendeurs et transporteurs, commissions du mois, versements en échec |

Les 4 écrans d'administration ont une **mise en page large** (ordinateur) en plus du mobile.

### En option (si le temps le permet, après l'étape 8)

| N° | Écran | Rôle | Contenu |
|---|---|---|---|
| 5, 6, 7 | Création de compte grossiste, vérification, dossier en validation | G | Pour montrer comment un vendeur rejoint la plateforme |
| 27, 28 | Création de compte et vérification boutiquier | B | Idem côté acheteur |
| 12 | Tableau de bord vendeur | G | Montant versé, commissions, montant en attente |
| 34 | Code de remise incorrect | C | Essais restants, repli par scan de QR, renvoi par SMS |
| 35 | Coupure : commander par SMS | T | Numéro à appeler, SMS type à envoyer |

## 4. Le parcours de démo en 5 minutes (le test qui compte)

1. **Boutiquier** : catalogue → riz 50 kg → choisir 12 sacs (palier « 10 sacs et + » appliqué) → « Demander un devis ».
2. **Grossiste** : espace grossiste → répondre au devis avec un prix et un délai.
3. **Boutiquier** : choisir l'offre → payer avec Orange Money (simulé) → voir le code de remise.
4. **Grossiste** : remise au coursier → scanner le QR (simulé).
5. **Transporteur** : accepter la mission → en route → remettre la marchandise → scanner le QR de l'acheteur.
6. **Boutiquier** : commande livrée. **Admin** : commande clôturée, versements vendeur et transporteur affichés.

### Second parcours : le panier

1. **Boutiquier** : Riz brisé 50 kg → 10 sacs → « Ajouter au panier » → « Continuer mes achats » → Sucre blanc 50 kg → 5 sacs → « Ajouter au panier » → « Voir le panier » → « Commander » → payer avec Orange Money.
2. **Grossiste** (Comptoir Madina A) : une seule commande avec les 2 lignes → « Commande prête » → scanner le QR du coursier.
3. **Transporteur** : une seule mission (750 kg, camionnette) → accepter → « Je pars » → « Remettre la marchandise » → scanner le QR de l'acheteur.
4. **Boutiquier** : « Mes commandes » → clôturée. **Admin** : les 2 lignes, un seul versement vendeur.

### Règles du panier

- Un panier = un seul grossiste. Chaque ligne garde ses prix dégressifs et respecte la quantité minimale de son produit.
- Commission sur le total des marchandises uniquement. Livraison calculée sur le poids total, avec les seuils existants (moto, tricycle, camionnette, livraison à convenir au-delà de 1 500 kg : la commande est alors bloquée).
- Une commande panier = une livraison, un code de remise, un QR, une mission, un versement vendeur. Grossiste, transporteur et admin voient le détail des lignes.
- Le refus à la livraison porte sur toute la commande (pas de refus partiel).
- Le devis reste hors panier, par produit. Une offre acceptée crée une commande séparée : le panier en cours n'est pas touché.
- Le panier est gardé dans l'état de démo (localStorage), vidé après « Commander » et par « Réinitialiser la démo ».

## 5. Cycle de vie d'une commande

Statuts (dans `lib/commande.ts`) :

| Statut | Signification | Déclencheur |
|---|---|---|
| `creee` | Commande passée | Boutiquier : « Commander » dans le panier, ou choix d'une offre de devis |
| `payee` | Payée en mobile money (simulé) | Boutiquier : confirmation du paiement |
| `a_payer_livraison` | Paiement à la livraison choisi | Boutiquier : choix « À la livraison » |
| `preparee` | Prête à partir | Grossiste : « Commande prête » |
| `remise_coursier` | Le coursier a la marchandise | Grossiste : scan du QR du coursier |
| `en_route` | En livraison | Transporteur : « Je pars » |
| `livree` | Code de remise correct | Transporteur : saisie du bon code |
| `cloturee` | Vendeur et transporteur payés (simulé) | Automatique après `livree`, selon la règle de paiement |
| `refusee` | L'acheteur refuse la marchandise | Boutiquier : écran 33 |
| `litige` | Décision attendue (72 h) | Automatique après `refusee` |

Une commande porte une liste de **lignes** (produit, quantité, unité, prix du palier figé, sous-total, poids) : une ligne pour un devis, une ou plusieurs pour un panier. Le reste est commun à la commande : vendeur, total des marchandises (base de la commission), poids total, livraison, code de remise, paiement, mission, litige. Format de l'état de démo : version 4.

Transitions permises : `creee → payee | a_payer_livraison → preparee → remise_coursier → en_route → livree → cloturee`, et `en_route → refusee → litige → cloturee` (décision de l'admin). Toute autre transition est refusée par `changerStatut()`.

**Moment du paiement du vendeur** : c'est une question encore ouverte dans le livre blanc. Les deux règles sont donc codées, et le réglage choisit laquelle s'applique :
- `REGLE_PAIEMENT_VENDEUR = 'au_code_remise'` (par défaut) : le vendeur est payé quand l'acheteur donne son code, avec la mention « versement sous 24 h ».
- `'au_scan_retrait'` : le vendeur est payé dès le scan du QR à la remise au coursier.

Le transporteur est toujours payé quand l'acheteur confirme la réception.

## 6. Réglages (`lib/reglages.ts`)

```ts
export const COMMISSION_GROS = 0.025;          // 2,5 % (hypothèse du livre blanc : 2 à 3 %)
export const COMMISSION_DETAIL = 0.05;         // 5 %, non utilisé dans ce prototype
export const DELAI_REPONSE_DEVIS_H = 24;
export const DELAI_LITIGE_H = 72;
export const DELAI_VERSEMENT_VENDEUR_H = 24;
export const REGLE_PAIEMENT_VENDEUR: 'au_code_remise' | 'au_scan_retrait' = 'au_code_remise';
export const MONNAIE = 'GNF';
export const NOM_PLATEFORME = 'Wakisa';     // nom affiché partout (nom de travail)
export const CODE_SMS_DEMO = '1234';
```

## 7. Données factices (`data/`)

Toutes les données sont **inventées** et doivent être marquées comme telles. Elles ressemblent au marché de Madina sans désigner de vraies personnes ou entreprises.

- `grossistes.json` : 3 grossistes vérifiés (par exemple « Comptoir Madina A », « Dépôt Céréales B », « Négoce Kaloum C »), avec quartier, numéro fictif et badge.
- `produits.json` : 8 produits (riz brisé 50 kg, riz parfumé 25 kg, sucre 50 kg, huile 20 L, farine 50 kg, oignons 25 kg, lait en poudre en carton, concentré de tomate en carton), chacun avec 2 ou 3 paliers. Exemple pour le riz brisé 50 kg : 1 à 9 sacs à 275 000 GNF le sac, 10 à 49 sacs à 268 000, 50 sacs et plus (palette) à 260 000. Ce sont des prix d'exemple, à remplacer par les vrais prix relevés à Madina.
- `boutiquiers.json` : 2 boutiquiers (quartiers Ratoma et Matoto).
- `transporteurs.json` : 3 transporteurs (moto, tricycle, camionnette). La camionnette fait les commandes de plus de 500 kg, dont le parcours de démo (12 sacs de riz, 600 kg).
- `tarifs-livraison.json` : tarif fixe par commune et par véhicule (moto pour moins de 50 kg, tricycle jusqu'à 500 kg, camionnette au-delà) pour Kaloum, Dixinn, Matam, Ratoma, Matoto. Montants factices.
- `dossiers-verification.json` : 2 dossiers vendeurs en attente, pour l'écran admin.
- Commandes de départ (`lib/depart.ts`), recréées au premier lancement et après « Réinitialiser la démo » : 3 commandes clôturées (dont une commande panier sucre + farine) et 1 litige ouvert, pour qu'aucun écran admin ne soit vide.

Objets (simplifiés depuis le livre blanc, section 12) : Utilisateur, Vendeur, Produit, PalierPrix, DemandeDevis, OffreDevis, Commande, Transport, CodeRemise, Paiement, Litige.

## 8. Critères de réussite

1. Le parcours de la section 4 se fait en moins de 5 minutes sur un téléphone, sans bug ni lien mort.
2. Le site est déployé avec une adresse publique qui s'ouvre sur un téléphone.
3. Lighthouse mobile ≥ 80 en Performance sur les écrans 17, 1, 2 et 8.
4. Test terrain : 5 grossistes ou boutiquiers passent une commande de démo sans aide (protocole : `docs/test-terrain.md`).
