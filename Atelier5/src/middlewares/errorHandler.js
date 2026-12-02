import { Prisma } from "@prisma/client";

const PRISMA_ERRORS = {
  P2000: [400, "Valeur trop longue pour l'un des champs"],
  P2002: [409, "Cette ressource existe déjà (valeur unique en double)"],
  P2003: [409, "Opération impossible : la ressource est liée à d'autres données"],
  P2025: [404, "Ressource introuvable"],
};

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Le corps de la requête n'est pas un JSON valide" });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const [status, message] = PRISMA_ERRORS[err.code] ?? [500, "Erreur de base de données"];
    if (status >= 500) console.error(err);
    return res.status(status).json({ message, code: err.code });
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error(err.message);
    return res.status(503).json({ message: "Base de données indisponible" });
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ message: "Données incompatibles avec le modèle" });
  }

  const status = err.statusCode || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status >= 500 ? "Erreur interne du serveur" : err.message,
  });
}

export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} introuvable` });
}
