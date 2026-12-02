const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ content: { "application/json": { schema } } });
const idParam = { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } };
const secured = [{ bearerAuth: [] }];

const err = (description) => ({ description, ...json(ref("Error")) });
const E = {
  400: err("Données invalides"),
  401: err("Authentification requise ou token invalide"),
  403: err("Rôle insuffisant"),
  404: err("Ressource introuvable"),
  409: err("Conflit (doublon ou ressource liée)"),
};

function crud({ tag, schema, input, roles, publicRead = false, query = [] }) {
  const readSecurity = publicRead ? [] : secured;
  return {
    collection: {
      get: {
        tags: [tag], summary: `Lister les ${tag.toLowerCase()}`, security: readSecurity,
        parameters: query,
        responses: { 200: { description: "OK", ...json({ type: "array", items: ref(schema) }) }, 400: E[400], ...(publicRead ? {} : { 401: E[401] }) },
      },
      post: {
        tags: [tag], summary: `Créer (${roles.write})`, security: secured,
        requestBody: { required: true, ...json(ref(input)) },
        responses: { 201: { description: "Créé", ...json(ref(schema)) }, 400: E[400], 401: E[401], 403: E[403], 409: E[409] },
      },
    },
    item: {
      parameters: [idParam],
      get: {
        tags: [tag], summary: "Consulter", security: readSecurity,
        responses: { 200: { description: "OK", ...json(ref(schema)) }, 404: E[404] },
      },
      put: {
        tags: [tag], summary: `Remplacer (${roles.write})`, security: secured,
        requestBody: { required: true, ...json(ref(input)) },
        responses: { 200: { description: "Modifié", ...json(ref(schema)) }, 400: E[400], 401: E[401], 403: E[403], 404: E[404] },
      },
      patch: {
        tags: [tag], summary: `Modifier partiellement (${roles.write})`, security: secured,
        requestBody: { required: true, ...json(ref(input)) },
        responses: { 200: { description: "Modifié", ...json(ref(schema)) }, 400: E[400], 401: E[401], 403: E[403], 404: E[404] },
      },
      delete: {
        tags: [tag], summary: `Supprimer (${roles.remove})`, security: secured,
        responses: { 204: { description: "Supprimé" }, 401: E[401], 403: E[403], 404: E[404], 409: E[409] },
      },
    },
  };
}

const groupes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const q = (name, schema, description) => ({ name, in: "query", required: false, schema, description });

const donneurs = crud({
  tag: "Donneurs", schema: "Donneur", input: "DonneurInput",
  roles: { write: "ADMIN, AGENT_CENTRE", remove: "ADMIN" },
  query: [
    q("groupeSanguin", { type: "string", enum: groupes }),
    q("nom", { type: "string" }, "Le nom contient..."),
    q("sort", { type: "string", enum: ["nom", "prenom", "createdAt"] }),
    q("order", { type: "string", enum: ["asc", "desc"] }),
  ],
});
const centres = crud({
  tag: "Centres", schema: "Centre", input: "CentreInput", publicRead: true,
  roles: { write: "ADMIN", remove: "ADMIN" },
  query: [q("ville", { type: "string" })],
});
const dons = crud({
  tag: "Dons", schema: "Don", input: "DonInput",
  roles: { write: "ADMIN, AGENT_CENTRE (création) / ADMIN, RESPONSABLE_STOCK (modification)", remove: "ADMIN, RESPONSABLE_STOCK" },
  query: [
    q("donneurId", { type: "integer" }), q("centreId", { type: "integer" }),
    q("ville", { type: "string" }), q("groupeSanguin", { type: "string", enum: groupes }),
    q("page", { type: "integer", default: 1 }), q("limit", { type: "integer", default: 10, maximum: 100 }),
  ],
});
dons.collection.get.responses[200] = { description: "Page de dons", ...json(ref("DonPage")) };

export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "SangConnect API",
    version: "1.0.0",
    description:
      "API REST de gestion des dons de sang : donneurs, centres de collecte, dons et utilisateurs.\n\n" +
      "1. `POST /api/auth/login` pour obtenir un token\n2. Bouton **Authorize** → coller le token\n3. Tester les routes protégées",
  },
  servers: [{ url: "http://localhost:3000", description: "Développement" }],
  tags: [
    { name: "Auth", description: "Inscription, connexion, profil" },
    { name: "Users", description: "Gestion des comptes (ADMIN)" },
    { name: "Donneurs" }, { name: "Centres" }, { name: "Dons" },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: {
        type: "object",
        properties: {
          message: { type: "string", example: "Ressource introuvable" },
          errors: { type: "array", items: { type: "object", properties: { field: { type: "string" }, message: { type: "string" } } } },
        },
      },
      Role: { type: "string", enum: ["ADMIN", "AGENT_CENTRE", "RESPONSABLE_STOCK"] },
      User: {
        type: "object",
        properties: { id: { type: "integer" }, nom: { type: "string" }, email: { type: "string" }, role: ref("Role"), createdAt: { type: "string", format: "date-time" } },
      },
      RegisterInput: {
        type: "object", required: ["nom", "email", "password"],
        properties: { nom: { type: "string", example: "Rania Saidi" }, email: { type: "string", format: "email", example: "rania@sangconnect.tn" }, password: { type: "string", example: "Secret123", description: "8 caractères min., 1 majuscule, 1 chiffre" } },
      },
      LoginInput: {
        type: "object", required: ["email", "password"],
        properties: { email: { type: "string", example: "admin@sangconnect.tn" }, password: { type: "string", example: "Admin@2026!" } },
      },
      LoginResponse: { type: "object", properties: { token: { type: "string" }, user: ref("User") } },
      UserUpdate: {
        type: "object",
        properties: { nom: { type: "string" }, email: { type: "string" }, password: { type: "string" }, role: ref("Role") },
      },
      DonneurInput: {
        type: "object", required: ["nom", "prenom", "email", "telephone", "groupeSanguin"],
        properties: {
          nom: { type: "string", example: "Saidi" }, prenom: { type: "string", example: "Rania" },
          email: { type: "string", example: "rania.saidi@mail.tn" }, telephone: { type: "string", example: "29 555 000" },
          groupeSanguin: { type: "string", enum: groupes, example: "A-" },
        },
      },
      Donneur: { allOf: [{ type: "object", properties: { id: { type: "integer" }, createdAt: { type: "string", format: "date-time" } } }, ref("DonneurInput")] },
      CentreInput: {
        type: "object", required: ["nom", "ville", "adresse", "telephone"],
        properties: {
          nom: { type: "string", example: "Banque du sang - CHU Sahloul" }, ville: { type: "string", example: "Sousse" },
          adresse: { type: "string", example: "Route de la ceinture" }, telephone: { type: "string", example: "73 369 000" },
        },
      },
      Centre: { allOf: [{ type: "object", properties: { id: { type: "integer" } } }, ref("CentreInput")] },
      DonInput: {
        type: "object", required: ["donneurId", "centreId", "volume"],
        properties: {
          donneurId: { type: "integer", example: 1 }, centreId: { type: "integer", example: 2 },
          volume: { type: "integer", minimum: 200, maximum: 600, example: 450 },
          dateDon: { type: "string", format: "date-time" },
        },
      },
      Don: {
        type: "object",
        properties: {
          id: { type: "integer" }, volume: { type: "integer" }, dateDon: { type: "string", format: "date-time" },
          donneurId: { type: "integer" }, centreId: { type: "integer" },
          donneur: { type: "object", properties: { id: { type: "integer" }, nom: { type: "string" }, prenom: { type: "string" }, groupeSanguin: { type: "string" } } },
          centre: { type: "object", properties: { id: { type: "integer" }, nom: { type: "string" }, ville: { type: "string" } } },
        },
      },
      DonPage: {
        type: "object",
        properties: {
          data: { type: "array", items: ref("Don") },
          meta: { type: "object", properties: { total: { type: "integer" }, page: { type: "integer" }, limit: { type: "integer" }, totalPages: { type: "integer" } } },
        },
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Auth"], summary: "Créer un compte (rôle AGENT_CENTRE par défaut)",
        requestBody: { required: true, ...json(ref("RegisterInput")) },
        responses: { 201: { description: "Compte créé", ...json(ref("User")) }, 400: E[400], 409: E[409] },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"], summary: "Se connecter et obtenir un JWT",
        requestBody: { required: true, ...json(ref("LoginInput")) },
        responses: { 200: { description: "Connecté", ...json(ref("LoginResponse")) }, 400: E[400], 401: E[401] },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"], summary: "Mon profil", security: secured,
        responses: { 200: { description: "OK", ...json(ref("User")) }, 401: E[401] },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"], summary: "Lister les comptes (ADMIN)", security: secured,
        responses: { 200: { description: "OK", ...json({ type: "array", items: ref("User") }) }, 401: E[401], 403: E[403] },
      },
    },
    "/api/users/{id}": {
      parameters: [idParam],
      get: { tags: ["Users"], summary: "Consulter un compte (ADMIN)", security: secured, responses: { 200: { description: "OK", ...json(ref("User")) }, 401: E[401], 403: E[403], 404: E[404] } },
      put: {
        tags: ["Users"], summary: "Modifier un compte, y compris son rôle (ADMIN)", security: secured,
        requestBody: { required: true, ...json(ref("UserUpdate")) },
        responses: { 200: { description: "Modifié", ...json(ref("User")) }, 400: E[400], 401: E[401], 403: E[403], 404: E[404], 409: E[409] },
      },
      delete: { tags: ["Users"], summary: "Supprimer un compte (ADMIN)", security: secured, responses: { 204: { description: "Supprimé" }, 400: E[400], 401: E[401], 403: E[403], 404: E[404] } },
    },
    "/api/donneurs": donneurs.collection,
    "/api/donneurs/{id}": donneurs.item,
    "/api/donneurs/{id}/dons": {
      parameters: [idParam],
      get: { tags: ["Donneurs"], summary: "Historique des dons d'un donneur", security: secured, responses: { 200: { description: "Donneur + dons + nombreDons + volumeTotal" }, 401: E[401], 404: E[404] } },
    },
    "/api/centres": centres.collection,
    "/api/centres/{id}": centres.item,
    "/api/dons": dons.collection,
    "/api/dons/{id}": dons.item,
  },
};
