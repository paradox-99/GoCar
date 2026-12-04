import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import useAxiosPublic from './useAxiosPublic';

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

let nextId = 0;

/**
 * Upload one image File through the backend (POST /uploadRoutes/upload).
 * The server forwards it to ImgBB, so the ImgBB key never reaches the browser.
 * Resolves to the public image URL.
 */
export const uploadImageViaServer = async (axiosInstance, file, folder = 'uploads') => {
    const { data } = await axiosInstance.post('uploadRoutes/upload', file, {
        headers: {
            'Content-Type': file.type,
            'X-File-Name': file.name,
            'X-Folder': folder,
        },
        // Send the raw File, not JSON
        transformRequest: [(d) => d],
    });
    return data.fileUrl;
};

/**
 * Manages a list of selected photos that are uploaded immediately.
 *
 * Photo shape: { id, file, preview, fileUrl, uploading, error }
 */
const useImageUploads = ({ folder = 'uploads', max = 5, maxSizeMB = 10 } = {}) => {
    const axiosPublic = useAxiosPublic();
    const [photos, setPhotos] = useState([]);

    // Revoke any remaining preview URLs on unmount
    const photosRef = useRef(photos);
    photosRef.current = photos;
    useEffect(() => () => photosRef.current.forEach(p => URL.revokeObjectURL(p.preview)), []);

    const updatePhoto = (id, patch) =>
        setPhotos(prev => prev.map(p => (p.id === id ? { ...p, ...patch } : p)));

    const addFiles = useCallback((fileList) => {
        const files = Array.from(fileList || []);
        if (!files.length) return;

        const valid = files.filter(f => {
            if (!ACCEPTED_IMAGE_TYPES.includes(f.type)) {
                toast.error(`${f.name}: only JPEG, PNG, WebP or GIF images are allowed.`);
                return false;
            }
            if (f.size > maxSizeMB * 1024 * 1024) {
                toast.error(`${f.name} is larger than ${maxSizeMB} MB.`);
                return false;
            }
            return true;
        });

        const remaining = max - photosRef.current.length;
        if (valid.length > remaining) {
            toast.error(`Only ${Math.max(remaining, 0)} slot(s) remaining (max ${max} photos).`);
        }
        const toAdd = valid.slice(0, Math.max(remaining, 0)).map(file => ({
            id: ++nextId,
            file,
            preview: URL.createObjectURL(file),
            fileUrl: null,
            uploading: true,
            error: false,
        }));
        if (!toAdd.length) return;

        setPhotos(prev => [...prev, ...toAdd]);

        toAdd.forEach(async (photo) => {
            try {
                const fileUrl = await uploadImageViaServer(axiosPublic, photo.file, folder);
                updatePhoto(photo.id, { fileUrl, uploading: false });
            } catch (err) {
                const msg = err?.response?.data?.message || 'Upload failed.';
                console.error('Upload error:', msg);
                updatePhoto(photo.id, { uploading: false, error: true });
                toast.error(`${photo.file.name}: ${msg}`);
            }
        });
    }, [axiosPublic, folder, max, maxSizeMB]);

    const removePhoto = useCallback((id) => {
        setPhotos(prev => {
            const target = prev.find(p => p.id === id);
            if (target) URL.revokeObjectURL(target.preview);
            return prev.filter(p => p.id !== id);
        });
    }, []);

    const reset = useCallback(() => {
        setPhotos(prev => {
            prev.forEach(p => URL.revokeObjectURL(p.preview));
            return [];
        });
    }, []);

    return {
        photos,
        addFiles,
        removePhoto,
        reset,
        max,
        uploadedUrls: photos.filter(p => p.fileUrl).map(p => p.fileUrl),
        anyUploading: photos.some(p => p.uploading),
        anyFailed: photos.some(p => p.error),
    };
};

export default useImageUploads;
