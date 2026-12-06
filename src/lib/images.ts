export type PreparedImage = {
  blob: Blob;
  dataUrl: string;
};

const MAX_EDGE = 1600;
const MAX_INLINE_BYTES = 480_000;

const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
const uploadPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read that image.'));
    reader.readAsDataURL(file);
  });
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not open that image.'));
    image.src = src;
  });
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Could not prepare that image.'));
    }, type, quality);
  });
}

/** Resize and compress a photo so it is quick to upload and light on the page. */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith('image/')) throw new Error('Not an image');
  const originalDataUrl = await fileToDataUrl(file);
  const image = await loadImage(originalDataUrl);
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));

  if (scale === 1 && originalDataUrl.length < MAX_INLINE_BYTES) {
    return { blob: file, dataUrl: originalDataUrl };
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) return { blob: file, dataUrl: originalDataUrl };
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const type = 'image/webp';
  const blob = await canvasToBlob(canvas, type, 0.82);
  return { blob, dataUrl: canvas.toDataURL(type, 0.82) };
}

async function uploadToCloudinary(file: File): Promise<string> {
  const prepared = await prepareImage(file);
  const body = new FormData();
  body.append('file', prepared.blob, file.name.replace(/\.[^.]+$/, '.webp'));
  body.append('upload_preset', uploadPreset);
  body.append('folder', 'john-hay-hotels');

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data?.error?.message === 'string' ? data.error.message : 'Cloudinary upload failed.';
    throw new Error(message);
  }
  if (typeof data.secure_url !== 'string' || !data.secure_url) {
    throw new Error('Cloudinary did not return an image URL.');
  }
  return data.secure_url as string;
}

/**
 * Stores an uploaded photo/receipt in Cloudinary.
 *
 * Existing site/library images remain local asset references and are not uploaded.
 */
export async function storeImage(file: File): Promise<string> {
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary is not configured. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to .env.');
  }
  return uploadToCloudinary(file);
}
