/** Errores de aplicación con código estable y estado HTTP. Nunca llevan detalles internos. */
export const ERROR_CATALOG = {
  VALIDATION_ERROR: { status: 400, message: "Parámetros inválidos" },
  NOT_FOUND: { status: 404, message: "Recurso no encontrado" },
  METHOD_NOT_ALLOWED: { status: 405, message: "Método no permitido" },
  RATE_LIMITED: { status: 429, message: "Demasiadas solicitudes. Intenta de nuevo en unos segundos" },
  SERVICE_UNAVAILABLE: { status: 503, message: "Servicio no disponible" },
  INTERNAL_ERROR: { status: 500, message: "Error interno del servidor" },
} as const;

export type ErrorCode = keyof typeof ERROR_CATALOG;

export interface ErrorDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details: ErrorDetail[] | undefined;

  constructor(code: ErrorCode, options?: { message?: string; details?: ErrorDetail[] }) {
    super(options?.message ?? ERROR_CATALOG[code].message);
    this.name = "AppError";
    this.code = code;
    this.status = ERROR_CATALOG[code].status;
    this.details = options?.details;
  }
}
