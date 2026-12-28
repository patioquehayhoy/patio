/** La ruta dentro del bucket de una foto propia (`…/public/<bucket>/<uid>/…`); null si no es suya. */
export function ownStoragePath(url: string | null | undefined, bucket: string, userId: string): string | null {
  const path = url?.split(`/public/${bucket}/`)[1]?.split('?')[0];
  return path?.startsWith(`${userId}/`) ? path : null;
}
