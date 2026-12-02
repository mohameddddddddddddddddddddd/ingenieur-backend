# SangConnect — Ateliers Ingénierie Backend

API REST de gestion des dons de sang, construite **progressivement** atelier après atelier.
Chaque dossier est un projet autonome (son propre `package.json`) qui reprend le précédent et l'enrichit.

| Dossier | Thème | Notions clés |
| --- | --- | --- |
| [Atelier1](Atelier1) | Serveur HTTP natif | `node:http`, routes, codes 200 / 404 / 405, `sendJson()` |
| [Atelier2](Atelier2) | Asynchronisme et couches | modules ES, Promise, `async/await`, repository / service / controller |
| [Atelier3](Atelier3) | API REST avec Express | CRUD complet, `GET POST PUT PATCH DELETE`, filtres, codes 201 / 204 |
| [Atelier4](Atelier4) | Validation et erreurs | Zod, middleware `validate()`, `errorHandler` centralisé |
| [Atelier5](Atelier5) | Base de données | Prisma 6, MySQL (Docker), migrations, erreurs Prisma → HTTP |
| [Atelier6](Atelier6) | Relations | modèle `Don`, relations 1-N, `include`, filtres liés, pagination |
| [Atelier7-8-9](Atelier7-8-9) | Sécurité, doc, tests | argon2, JWT, rôles (401/403), Swagger, Vitest + Supertest |

## Prérequis

- Node.js **20.6 ou plus récent** (option `--env-file`), idéalement Node 22
- Docker Desktop (à partir de l'atelier 5)
- Postman (facultatif, des collections sont fournies)

## Lancer un atelier

```bash
cd Atelier3          # par exemple
npm install
npm run dev
```

Chaque dossier a son propre README avec les étapes détaillées, les routes et les commandes de test.
