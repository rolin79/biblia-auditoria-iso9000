import type { Metadata } from "next";
import { ACADEMIC_INFO, PENDING_LABEL } from "@/lib/academic";

export const metadata: Metadata = {
  title: "Acerca del proyecto",
  description: "Datos académicos, metodología de validación y alcance de la Biblia de Auditoría de Sistemas.",
};

function Pending() {
  return <span className="italic text-muted-foreground">{PENDING_LABEL}</span>;
}

export default function AcercaDePage() {
  const info = ACADEMIC_INFO;
  return (
    <div className="mx-auto w-full max-w-3xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold">Acerca del proyecto</h1>
        <p className="text-muted-foreground">
          {info.projectName}: aplicativo académico de solo consulta. No tiene cuentas de usuario, no
          guarda datos personales y no usa cookies de seguimiento.
        </p>
      </header>

      <section aria-labelledby="datos" className="space-y-3">
        <h2 id="datos" className="font-heading text-xl font-bold">Datos académicos</h2>
        <dl className="grid gap-3 rounded-xl border bg-card p-5 sm:grid-cols-[12rem_1fr]">
          <dt className="font-semibold">Institución</dt>
          <dd>{info.institution}</dd>
          <dt className="font-semibold">Programa</dt>
          <dd>{info.program}</dd>
          <dt className="font-semibold">Asignatura</dt>
          <dd>{info.course}</dd>
          <dt className="font-semibold">Docente</dt>
          <dd>{info.professor ?? <Pending />}</dd>
          <dt className="font-semibold">Grupo</dt>
          <dd>{info.group}</dd>
          <dt className="font-semibold">Tema</dt>
          <dd>{info.topic}</dd>
          <dt className="font-semibold">Integrantes</dt>
          <dd>
            {info.members.length > 0 ? (
              <ul className="list-disc pl-5">
                {info.members.map((member) => (
                  <li key={member}>{member}</li>
                ))}
              </ul>
            ) : (
              <Pending />
            )}
          </dd>
          <dt className="font-semibold">Examen y sustentación</dt>
          <dd>{info.examDate}</dd>
          <dt className="font-semibold">Repositorio</dt>
          <dd>
            {info.repositoryUrl ? (
              <a href={info.repositoryUrl} className="text-primary hover:underline">
                {info.repositoryUrl}
              </a>
            ) : (
              <Pending />
            )}
          </dd>
        </dl>
      </section>

      <section aria-labelledby="metodologia" className="space-y-3">
        <h2 id="metodologia" className="font-heading text-xl font-bold">Cómo se valida cada ficha</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Se redacta una síntesis original (nunca texto literal de la norma) en estado borrador.</li>
          <li>Se contrasta el numeral y su título con el índice oficial y se registra la fuente con su fecha de consulta.</li>
          <li>Una persona del equipo revisa la ficha. Solo entonces queda verificada y se publica.</li>
        </ol>
        <p className="text-sm text-muted-foreground">
          La inteligencia artificial apoyó la arquitectura, la programación, la documentación, las
          pruebas y la revisión técnica, pero nunca es la única evidencia de precisión normativa:
          toda ficha publicada tiene revisión humana registrada. Es una revisión académica, no una
          certificación oficial.
        </p>
      </section>

      <section aria-labelledby="alcance" className="space-y-3">
        <h2 id="alcance" className="font-heading text-xl font-bold">Alcance, licencia y limitaciones</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Es material de estudio. No sustituye la norma oficial ni constituye asesoría de certificación.</li>
          <li>El sitio no declara ni certifica el cumplimiento de ninguna norma ISO.</li>
          <li>
            Las normas de ISO, IEC, IEEE e ICONTEC están protegidas por derechos de autor; consulta las
            ediciones oficiales en sus sitios. En algunos casos solo se consultaron índices o vistas
            previas oficiales, no el texto completo.
          </li>
          <li>
            El código fuente propio se distribuye con licencia MIT (titular: {info.codeHolder}). El
            contenido académico, la identidad de Henry Estrada Advisory, la de UniSalamanca y las
            normas de terceros están excluidos de esa licencia.
          </li>
          <li>
            Los cinco integrantes participaron como Grupo 7 en el trabajo académico; la titularidad
            declarada del código no limita ni sustituye esa participación.
          </li>
          <li>
            El sitio incluye componentes de terceros (bibliotecas y tipografías) con sus propias
            licencias. Consulta los{" "}
            <a href="/THIRD_PARTY_NOTICES.txt" className="text-primary hover:underline">
              avisos y licencias de terceros
            </a>
            .
          </li>
        </ul>
      </section>
    </div>
  );
}
