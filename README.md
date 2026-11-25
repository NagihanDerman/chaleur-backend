# Chaleur et partage — API

API Node.js et Express pour l’association **Chaleur et partage**. Elle fournit des routes de statut et permet de créer et consulter des messages de contact.

## Démarrer

Dans Replit, lance le projet avec le bouton **Run**. Le service utilise le port fourni par Replit; l’API est configurée sur le port `8080`.

En local, depuis la racine du projet :

```bash
pnpm install
pnpm --filter @workspace/api-server run dev
```

## Routes

| Méthode | Chemin | Résultat |
| --- | --- | --- |
| `GET` | `/api/` | Indique que le serveur fonctionne |
| `GET` | `/api/status` | Renvoie `{"status":"OK"}` |
| `GET` | `/api/healthz` | Vérification de santé du service |
| `GET` | `/api/contact` | Renvoie les messages de contact enregistrés |
| `POST` | `/api/contact` | Enregistre un message de contact |

Pour créer un message, envoie un corps JSON comme celui-ci :

```json
{
  "nom": "Marie Dupont",
  "email": "marie@example.com",
  "message": "Bonjour"
}
```

Les champs sont obligatoires et l’adresse e-mail doit être valide. Une requête valide renvoie le statut `201`; un corps invalide renvoie `400`.

## Tester avec Postman

Utilise l’adresse de développement Replit comme `baseUrl`, sans ajouter `/api` à la fin. Par exemple :

- Vérifier le service : `GET {{baseUrl}}/api/status`
- Lister les messages : `GET {{baseUrl}}/api/contact`
- Envoyer un message : `POST {{baseUrl}}/api/contact`

Pour le `POST`, sélectionne **Body → raw → JSON**. Si l’aperçu Replit est privé, authentifie la requête avec un token d’accès de développement dans **Authorization → Bearer Token**. Ne partage pas ce token.

## Base de données et secrets

Le serveur PostgreSQL lit la variable `DATABASE_URL`. Dans Replit, configure les secrets depuis **Tools → Secrets**. En local, le paquet de base de données charge un fichier `.env` s’il en trouve un dans le projet ou ses dossiers parents.

Ne mets jamais une chaîne de connexion ou un token dans ce README, dans le code source ou dans Git. Replit peut gérer `DATABASE_URL` automatiquement; vérifie que la base configurée est bien celle souhaitée.

## Vérifications

```bash
pnpm --filter @workspace/api-server run test
pnpm run typecheck
```

## Structure principale

- `artifacts/api-server/src/routes/` — routes de santé et de contact
- `artifacts/api-server/src/dto/contact.dto.ts` — validation des messages
- `artifacts/api-server/src/routes/contact-store.ts` — lecture et enregistrement des messages
- `lib/db/src/` — connexion PostgreSQL et schéma de base de données
