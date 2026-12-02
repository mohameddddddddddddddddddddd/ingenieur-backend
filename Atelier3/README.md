# Atelier 3 — API REST CRUD avec Express

Projet fil rouge : **SangConnect**. On passe de `node:http` à **Express 5** et on implémente
le CRUD complet (Create, Read, Update, Delete) sur les donneurs et les centres.
Les données sont encore en mémoire.

## Démarrer

```bash
npm install
npm run dev     # nodemon
```

## Structure

```
src/
├── server.js             # lance le serveur
├── app.js                # configuration Express (json, routes, 404)
├── routes/               # router.route("/").get().post() ...
├── controllers/          # lecture de req, codes HTTP
├── services/             # règles métier (404 si introuvable)
├── repositories/         # accès aux données
├── data/seed.js          # données initiales
└── utils/
    ├── memoryStore.js    # stockage en mémoire générique (ids auto-incrémentés)
    ├── validation.js     # missingFields(), pick()
    └── httpError.js      # crée une erreur avec un statusCode
```

## Ressources REST

Les URI sont des **noms au pluriel** : `donneurs`, `centres`, `dons`, `stocks`, `utilisateurs`.

**Pourquoi `/api/donneurs` et pas `/api/getDonneurs` ?**
En REST, l'URI désigne une *ressource* et c'est la *méthode HTTP* qui dit l'action.
`GET /api/donneurs` lit, `POST /api/donneurs` crée. Mettre le verbe dans l'URL
(`getDonneurs`, `createDonneur`...) multiplie les routes et casse cette convention.

| Ressource | URI |
| --- | --- |
| Donneurs | `/api/donneurs` |
| Centres | `/api/centres` |
| Dons | `/api/dons` |
| Stocks | `/api/stocks` |
| Utilisateurs | `/api/utilisateurs` |

## Endpoints implémentés

| Méthode | Route | Effet | Succès | Erreurs |
| --- | --- | --- | --- | --- |
| GET | `/api/donneurs?groupeSanguin=O-` | liste (filtre optionnel) | 200 | — |
| GET | `/api/donneurs/:id` | détail | 200 | 404 |
| POST | `/api/donneurs` | création | 201 | 400 |
| PUT | `/api/donneurs/:id` | remplacement complet | 200 | 400, 404 |
| PATCH | `/api/donneurs/:id` | modification partielle | 200 | 404 |
| DELETE | `/api/donneurs/:id` | suppression | 204 | 404 |

Mêmes routes pour `/api/centres` (filtre `?ville=`). Champs obligatoires :
- donneur : `nom`, `prenom`, `groupeSanguin`
- centre : `nom`, `ville`, `adresse`, `telephone`

**PUT ou PATCH ?** `PUT` remplace toute la ressource (tous les champs sont exigés),
`PATCH` ne modifie que les champs envoyés.

## Exemples

```bash
curl -i "http://localhost:3000/api/donneurs?groupeSanguin=O-"

curl -i -X POST http://localhost:3000/api/donneurs \
  -H "Content-Type: application/json" \
  -d '{"nom":"Saidi","prenom":"Rania","groupeSanguin":"A-"}'

curl -i -X PATCH http://localhost:3000/api/donneurs/2 \
  -H "Content-Type: application/json" -d '{"groupeSanguin":"O+"}'

curl -i -X DELETE http://localhost:3000/api/donneurs/2

# 400 : champ manquant
curl -i -X POST http://localhost:3000/api/centres \
  -H "Content-Type: application/json" -d '{"nom":"Centre Kairouan"}'
```
