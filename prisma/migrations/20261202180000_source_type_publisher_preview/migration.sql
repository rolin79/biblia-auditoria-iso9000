-- ADR-0011: la vista previa oficial de un coeditor (p. ej., el índice de ISO/IEC/IEEE 90003
-- que publica IEC) puede confirmar numerales y títulos. Solo se usan numerales y títulos.
ALTER TYPE "source_type" ADD VALUE IF NOT EXISTS 'official_publisher_preview';
