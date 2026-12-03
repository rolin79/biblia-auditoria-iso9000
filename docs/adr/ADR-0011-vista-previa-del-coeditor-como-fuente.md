# ADR-0011: la vista previa oficial de un coeditor como fuente de numerales

- **Estado:** aceptada (2026-12-02)
- **Contexto relacionado:** ADR-0010 (norma nacional IDT) y `docs/normative-validation.md` §4 y §5.

## Contexto
La orden de auditoría del contenido pidió citar subapartados específicos de ISO/IEC/IEEE 90003:2018 (por ejemplo 7.1.3, 7.5.3, 8.3.4, 8.5.5, 8.5.6 y 9.1). La vista previa de ISO OBP solo muestra dos niveles del índice y no muestra los capítulos 9 y 10. IEC, coeditora de la norma, publica una vista previa oficial (portada e índice completo) de ISO/IEC/IEEE 90003:2018(E). La distribuye su distribuidor autorizado VDE VERLAG.

## Decisión
- Se añade el tipo de fuente `official_publisher_preview` en Zod, en el enum de Prisma y en la migración `20261202180000_source_type_publisher_preview`.
- Ese tipo cuenta como fuente de numerales (`NUMERAL_SOURCE_TYPES`).
- De esa vista previa solo se toman numerales y títulos. No se usa ni se reproduce el contenido de los apartados.
- Una ficha que cite un subapartado confirmado así **no** queda validada en su contenido. El índice confirma la estructura, no la aplicabilidad (sección 6 de la orden).

## Consecuencias
- Hay 10 numerales nuevos de 90003 en `data/clauses.json`, en inglés como el resto de esa norma.
- Las descargas de extractos de otros editores (por ejemplo AENOR para ISO 19011) siguen requiriendo autorización explícita. En esta sesión el entorno bloqueó una, así que esos numerales no se cargaron.
