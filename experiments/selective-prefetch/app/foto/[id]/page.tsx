import { cacheLife, navigation } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { findPhoto } from '@/features/gallery/catalog';

interface PhotoPageProps {
  params: Promise<{ id: string }>;
}

async function getPhotoTitle(id: string) {
  'use cache';
  cacheLife('hours');
  return findPhoto(id)?.title;
}

async function getPhotoNote(id: string) {
  'use cache';
  cacheLife('hours');
  return findPhoto(id)?.description;
}

async function PhotoTitle({ params }: PhotoPageProps) {
  const title = await getPhotoTitle((await params).id);
  if (!title) notFound();

  return <h1>{title}</h1>;
}

async function PhotoNote({ params }: PhotoPageProps) {
  await navigation();
  const note = await getPhotoNote((await params).id);
  if (!note) return null;

  return (
    <section aria-label="Nota de la foto">
      <h2>Nota de la foto</h2>
      <p>{note}</p>
    </section>
  );
}

export default function PhotoPage({ params }: PhotoPageProps) {
  return (
    <>
      <p className="eyebrow">Recorrido de la galería</p>
      <Suspense fallback={<p>Cargando el título…</p>}>
        <PhotoTitle params={params} />
      </Suspense>
      <Suspense fallback={<p>Cargando la nota…</p>}>
        <PhotoNote params={params} />
      </Suspense>
      <Link href="/" prefetch={false}>Volver a la comparación</Link>
    </>
  );
}
