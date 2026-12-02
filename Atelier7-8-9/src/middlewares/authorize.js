import { httpError } from "../utils/httpError.js";

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(httpError(401, "Authentification requise"));

    if (!roles.includes(req.user.role)) {
      return next(httpError(403, `Accès refusé : rôle ${roles.join(" ou ")} requis`));
    }

    next();
  };
}
