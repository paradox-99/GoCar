import { useRef } from 'react';
import PropTypes from 'prop-types';
import { CircularProgress } from '@mui/material';
import { AlertTriangle, Camera, Trash2, ImagePlus } from 'lucide-react';
import { ACCEPTED_IMAGE_TYPES } from '../../hooks/useImageUploads';

/**
 * Thumbnail grid + "add photos" button for images uploaded with useImageUploads.
 */
const DamagePhotoPicker = ({ photos, onAdd, onRemove, max, anyUploading }) => {
    const fileInputRef = useRef(null);

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                    <Camera size={15} className="text-gray-500" />
                    Photos
                    <span className="text-xs font-normal text-gray-400">(optional, up to {max})</span>
                </p>
                <span className="text-xs text-gray-400">{photos.length}/{max}</span>
            </div>

            {photos.length > 0 && (
                <div className="grid grid-cols-5 gap-2 mb-3">
                    {photos.map((p, i) => (
                        <div
                            key={p.id}
                            className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50"
                        >
                            <img src={p.preview} alt={`damage-${i + 1}`} className="w-full h-full object-cover" />

                            {p.uploading && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                    <CircularProgress size={18} sx={{ color: '#fff' }} />
                                </div>
                            )}

                            {p.error && (
                                <div className="absolute inset-0 bg-red-500/60 flex flex-col items-center justify-center gap-1">
                                    <AlertTriangle size={14} className="text-white" />
                                    <span className="text-white text-[10px] font-semibold">Failed</span>
                                </div>
                            )}

                            {!p.uploading && !p.error && p.fileUrl && (
                                <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-[10px] font-bold">✓</span>
                                </div>
                            )}

                            {!p.uploading && (
                                <button
                                    type="button"
                                    onClick={() => onRemove(p.id)}
                                    aria-label={`Remove photo ${i + 1}`}
                                    className="absolute top-1 right-1 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shadow"
                                >
                                    <Trash2 size={11} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {photos.length < max && (
                <>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES.join(',')}
                        multiple
                        className="hidden"
                        onChange={(e) => {
                            onAdd(e.target.files);
                            e.target.value = '';
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={anyUploading}
                        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-orange-400 hover:text-orange-500 hover:bg-orange-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ImagePlus size={18} />
                        {anyUploading ? 'Uploading…' : 'Click to add photos'}
                    </button>
                </>
            )}
        </div>
    );
};

DamagePhotoPicker.propTypes = {
    photos: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.number.isRequired,
        preview: PropTypes.string.isRequired,
        fileUrl: PropTypes.string,
        uploading: PropTypes.bool,
        error: PropTypes.bool,
    })).isRequired,
    onAdd: PropTypes.func.isRequired,
    onRemove: PropTypes.func.isRequired,
    max: PropTypes.number.isRequired,
    anyUploading: PropTypes.bool,
};

export default DamagePhotoPicker;
