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
pnpm --filter @workspace/api-server run dev
```

Le serveur démarre sur `http://localhost:5055`. La collection Postman est dans `artifacts/postman/Chaleur-contact.postman_collection.json`. La valeur `baseUrl` de la collection doit être `http://localhost:5055`.

## Lancement sur Replit

1. Vérifie les six clés dans **Tools → Secrets**.
2. Si un ancien processus occupe le port 8080, exécute `fuser -k 8080/tcp` dans le shell.
3. Démarre le serveur :

```bash
pnpm --filter @workspace/api-server run dev
```

Le terminal affiche `Server listening` et `port: 8080`. L'adresse Postman est la valeur `https://….kira.replit.dev` de la barre d'adresse. N'ajoute pas `:8080` à la fin. Si l'aperçu demande une session, ouvre **Networking** et désactive **Private preview**.

Pour envoyer un message depuis le shell Replit :

```bash
curl -sS -X POST http://127.0.0.1:8080/api/contact \
  -H 'content-type: application/json' \
  -d '{"nom":"Replit Test","email":"replit@example.com","message":"connexion neon"}'
```

La réponse est `{"message":"Message received."}`. Le message est d'abord enregistré dans Neon. Resend envoie ensuite une notification à `MAIL_TO` et un accusé de réception à l'adresse du formulaire. Si l'envoi échoue, l'enregistrement reste en base et la réponse reste `201`. Pour lire les messages depuis la base, un message par bloc :

```bash
pnpm messages
```

Le formulaire temporaire, en attendant le site définitif :

```bash
pnpm demo
```

La page s’ouvre sur `http://localhost:5173`. Sur l'ordinateur elle appelle l’API sur `http://127.0.0.1:5055`. Cette origine est celle de `CORS_ORIGIN` dans les Secrets Replit.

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

Si l’e-mail échoue, le message reste en base. Le journal indique seulement son numéro. Pour renvoyer la notification :

```bash
pnpm resend-message 14
```

Remplace `14` par le numéro affiché dans le journal.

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
