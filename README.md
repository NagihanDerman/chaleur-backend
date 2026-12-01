# Chaleur Backend

API qui enregistre les messages envoyés depuis le formulaire de contact. `POST /api/contact` écrit le message dans la table `messages` de Neon Postgres, puis demande à Resend d’avertir l’association. La liste des messages n’est pas exposée publiquement.

## Pile technique

- workspace pnpm, Node.js, TypeScript
- API : Express 5
- Base de données : Neon Postgres et Drizzle ORM
- Validation : Zod

## Variables d'environnement

Sur Replit il n'y a pas de fichier `.env`. Les variables se trouvent dans **Tools → Secrets**. Après un changement, arrête le serveur puis relance-le.

| Clé | Valeur sur Replit |
| --- | --- |
| `DATABASE_URL` | chaîne de connexion Neon, non recopiée ici |
| `RESEND_API_KEY` | clé API Resend, non recopiée ici |
| `MAIL_FROM` | `onboarding@resend.dev` |
| `MAIL_TO` | `dermannagihan@gmail.com` |
| `CORS_ORIGIN` | `http://localhost:5173` |
| `PORT` | `8080` |
| `SESSION_SECRET` | présente dans Secrets, non lue par le serveur actuel |

Sur l'ordinateur, les mêmes clés sont dans le fichier `.env` à la racine. `PORT` y vaut `5055`. Ce fichier n'est pas versionné. Ne place pas la chaîne de connexion ni la clé API dans le dépôt.

## Lancement en local

```bash
pnpm install
pnpm dev
```

Le serveur démarre sur `http://localhost:5055`. Laisse ce terminal ouvert.

## Lancement sur Replit

1. Vérifie les clés dans **Tools → Secrets**.
2. Dans le shell du projet :

```bash
pnpm dev
```

Si le port 8080 est déjà occupé, une seule commande libère le port puis démarre le serveur :

```bash
pnpm restart
```

Le terminal affiche `Server listening` et `port: 8080`. Laisse ce shell ouvert. Les commandes suivantes vont dans un second shell. L'adresse publiée est `https://chaleur-backend--nagihan624.replit.app`. N'ajoute pas `:8080` à la fin. L'adresse `https://….kira.replit.dev` reste l'aperçu de développement.

## Commandes

Le serveur doit déjà tourner. Chaque commande se lance depuis la racine du projet.

| Commande | Rôle |
| --- | --- |
| `pnpm health` | Vérifie `GET /api/healthz` et `GET /api/status`. Les deux répondent `200`. |
| `pnpm cors` | Vérifie que `http://localhost:5173` est accepté et qu'une origine inconnue est refusée. |
| `pnpm contact` | Enregistre un message dans Neon et demande l'envoi des deux e-mails. La réponse attendue est `201`. |
| `pnpm messages` | Affiche les lignes de la table `messages`, une par bloc. |
| `pnpm resend-message 15` | Renvoie les e-mails du message `15`. Remplace `15` par le numéro du journal. |
| `pnpm demo` | Ouvre le formulaire temporaire sur `http://localhost:5173`. |
| `pnpm test` | Lance les 15 tests unitaires, sans Neon ni Resend. |

Sans argument, `pnpm contact` enregistre le nom `Script` et le texte `Test depuis le script`. Chaque exécution ajoute une nouvelle ligne. Elle ne modifie pas les lignes déjà présentes. Les valeurs se passent après `--` :

```bash
pnpm contact -- "Bonjour, je souhaite des informations"
pnpm contact -- "Christelle" "Salut, comment ca va ?"
pnpm contact -- "Marie" "marie@example.com" "Bonjour Marie"
```

Un seul argument remplace le texte. Le nom reste `Script` et l'e-mail reste `MAIL_TO`. Deux arguments sont le nom, puis le texte. L'e-mail reste `MAIL_TO`. Trois arguments sont le nom, l'e-mail, puis le texte. L'expéditeur d'essai de Resend ne délivre qu'à l'adresse du compte, `MAIL_TO`. Une autre adresse est tout de même enregistrée dans Neon.

Pour interroger l'adresse publiée au lieu du serveur local, ajoute l'adresse après `--` :

```bash
pnpm health -- https://chaleur-backend--nagihan624.replit.app
pnpm contact -- https://chaleur-backend--nagihan624.replit.app
```

Le formulaire temporaire appelle l'API locale : `http://127.0.0.1:5055` sur l'ordinateur, `http://127.0.0.1:8080` sur Replit en ajoutant `?api=http://127.0.0.1:8080` à l'adresse de la page. Cette page n'est pas obligatoire. Postman non plus : la collection `artifacts/postman/Chaleur-contact.postman_collection.json` sert seulement à essayer les requêtes à la main. En local, son `baseUrl` reste `http://localhost:5055`.

## API

| Méthode | Chemin | Résultat |
| --- | --- | --- |
| `GET` | `/api/` | `200` et `{"message":"Server running"}` |
| `GET` | `/api/status` | `200` et `{"status":"OK"}` |
| `GET` | `/api/healthz` | `200` et `{"status":"ok"}` |
| `POST` | `/api/contact` | `201` pour un corps valide |

Corps de la requête `POST` :

```json
{
  "nom": "Marie Dupont",
  "email": "marie@example.com",
  "message": "Bonjour"
}
```

Un champ vide, un e-mail invalide ou un texte trop long renvoie `400` et `{"message":"nom, email and message are required."}`. Si la base est injoignable, `POST` renvoie `{"message":"Could not save the message."}`. Une erreur inattendue renvoie `500` et `{"message":"Unexpected server error."}`, sans détail technique. Plus de dix envois en quinze minutes renvoient `429`. `GET /api/contact` répond `404` : la liste n’est pas publique.

Si l’e-mail échoue, le message reste en base et la réponse reste `201`. Le journal indique seulement `Failed to send contact email` et le numéro du message. La commande `pnpm resend-message` renvoie alors les deux e-mails.

## Base de données

Projet Neon `message-project`, base `neondb`, table `messages`.

| Champ du formulaire | Colonne de la table |
| --- | --- |
| `nom` | `name` |
| `email` | `email` |
| `message` | `content` |

`id` s'incrémente automatiquement. `created_at` conserve l'instant de l'enregistrement. Le schéma se trouve dans `lib/db/src/schema/messages.ts`.

## Autres commandes

```bash
pnpm run typecheck
pnpm run test
pnpm --filter @workspace/db run push
```

`push` applique le schéma à la base et sert uniquement pendant le développement. La table `messages` existe déjà sur Neon, donc cette commande n'est pas nécessaire en usage normal.
