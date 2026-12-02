import { verifyToken } from "../utils/jwt.js";
import { httpError } from "../utils/httpError.js";

export function authenticate(req, res, next) {
  const header = req.get("Authorization");

  if (!header) {
    return next(httpError(401, "Authentification requise : en-tête Authorization manquant"));
  }

  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(httpError(401, "Format attendu : Authorization: Bearer <token>"));
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: Number(payload.sub), email: payload.email, role: payload.role };
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError" ? "Token expiré, reconnectez-vous" : "Token invalide";
    next(httpError(401, message));
  }
}
