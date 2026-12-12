# Kit Antigravity : prototype Wakisa

Ce kit permet à l'agent d'Antigravity de construire, étape par étape, la **démo cliquable** de la marketplace, celle qui sert à obtenir les engagements des grossistes et des boutiquiers.

## Contenu

| Fichier | Rôle |
|---|---|
| `AGENTS.md` | Les règles du projet. Antigravity les lit automatiquement à chaque tâche. |
| `.agents/skills/wakisa-ecran/SKILL.md` | La méthode pour construire un écran : avant, pendant, après. L'agent la charge quand il travaille sur un écran. |
| `docs/cahier-technique.md` | Ce qu'il faut construire : 22 écrans, données factices, cycle de vie d'une commande, réglages, critères de réussite. |
| `docs/prompts.md` | Les 8 prompts à coller dans l'ordre, avec les vérifications à faire en cliquant après chaque étape. |
| `docs/test-terrain.md` | Le protocole du test à 5 personnes sans aide. |
| `docs/mode-emploi-kit.md` | Ce fichier. |

## Installation (5 minutes)

1. Copie le contenu de ce dossier **à la racine** de ton repo `wakisa_marketplace` : `AGENTS.md`, le dossier caché `.agents` et le dossier `docs`. Ton `README.md` et ta `LICENSE` ne sont pas touchés.
2. Fais un commit : `Ajout du kit Antigravity`.
3. Ouvre le dossier du repo dans Antigravity.
4. Vérifie que les règles sont chargées : dans le panneau de personnalisation de l'agent (Customizations), l'onglet Rules doit montrer `AGENTS.md`, et l'onglet Skills `wakisa-ecran`.
5. Ouvre `docs/prompts.md` et colle le prompt de l'**étape 1** dans une nouvelle conversation avec l'agent.

## Règles d'usage

- **Une étape par conversation**, dans l'ordre. L'agent propose un plan : relis-le avant de dire « OK ».
- **Vérifie en cliquant** avec la liste de l'étape, puis fais un commit avant de passer à la suite. Si une étape tourne mal, tu peux revenir au commit précédent.
- Si l'agent bloque ou part dans une mauvaise direction, colle son résumé dans Claude : on corrige le prompt.
- Les questions encore ouvertes du livre blanc (moment du paiement du vendeur, taux de commission) sont des **réglages** dans `lib/reglages.ts` : on peut les changer sans toucher aux écrans.
