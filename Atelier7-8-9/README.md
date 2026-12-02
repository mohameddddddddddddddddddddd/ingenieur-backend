# Ateliers 7, 8 et 9 — Sécurité, documentation et tests

**Module :** Ingénierie Backend · **Projet fil rouge :** SangConnect
**Technologies :** Express 5, Prisma 6 / MySQL, Zod, argon2, JSON Web Token, Swagger UI, Vitest, Supertest

Ce dossier regroupe les trois derniers ateliers, construits sur l'atelier 6 :

| Atelier | Thème | Fichiers principaux |
| --- | --- | --- |
| 7 | Authentification : inscription, connexion, JWT | `services/auth.service.js`, `utils/password.js`, `utils/jwt.js`, `middlewares/authenticate.js` |
| 8 | Autorisation par rôles + documentation Swagger | `middlewares/authorize.js`, `routes/*.routes.js`, `docs/openapi.js` |
| 9 | Tests automatisés (unitaires + intégration) | `tests/`, `vitest.config.js` |

## Installation

```bash
npm install
cp .env.example .env              # puis mettre une vraie valeur dans JWT_SECRET
npm run db:up                      # MySQL (Docker)
npm run prisma:migrate -- --name init
npm run db:seed                    # données de démo + compte ADMIN (ADMIN_EMAIL / ADMIN_PASSWORD)
npm run dev
```

- API : `http://localhost:3000`
- Documentation interactive : **`http://localhost:3000/api-docs`** (spécification brute : `/api-docs.json`)

> Si le volume Docker existait déjà avant cet atelier : `docker compose down -v` puis `npm run db:up`,
> pour que le script `docker/mysql/01-privileges.sql` crée aussi la base de test.

---

## Atelier 7 — Authentification JWT

### Modèle `User`

```prisma
enum Role { ADMIN  AGENT_CENTRE  RESPONSABLE_STOCK }

model User {
  id       Int    @id @default(autoincrement())
  nom      String
  email    String @unique
  password String          // hash argon2
  role     Role   @default(AGENT_CENTRE)
  ...
}
```

### Routes

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | public | crée un compte **AGENT_CENTRE** |
| POST | `/api/auth/login` | public | renvoie `{ token, user }` |
| GET | `/api/auth/me` | connecté | profil de l'utilisateur du token |

### Fonctionnement

1. **Inscription** : le mot de passe est validé (8 caractères, 1 majuscule, 1 chiffre) puis
   **hashé avec argon2**. Le hash contient un sel aléatoire : deux comptes avec le même mot de passe
   n'ont pas le même hash. Le hash n'est jamais renvoyé par l'API.
2. **Connexion** : `argon2.verify()` compare le mot de passe au hash. En cas d'échec, le message est
   le même que l'e-mail existe ou non (« E-mail ou mot de passe incorrect »), pour ne pas révéler
   quels comptes existent.
3. **Token** : `jwt.sign({ sub, email, role }, JWT_SECRET, { expiresIn })`. Le client l'envoie
   ensuite dans l'en-tête `Authorization: Bearer <token>`.
4. **Middleware `authenticate`** : vérifie la signature et l'expiration, puis remplit
   `req.user = { id, email, role }`. Sinon → **401** (« Token invalide » ou « Token expiré »).

**Choix de sécurité :** le rôle n'est **pas** accepté à l'inscription. Sinon n'importe qui pourrait
s'inscrire directement en `ADMIN`. Le premier administrateur est créé par `npm run db:seed`, puis
c'est lui qui attribue les rôles avec `PUT /api/users/:id`.

```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@sangconnect.tn","password":"Admin@2026!"}'

curl http://localhost:3000/api/auth/me -H "Authorization: Bearer <token>"
```

---

## Atelier 8 — Rôles et documentation

### 401 ou 403 ?

- **401 Unauthorized** : on ne sait pas qui vous êtes (pas de token, token invalide ou expiré).
- **403 Forbidden** : on sait qui vous êtes, mais votre rôle n'a pas le droit.

`authorize(...roles)` se place toujours **après** `authenticate` :

```js
router.delete("/:id", authenticate, authorize("ADMIN", "RESPONSABLE_STOCK"), deleteDon);
```

### Matrice des droits

| Ressource | Lecture | Création | Modification | Suppression |
| --- | --- | --- | --- | --- |
| Centres | **public** | ADMIN | ADMIN | ADMIN |
| Donneurs | connecté | ADMIN, AGENT_CENTRE | ADMIN, AGENT_CENTRE | ADMIN |
| Dons | connecté | ADMIN, AGENT_CENTRE | ADMIN, RESPONSABLE_STOCK | ADMIN, RESPONSABLE_STOCK |
| Utilisateurs (`/api/users`) | ADMIN | (via register) | ADMIN | ADMIN (pas son propre compte) |

Les centres sont publics parce que tout le monde doit pouvoir savoir où donner son sang. Les donneurs
sont des données personnelles, donc il faut être connecté pour les consulter.

### Swagger / OpenAPI

La spécification est écrite dans un seul fichier, `src/docs/openapi.js`, au lieu d'être répartie
en commentaires `@openapi` dans chaque route. Elle est servie par `swagger-ui-express` sur `/api-docs`.
Pour tester une route protégée : se connecter avec `/api/auth/login`, cliquer sur **Authorize**,
puis coller le token.

Une collection Postman est aussi fournie (`SangConnect-Atelier7-8-9.postman_collection.json`).
La requête *Login* enregistre automatiquement le token dans la variable `{{token}}`.

---

## Atelier 9 — Tests automatisés

### Organisation

```
tests/
├── setup.js                       # charge .env.test avant chaque fichier
├── helpers/db.js                  # resetDatabase(), createUserWithRole(), données de test
├── unit/                          # aucune base nécessaire
│   ├── age.test.js                # calculerAge / peutDonner (18-65 ans)
│   ├── password.test.js           # argon2 : hash, sel, vérification
│   ├── jwt.test.js                # contenu du token, mauvaise clé, expiration
│   ├── authorize.test.js          # middlewares authenticate / authorize (401, 403)
│   └── validators.test.js         # schémas Zod
└── integration/                   # supertest + vraie base de test
    ├── auth.test.js               # register, login, me
    ├── roles.test.js              # matrice des droits, gestion des utilisateurs
    └── donneurs-dons.test.js      # CRUD, 400/404/409, historique, pagination
```

`app.js` exporte l'application **sans** appeler `listen()`. Supertest peut donc l'utiliser
directement, sans démarrer de serveur ni occuper un port.

### Lancer les tests

```bash
npm run test:unit          # tests unitaires seuls (sans MySQL)

npm run db:test:prepare    # applique les migrations sur la base sangconnect_test
npm run test:run           # tous les tests
npm test                   # mode watch
npm run test:coverage      # rapport de couverture (dossier coverage/)
```

> Les tests d'intégration **vident la base** avant chaque test (`resetDatabase()`).
> `.env.test` doit donc toujours pointer vers `sangconnect_test`, jamais vers la base de développement.

Résultat attendu : **8 fichiers, 51 tests**.

---

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | connexion MySQL utilisée par Prisma |
| `PORT` | port HTTP (3000 par défaut) |
| `JWT_SECRET` | clé de signature des tokens : longue, aléatoire, jamais publiée |
| `JWT_EXPIRES_IN` | durée de validité d'un token (`1h`, `15m`…) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | compte administrateur créé par le seed |

Le fichier `.env` est dans `.gitignore`. Seul `.env.example` est versionné.
