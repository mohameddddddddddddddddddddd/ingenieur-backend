export const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
};

export function assertConfig() {
  if (!config.jwtSecret) {
    throw new Error("JWT_SECRET manquant : copiez .env.example en .env");
  }
}
