import Link from 'next/link';
import { Suspense } from 'react';

interface PrefetchPageProps {
  searchParams: Promise<{ mode?: string | string[] }>;
}

async function PhotoLink({ searchParams }: PrefetchPageProps) {
  const highIntent = (await searchParams).mode === 'navigation';

  return (
    <section aria-label="Enlace del experimento">
      <p>
        {highIntent
          ? 'Siguiente foto del recorrido: precarga también la nota.'
          : 'Enlace de catálogo: precarga el título; deja la nota para el clic.'}
      </p>
      <Link href="/foto/costa" prefetch={highIntent ? 'navigation' : true}>
        Abrir «Donde termina la tierra»
      </Link>
    </section>
  );
}

export default function PrefetchPage({ searchParams }: PrefetchPageProps) {
  return (
    <>
      <p className="eyebrow">Galería · Next.js 16.5</p>
      <h1>¿Qué vale la pena precargar?</h1>
      <p>
        En un catálogo no sabes qué foto se abrirá. En un recorrido guiado, la siguiente foto es
        una opción más probable. Los dos enlaces llegan al mismo detalle; cambia lo que se prepara.
      </p>
      <form method="get" aria-label="Cambiar estrategia de precarga">
        <button name="mode" value="catalog">Enlace de catálogo</button>
        <button name="mode" value="navigation">Siguiente foto del recorrido</button>
      </form>
      <Suspense fallback={<p>Preparando el enlace…</p>}>
        <PhotoLink searchParams={searchParams} />
      </Suspense>
    </>
  );
}
