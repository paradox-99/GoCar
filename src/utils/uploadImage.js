import auth from '../firebase/firebase.config';
import { axiosPublic } from '../hooks/useAxiosPublic';

// Photos larger than this are scaled down before upload. The backend runs on
// Vercel, which rejects request bodies over 4.5 MB.
const SHRINK_OVER_BYTES = 1.5 * 1024 * 1024;
const MAX_DIMENSION = 1600;

const canvasToBlob = (canvas, type, quality) =>
    new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * Scale a large photo down to at most MAX_DIMENSION px on its longest side.
 * Prefers WebP (keeps transparency); falls back to JPEG on a white background.
 * Returns the original file if it is small, a GIF, or can't be decoded here.
 */
const shrinkImage = async (file) => {
    if (file.size <= SHRINK_OVER_BYTES || file.type === 'image/gif') return file;

    try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        const ctx = canvas.getContext('2d');

        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        let blob = await canvasToBlob(canvas, 'image/webp', 0.85);

        if (!blob || blob.type !== 'image/webp') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            blob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
        }
        bitmap.close?.();

        if (!blob || blob.size >= file.size) return file;
        const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
        return new File([blob], `${baseName}.${ext}`, { type: blob.type });
    } catch {
        return file;
    }
};

/**
 * Upload one image through the backend (POST /uploadRoutes/upload), which
 * forwards it to ImgBB, so the ImgBB key never reaches the browser.
 * Works with the session cookie or, during sign-up before a session exists,
 * the Firebase ID token. Resolves to the public image URL.
 */
export const uploadImage = async (file, folder = 'uploads') => {
    const image = await shrinkImage(file);

    const headers = {
        'Content-Type': image.type,
        // Headers must be ASCII, so the name is URI-encoded
        'X-File-Name': encodeURIComponent(image.name || 'image'),
        'X-Folder': folder,
    };
    const idToken = await auth.currentUser?.getIdToken();
    if (idToken) headers.Authorization = `Bearer ${idToken}`;

    const { data } = await axiosPublic.post('uploadRoutes/upload', image, {
        headers,
        // Send the raw File, not JSON
        transformRequest: [(d) => d],
    });
    return data.fileUrl;
};

/** A readable message for a failed upload. */
export const uploadErrorMessage = (err) => {
    if (err?.response?.status === 413) return 'The image is too large. Please choose a smaller one.';
    return err?.response?.data?.message || err?.message || 'Upload failed.';
};
