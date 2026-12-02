# Atelier 2 — Asynchronisme et architecture en couches

Projet fil rouge : **SangConnect**. Le serveur reste en `node:http`, mais le code est
maintenant découpé en couches et utilise `async / await`.

## Démarrer

```bash
npm start            # serveur sur http://localhost:3000
npm run demo         # script de démonstration (modules, promesses, async/await)
SIMULATE_DB_ERROR=1 npm start   # simule une panne de la "base" -> GET /api/centres renvoie 500
```

## Structure

```
src/
├── server.js                  # point d'entrée
├── routes/index.js            # aiguillage URL -> controller
├── controllers/               # lit la requête, choisit le code HTTP
├── services/                  # règles métier
├── repositories/              # accès aux données (tableaux en mémoire)
├── data/seed.js               # données de départ
├── utils/                     # http.js, format.js, math.js, delay.js
└── demo.js                    # exercices sur les promesses
```

## Routes

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/donneurs` | Liste des donneurs |
| GET | `/api/donneurs/:id` | Un donneur (404 s'il n'existe pas) |
| GET | `/api/centres` | Liste des centres |
| GET | `/api/centres?ville=Sousse` | Centres d'une ville |
| GET | `/api/centres/:id` | Un centre (404 s'il n'existe pas) |

```bash
curl -i http://localhost:3000/api/donneurs
curl -i http://localhost:3000/api/donneurs/3
curl -i http://localhost:3000/api/donneurs/42        # 404
curl -i "http://localhost:3000/api/centres?ville=sousse"
curl -i -X POST http://localhost:3000/api/centres    # 405
```

## Questions de synthèse (réponses rédigées)

**1. `function f() {}` et `async function f() {}`**
Une fonction `async` renvoie toujours une promesse (même si on fait `return 5`, on obtient
`Promise<5>`), et c'est seulement à l'intérieur d'elle qu'on peut écrire `await`.

**2. `await op()` et `op().then(...)`**
Les deux attendent le résultat d'une promesse. `await` donne un code qui se lit de haut en bas
et se combine avec `try/catch` ; `.then()` passe le résultat à une fonction de rappel et
gère les erreurs avec `.catch()`.

**3. Les états d'une promesse**
*pending* (en cours), puis soit *fulfilled* (résolue avec une valeur), soit *rejected*
(rejetée avec une erreur). Une fois résolue ou rejetée, elle ne change plus.

**4. Rôle de `try/catch` avec `await`**
Si la promesse est rejetée, `await` lance l'erreur : le `catch` permet de l'intercepter
et de renvoyer une réponse propre (ex. 404 ou 500) au lieu de faire planter le serveur.

**5. Pourquoi ne pas tout mettre dans `server.js` ?**
Le fichier deviendrait énorme, difficile à lire, à tester et à modifier. Découper par
responsabilité permet de changer une partie sans casser les autres.

**6. Rôle du repository**
Il lit et écrit les données (ici des tableaux, plus tard une base). Il ne connaît ni les
règles métier ni HTTP.

**7. Rôle du service**
Il applique les règles métier (ex. « un donneur inexistant est une erreur ») en
s'appuyant sur le repository.

**8. Rôle du controller**
Il récupère les infos de la requête (id, paramètres), appelle le service et construit la
réponse HTTP avec le bon code de statut.

**9. Intérêt pour les tests**
Chaque couche peut être testée seule en remplaçant la couche du dessous par une fausse
version (mock) : les tests sont plus courts et plus précis.

**10. Passer à PostgreSQL**
Il suffit de réécrire le repository pour qu'il interroge la base. Tant que ses fonctions
gardent les mêmes noms et les mêmes retours, services et controllers ne changent pas.
