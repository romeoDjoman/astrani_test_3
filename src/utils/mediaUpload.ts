import { User } from 'firebase/auth';

const MAX_DIMENSION = 1400;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const SKIP_COMPRESS_BYTES = 260 * 1024;

/**
 * Compresses large camera/device photos in the browser to crisp JPEG/WebP
 * so uploads stay fast on mobile and storefront loading stays snappy.
 */
async function compressImageFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Veuillez sélectionner une image valide (JPEG, PNG ou WebP).');
  }

  const supported = ['image/jpeg', 'image/png', 'image/webp'];
  if (supported.includes(file.type) && file.size <= SKIP_COMPRESS_BYTES) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Impossible de lire ce fichier image.'));
      el.src = objectUrl;
    });

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) {
      throw new Error('Dimensions de l’image invalides.');
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(natW, natH));
    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    const preferPng = file.type === 'image/png' && file.size <= 1.2 * 1024 * 1024;
    if (!preferPng) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outType = preferPng ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outType, preferPng ? undefined : 0.85)
    );
    if (!blob) {
      return file;
    }

    if (blob.size > MAX_UPLOAD_BYTES) {
      const smallerBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.72)
      );
      if (smallerBlob) {
        return new File([smallerBlob], 'photo.jpg', { type: 'image/jpeg' });
      }
    }

    const ext = outType === 'image/png' ? 'png' : 'jpg';
    return new File([blob], `photo.${ext}`, { type: outType });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadProductImageFromDevice(file: File, user: User): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Veuillez sélectionner un fichier image (JPEG, PNG ou WebP).');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Le fichier d’origine est trop volumineux (max 20 Mo avant compression).');
  }

  const prepared = await compressImageFile(file);
  if (prepared.size > MAX_UPLOAD_BYTES) {
    throw new Error('L’image reste supérieure à 5 Mo après compression.');
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', prepared);

  const endpoints = ['/api/upload-image.php', '/api/upload-image'];
  let lastError = 'Échec de l’importation de la photo.';

  for (const endpoint of endpoints) {
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: formData,
      });

      const contentType = resp.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? ((await resp.json().catch(() => ({}))) as { url?: string; error?: string }) : {};

      if (resp.ok && data.url) {
        return data.url;
      }

      // If endpoint does not exist on this host (404/405) or PHP wasn't executed (non-JSON), try the fallback endpoint
      if (resp.status === 404 || resp.status === 405 || !isJson) {
        continue;
      }

      lastError = data.error || lastError;
      throw new Error(lastError);
    } catch (err) {
      if (err instanceof Error && err.message === lastError) {
        throw err;
      }
      lastError = err instanceof Error ? err.message : lastError;
    }
  }

  throw new Error(lastError);
}
