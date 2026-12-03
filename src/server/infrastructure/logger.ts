import pino from "pino";

/**
 * Logger estructurado (JSON). Nunca registrar secretos ni cadenas de conexión:
 * los campos sensibles se ocultan con `redact`.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "hea-iso-app" },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "*.password",
      "*.DATABASE_URL",
      "*.DIRECT_URL",
    ],
    censor: "[oculto]",
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
