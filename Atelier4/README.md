# Atelier 4 — Validation avec Zod et gestion centralisée des erreurs

Projet fil rouge : **SangConnect**. On reprend l'API de l'atelier 3 et on la sécurise :

- toutes les entrées (`body`, `params`, `query`) sont validées avec **Zod** ;
- un middleware `validate()` réutilisable renvoie un **400** détaillé ;
- les erreurs sont gérées à un seul endroit par le middleware **errorHandler**.

## Démarrer

```bash
npm install
npm run dev
npm run demo:zod    # petit script pour découvrir safeParse()
```

## Ce qui change par rapport à l'atelier 3

```
src/
├── validators/
│   ├── common.js              # groupes sanguins, schéma d'id, helper texte()
│   ├── donneur.validator.js   # donneurSchema, donneurPatchSchema, donneurQuerySchema
│   └── centre.validator.js
└── middlewares/
    ├── validate.js            # validate(schema, "body" | "params" | "query")
    └── errorHandler.js        # notFound + errorHandler (toujours en dernier)
```

- Les controllers n'ont plus de `try/catch` : avec **Express 5**, une erreur levée dans une
  fonction `async` est transmise automatiquement à `errorHandler`.
- Les services lèvent des erreurs avec un `statusCode` (ex. 404) ; `errorHandler` s'en sert
  pour répondre. Les erreurs 500 sont journalisées et le détail n'est pas exposé au client.
- Un donneur a maintenant aussi un `email` et un `telephone`.

## Règles de validation

| Champ | Règle |
| --- | --- |
| `nom`, `prenom` | texte, au moins 2 caractères |
| `email` | adresse e-mail valide |
| `telephone` | au moins 8 caractères |
| `groupeSanguin` | une valeur parmi A+, A-, B+, B-, AB+, AB-, O+, O- |
| `:id` | entier strictement positif |
| `PATCH` | au moins un champ envoyé |

## Exercice — tester chaque validation

| Cas | Requête | Résultat attendu |
| --- | --- | --- |
| Donneur valide | `POST /api/donneurs` avec tous les champs | **201** + donneur créé |
| Nom trop court | `"nom": "S"` | **400**, champ `nom` |
| Groupe invalide | `"groupeSanguin": "XYZ"` | **400**, champ `groupeSanguin` |
| Prénom absent | pas de `prenom` | **400**, « Le prénom est obligatoire » |
| Id non numérique | `GET /api/donneurs/abc` | **400**, champ `id` |
| Filtre invalide | `GET /api/donneurs?groupeSanguin=XYZ` | **400** |
| Id inexistant | `GET /api/centres/99` | **404** |
| PATCH vide | `PATCH /api/centres/1` avec `{}` | **400** |
| JSON cassé | corps `{bad` | **400**, « JSON non valide » |

```bash
# Cas valide
curl -i -X POST http://localhost:3000/api/donneurs \
  -H "Content-Type: application/json" \
  -d '{"nom":"Saidi","prenom":"Rania","email":"rania.saidi@mail.tn","telephone":"29555000","groupeSanguin":"A-"}'

# Plusieurs erreurs à la fois
curl -i -X POST http://localhost:3000/api/donneurs \
  -H "Content-Type: application/json" -d '{"nom":"S","groupeSanguin":"XYZ"}'

curl -i http://localhost:3000/api/donneurs/abc
curl -i "http://localhost:3000/api/donneurs?groupeSanguin=XYZ"
```

Exemple de réponse 400 :

```json
{
  "message": "Données invalides",
  "errors": [
    { "field": "nom", "message": "Le nom doit contenir au moins 2 caractères" },
    { "field": "prenom", "message": "Le prénom est obligatoire" },
    { "field": "groupeSanguin", "message": "Groupe sanguin invalide (valeurs possibles : A+, A-, B+, B-, AB+, AB-, O+, O-)" }
  ]
}
```

Une collection Postman est fournie : `SangConnect-Atelier4.postman_collection.json`.
