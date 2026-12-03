/**
 * Datos académicos del proyecto, confirmados por el propietario el 2026-12-02.
 * Regla permanente: no se inventan nombres ni datos. Lo que aún no existe (por ejemplo, la URL
 * pública del repositorio) queda en `null` y la UI lo muestra como «Por confirmar».
 */
export const PENDING_LABEL = "Por confirmar";

export interface AcademicInfo {
  projectName: string;
  /** Denominación institucional completa. */
  institution: string;
  /** Nombre corto para espacios reducidos (pie de página). */
  institutionShort: string;
  program: string;
  course: string;
  group: string;
  topic: string;
  professor: string | null;
  /** Integrantes del grupo, en el orden y con la escritura que entregó el propietario. */
  members: string[];
  examDate: string;
  /** Titular declarado de los derechos sobre el código propio (ver LICENSE y NOTICE.md). */
  codeHolder: string;
  /** URL pública del repositorio; `null` mientras no exista y se haya verificado. */
  repositoryUrl: string | null;
}

export const ACADEMIC_INFO: AcademicInfo = {
  projectName: "Biblia de Auditoría de Sistemas",
  institution: "Corporación Universitaria Empresarial de Salamanca — UniSalamanca",
  institutionShort: "UniSalamanca",
  program: "Ingeniería de Sistemas",
  course: "Auditoría de Sistemas (SEP079)",
  group: "Grupo 7",
  topic: "Familia ISO 9000 (ISO 9001, ISO 19011 e ISO/IEC/IEEE 90003)",
  professor: "Mauricio Javier Bertel Dominguez",
  members: [
    "Henry Alexander Estrada Velandia",
    "Duván Aponte Ramirez",
    "Javier Danilo Tovar Bernal",
    "Jhon Alexis Ferla Perez",
    "Rafael Ricardo Zuñiga Mora",
  ],
  examDate: "4 de diciembre de 2026",
  codeHolder: "Henry Alexander Estrada Velandia",
  // Verificada el 2026-12-02: repositorio público, accesible sin autenticación.
  repositoryUrl: "https://github.com/rolin79/biblia-auditoria-iso9000",
};
