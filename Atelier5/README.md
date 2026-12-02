# Atelier 5 — Persistance des données avec Prisma et MySQL

**Module :** Ingénierie Backend · **Projet fil rouge :** SangConnect
**Technologies :** Node.js, Express 5, Zod, Prisma ORM 6, MySQL 8 (Docker)

Les tableaux en mémoire des ateliers précédents sont remplacés par une vraie base MySQL.
Seule la couche **repository** change : services, controllers et routes restent presque identiques.
C'est l'intérêt de l'architecture en couches vue à l'atelier 2.

## Installation pas à pas

```bash
# 1. Dépendances
npm install

# 2. Variables d'environnement
cp .env.example .env            # (Windows : copy .env.example .env)

# 3. Lancer MySQL avec Docker
npm run db:up

# 4. Créer les tables à partir du schéma Prisma
npm run prisma:migrate -- --name init

# 5. Insérer des données de démonstration (facultatif)
npm run db:seed

# 6. Démarrer l'API
npm run dev
```

`npm run prisma:studio` ouvre une interface web pour voir le contenu de la base.

> La version de Prisma est fixée (`6.19.0`, sans `^`) pour que `npx prisma` n'installe pas
> automatiquement Prisma 7, dont la configuration est différente.

## Modèles (`prisma/schema.prisma`)

| Modèle | Table | Champs |
| --- | --- | --- |
| `Donneur` | `donneurs` | id, nom, prenom, email (unique), telephone, groupeSanguin, createdAt |
| `Centre` | `centres` | id, nom, ville, adresse, telephone, createdAt |

`@@map("donneurs")` donne un nom de table au pluriel, `@db.VarChar(n)` limite la taille des colonnes.

## Ce qui change dans le code

- `src/database/prisma.js` : **une seule** instance de `PrismaClient` partagée par l'application.
- Repositories : `findMany`, `findUnique`, `create`, `update`, `delete` de Prisma.
- Service donneur : refuse un e-mail déjà utilisé (**409 Conflict**).
- `errorHandler` traduit les erreurs Prisma :

| Code Prisma | Signification | Réponse |
| --- | --- | --- |
| P2002 | valeur unique en double | 409 |
| P2003 | clé étrangère (ressource liée) | 409 |
| P2025 | enregistrement introuvable | 404 |
| P2000 | valeur trop longue | 400 |
| connexion impossible | base arrêtée | 503 |

## Nouveaux filtres sur les donneurs

| Paramètre | Exemple | Effet |
| --- | --- | --- |
| `groupeSanguin` | `?groupeSanguin=O-` | filtre exact |
| `nom` | `?nom=ham` | le nom contient « ham » |
| `sort` / `order` | `?sort=prenom&order=desc` | tri (`nom`, `prenom`, `createdAt`) |

```bash
curl "http://localhost:3000/api/donneurs?nom=ja&sort=prenom"
curl "http://localhost:3000/api/centres?ville=Sou"

# 409 : même e-mail deux fois
curl -i -X POST http://localhost:3000/api/donneurs -H "Content-Type: application/json" \
  -d '{"nom":"Gharbi","prenom":"Ines","email":"ines.gharbi@mail.tn","telephone":"98333444","groupeSanguin":"O-"}'
```

## Problèmes fréquents

- **`P1001 Can't reach database server`** : MySQL n'est pas lancé → `npm run db:up` puis attendre ~20 s.
- **`@prisma/client did not initialize yet`** : lancer `npm run prisma:generate`.
- **Erreur de shadow database pendant `migrate dev`** : l'utilisateur MySQL doit pouvoir créer des bases
  (c'est le rôle de `docker/mysql/01-privileges.sql`). Si le volume existait déjà avant, faire
  `docker compose down -v` puis `npm run db:up`.

Une collection Postman est fournie : `SangConnect-Atelier5.postman_collection.json` (importer dans Postman, puis lancer le dossier dans l'ordre).
