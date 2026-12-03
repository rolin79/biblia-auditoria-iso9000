# ADR-0001 — Estrategia mixta de ediciones normativas

- **Estado:** Aceptada (2026-12-02, decisión del propietario)
- **Contexto:** ISO 9001:2026 (2026-09-16) e ISO 19011:2026 (2026-05) sustituyeron a las ediciones 2015 y 2018. ISO/IEC/IEEE 90003:2018 sigue vigente y orienta sobre ISO 9001:2015. En clase se estudiaron las ediciones 2015/2018.
- **Decisión:** La base académica es 9001:2015, 19011:2018 y 90003:2018. Las ediciones 2026 se registran en `standard_editions` con estado `current`, y sus cambios se documentan en la página «Actualizaciones normativas 2026» (tabla `normative_updates`), solo con fuentes oficiales. El buscador tiene un selector de edición. Cada ficha pertenece a un `clause` y este a una `standard_edition`, así que un numeral nunca existe fuera de su edición. Las relaciones entre fichas de ediciones distintas se rechazan con un trigger. Si en el futuro se validan las fichas 2026, se agregan por seed sin cambiar el esquema.
- **Consecuencias:** El selector de 2026 mostrará «sin fichas publicadas» hasta que existan fichas verificadas. En la UI, las ediciones se etiquetan como `Vigente`, `Sustituida` o `Retirada` con color y texto (sin depender solo del color).
