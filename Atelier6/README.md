# Atelier 6 — Relations entre données et requêtes avancées avec Prisma

**Module :** Ingénierie Backend · **Projet fil rouge :** SangConnect
**Technologies :** Node.js, Express 5, Zod, Prisma ORM 6, MySQL 8
**Prérequis :** atelier 5 (Prisma + MySQL)

On ajoute la ressource **Don** qui relie un donneur à un centre, puis on exploite ces
relations : chargement des données liées, filtres sur les tables liées et pagination.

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

## Le modèle `Don` et les relations

```prisma
model Don {
  id        Int      @id @default(autoincrement())
  dateDon   DateTime @default(now())
  volume    Int
  donneurId Int
  donneur   Donneur  @relation(fields: [donneurId], references: [id], onDelete: Restrict)
  centreId  Int
  centre    Centre   @relation(fields: [centreId], references: [id], onDelete: Restrict)
}
```

- Un **donneur** fait plusieurs dons, un **centre** reçoit plusieurs dons : deux relations **1-N**.
- `donneurId` / `centreId` sont les **clés étrangères** stockées dans la table `dons`.
- `onDelete: Restrict` empêche de supprimer un donneur ou un centre qui a encore des dons
  (l'API répond alors **409**, code Prisma P2003).

**Quel est le rôle de `dons Don[]` dans `Donneur` ?**
C'est le côté « plusieurs » de la relation. Ce champ ne crée **aucune colonne** dans la table
`donneurs` : il existe seulement côté Prisma pour pouvoir naviguer d'un donneur vers ses dons,
par exemple avec `include: { dons: true }`. La vraie liaison en base est la colonne
`donneurId` de la table `dons`. Prisma exige que la relation soit déclarée des deux côtés.

## Endpoints

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/dons` | liste paginée + filtres |
| GET | `/api/dons/:id` | un don avec son donneur et son centre |
| POST | `/api/dons` | enregistrer un don |
| PUT / PATCH | `/api/dons/:id` | modifier un don |
| DELETE | `/api/dons/:id` | supprimer un don |
| GET | `/api/donneurs/:id/dons` | un donneur + son historique + `nombreDons` et `volumeTotal` |

Les routes donneurs et centres de l'atelier 5 restent disponibles.

### Filtres et pagination sur `/api/dons`

| Paramètre | Effet |
| --- | --- |
| `donneurId`, `centreId` | filtre sur la clé étrangère |
| `ville` | filtre sur la **table liée** `centre` (`where: { centre: { ville } }`) |
| `groupeSanguin` | filtre sur la **table liée** `donneur` |
| `page` (défaut 1), `limit` (défaut 10, max 100) | pagination avec `skip` / `take` |

Réponse :

```json
{
  "data": [ { "id": 4, "volume": 500, "dateDon": "...", "donneur": { ... }, "centre": { ... } } ],
  "meta": { "total": 4, "page": 1, "limit": 2, "totalPages": 2 }
}
```

`count()` et `findMany()` sont exécutés dans un `prisma.$transaction([...])` pour que le
total et la page correspondent au même état de la base.

### Règles de validation d'un don

- `donneurId` et `centreId` : entiers positifs, et ils doivent exister (**404** sinon) ;
- `volume` : entre 200 et 600 ml ;
- `dateDon` : facultative (date du jour par défaut).

## Exemples

```bash
curl "http://localhost:3000/api/dons?page=1&limit=2"
curl "http://localhost:3000/api/dons?ville=Sousse&groupeSanguin=A%2B"
curl http://localhost:3000/api/donneurs/1/dons

curl -i -X POST http://localhost:3000/api/dons -H "Content-Type: application/json" \
  -d '{"donneurId":2,"centreId":1,"volume":450}'

# 404 : donneur inexistant
curl -i -X POST http://localhost:3000/api/dons -H "Content-Type: application/json" \
  -d '{"donneurId":999,"centreId":1,"volume":450}'

# 409 : supprimer un donneur qui a des dons
curl -i -X DELETE http://localhost:3000/api/donneurs/1
```

> Dans une URL, `+` signifie « espace » : pour filtrer sur `A+`, écrire `groupeSanguin=A%2B`.

## Problèmes fréquents

- **`P1001 Can't reach database server`** : MySQL n'est pas lancé → `npm run db:up` puis attendre ~20 s.
- **`@prisma/client did not initialize yet`** : lancer `npm run prisma:generate`.
- **Erreur de shadow database pendant `migrate dev`** : l'utilisateur MySQL doit pouvoir créer des bases
  (c'est le rôle de `docker/mysql/01-privileges.sql`). Si le volume existait déjà avant, faire
  `docker compose down -v` puis `npm run db:up`.

Une collection Postman est fournie : `SangConnect-Atelier6.postman_collection.json` (importer dans Postman, puis lancer le dossier dans l'ordre).
