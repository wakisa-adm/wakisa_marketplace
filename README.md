# Wakisa · prototype de démonstration

Prototype de démonstration de Wakisa, une marketplace de gros (grossistes vers boutiquiers) à Conakry.
**Tout est simulé** : aucun vrai paiement, aucun vrai SMS, aucun compte réel. Les données de départ sont dans `data/*.json` et l'état de la démo reste dans le navigateur (localStorage).

Documents : `AGENTS.md` (règles), `docs/cahier-technique.md` (écrans et règles), `docs/prompts.md` (étapes de construction).

La démo n'est pas indexée par les moteurs de recherche : balise `noindex` sur toutes les pages, et `public/robots.txt` qui interdit tout.

## Lancer en local

Il faut Node.js 20 ou plus récent.

```bash
npm install        # une seule fois
npm run dev        # http://localhost:3000
```

Pour vérifier le site statique final :

```bash
# arrêter d'abord le serveur de dev (Ctrl+C)
npm run build      # crée le dossier out/ (site statique)
```

## Mettre en ligne sur Vercel

Le site est statique (`output: 'export'` dans `next.config.ts`). Vercel le reconnaît tout seul.

### 1. Créer le compte (une seule fois)

1. Ouvrir https://vercel.com/signup
2. Choisir le plan **Hobby** (gratuit).
3. S'inscrire avec **Continue with GitHub** (le compte qui a accès au dépôt) ou avec un e-mail.

### 2. Se connecter depuis le terminal (une seule fois par ordinateur)

Dans le dossier du projet :

```bash
npx vercel login
```

Choisir la même méthode que pour l'inscription (GitHub ou e-mail), puis valider dans le navigateur ou dans l'e-mail reçu.

### 3. Première mise en ligne

```bash
npx vercel --prod
```

Réponses aux questions de la première fois :

| Question | Réponse |
|---|---|
| Set up and deploy? | `y` |
| Which scope? | votre compte |
| Link to existing project? | `n` |
| What's your project's name? | `wakisa-demo` (ou un autre nom libre) |
| In which directory is your code located? | `./` (touche Entrée) |
| Want to modify these settings? | `n` |

À la fin, Vercel affiche l'adresse en ligne, par exemple `https://wakisa-demo.vercel.app`.
Le dossier `.vercel/` créé dans le projet relie le dossier au projet Vercel. Il est ignoré par git.

### 4. Mises à jour suivantes

Après chaque changement :

```bash
npx vercel --prod
```

### 5. Vérifier

1. Ouvrir l'adresse sur un téléphone, en 4G (Wi-Fi coupé).
2. Toucher « Réinitialiser la démo » dans le bandeau, puis faire le parcours de la « Démo guidée » (lien en bas de l'accueil).
3. Vérifier que `https://<votre-adresse>/robots.txt` affiche `Disallow: /`.
