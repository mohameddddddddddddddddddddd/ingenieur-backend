export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Le corps de la requête n'est pas un JSON valide" });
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
