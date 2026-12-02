# Atelier 1 — Premier serveur HTTP avec Node.js

Projet fil rouge : **SangConnect**, une API de gestion des dons de sang.
Dans cet atelier, le serveur est écrit uniquement avec le module natif `node:http` (sans Express).

## Démarrer

```bash
npm install
npm start        # lancement simple
npm run dev      # relance automatique à chaque modification (node --watch)
```

Le serveur écoute sur `http://localhost:3000`.

## Organisation

```
src/
├── server.js       # création du serveur + table des routes
└── utils/http.js   # fonction sendJson()
```

Au lieu d'enchaîner des `if (req.url === ...)`, les routes sont décrites dans un objet
`routes` : chaque chemin associe une méthode HTTP à une fonction qui renvoie la réponse.
Ajouter une route revient donc à ajouter une entrée dans cet objet.

## Routes

| Route | Méthode | Description |
| --- | --- | --- |
| `/` | GET | Message d'accueil |
| `/api/health` | GET | État du serveur (status, uptime, date) |
| `/api/info` | GET | Nom, version, environnement, version de Node |
| `/api/diagnostic` | GET | Renvoie la méthode, l'URL et les en-têtes reçus |
| `/api/welcome` | GET | Message de bienvenue de l'API |
| `/api/version` | GET | Version de l'application |

## Codes HTTP renvoyés

- **200 OK** : la route existe et la méthode est acceptée.
- **404 Not Found** : le chemin demandé n'existe pas.
- **405 Method Not Allowed** : le chemin existe mais pas avec cette méthode
  (l'en-tête `Allow` indique les méthodes acceptées).

## Tests avec curl

```bash
# Routes valides
curl -i http://localhost:3000/
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/info
curl -i http://localhost:3000/api/diagnostic
curl -i http://localhost:3000/api/welcome
curl -i http://localhost:3000/api/version

# 404 : route inconnue
curl -i http://localhost:3000/api/inexistante

# 405 : mauvaise méthode
curl -i -X POST http://localhost:3000/api/version
curl -i -X DELETE http://localhost:3000/api/welcome
```

Exemple de réponse 405 :

```json
{ "error": "Méthode non autorisée", "method": "POST", "allowedMethods": ["GET"] }
```

## La fonction `sendJson()`

`sendJson(res, statusCode, payload)` (dans `src/utils/http.js`) regroupe ce qu'il faut
faire pour chaque réponse JSON :

1. `JSON.stringify(payload)` transforme l'objet JavaScript en texte JSON ;
2. `res.writeHead()` fixe le code HTTP et les en-têtes `Content-Type` / `Content-Length` ;
3. `res.end()` envoie le corps et termine la réponse.

Ainsi, chaque route n'a qu'une ligne à écrire : `sendJson(res, 200, { status: "ok" })`.
