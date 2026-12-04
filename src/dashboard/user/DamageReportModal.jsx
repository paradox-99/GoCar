import { useState } from 'react';
import PropTypes from 'prop-types';
import {
    Dialog, DialogContent, DialogActions,
    Button, TextField, MenuItem, CircularProgress,
} from '@mui/material';
import { AlertTriangle, X } from 'lucide-react';
import useAxiosPublic from '../../hooks/useAxiosPublic';
import useRole from '../../hooks/useRole';
import useImageUploads from '../../hooks/useImageUploads';
import DamagePhotoPicker from '../shared/DamagePhotoPicker';
import { DAMAGE_TYPES, SEVERITIES, MAX_DAMAGE_PHOTOS } from '../shared/damageOptions';
import toast from 'react-hot-toast';

const SEVERITY_STYLE = {
    Low:    'text-green-600 bg-green-50 border-green-200',
    Medium: 'text-amber-600 bg-amber-50 border-amber-200',
    High:   'text-red-600   bg-red-50   border-red-200',
};

const DamageReportModal = ({ open, onClose, booking, onSubmitted }) => {
    const axiosPublic = useAxiosPublic();
    const role = useRole();

    const [form, setForm] = useState({ damage_type: 'Scratch', severity: 'Low', description: '' });
    const [submitting, setSubmitting] = useState(false);

    // Photos are uploaded to ImgBB through the backend as soon as they are picked
    const {
        photos, addFiles, removePhoto, reset: resetPhotos,
        uploadedUrls, anyUploading, anyFailed,
    } = useImageUploads({ folder: `damage-reports/${booking?.booking_id}`, max: MAX_DAMAGE_PHOTOS });

    const handleChange = (e) =>
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleClose = () => {
        if (submitting) return;
        resetPhotos();
        setForm({ damage_type: 'Scratch', severity: 'Low', description: '' });
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.description.trim()) {
            toast.error('Please describe the damage.');
            return;
        }
        if (anyUploading) {
            toast.error('Please wait — photos are still uploading.');
            return;
        }
        if (anyFailed) {
            toast.error('Remove failed photos before submitting.');
            return;
        }

        setSubmitting(true);
        try {
            await axiosPublic.post('returnDamageRoutes/user-damage', {
                booking_id: booking.booking_id,
                user_id: role?.user_id,
                damage_type: form.damage_type,
                severity: form.severity,
                description: form.description.trim(),
                ...(uploadedUrls.length > 0 && { photos: uploadedUrls }),
            });

            toast.success('Damage report submitted successfully.');
            resetPhotos();
            setForm({ damage_type: 'Scratch', severity: 'Low', description: '' });
            onSubmitted?.();
            onClose();
        } catch (err) {
            const msg = err?.response?.data?.message || 'Failed to submit report. Please try again.';
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{ sx: { borderRadius: 3 } }}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-50 rounded-xl">
                        <AlertTriangle size={20} className="text-red-500" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-gray-800">Report Damage</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {booking?.brand} {booking?.model} · {booking?.booking_id}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleClose}
                    disabled={submitting}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <X size={16} />
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ px: 3, py: 3 }}>
                    <div className="space-y-4">

                        {/* Info banner */}
                        <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 text-sm text-orange-700">
                            Report any damage to the vehicle as soon as you notice it during your trip.
                        </div>

                        {/* Damage Type + Severity */}
                        <div className="grid grid-cols-2 gap-3">
                            <TextField
                                select fullWidth label="Damage Type"
                                name="damage_type" value={form.damage_type}
                                onChange={handleChange} size="small" required
                            >
                                {DAMAGE_TYPES.map(t => (
                                    <MenuItem key={t} value={t}>{t}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                select fullWidth label="Severity"
                                name="severity" value={form.severity}
                                onChange={handleChange} size="small" required
                            >
                                {SEVERITIES.map(s => (
                                    <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                                ))}
                            </TextField>
                        </div>

                        {/* Severity badge */}
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${SEVERITY_STYLE[form.severity]}`}>
                            <span className="w-2 h-2 rounded-full bg-current opacity-60" />
                            {form.severity} severity
                        </div>

                        {/* Description */}
                        <TextField
                            fullWidth multiline rows={3}
                            label="Description" name="description"
                            value={form.description} onChange={handleChange}
                            placeholder="Describe what happened and where the damage is located..."
                            size="small" required
                            inputProps={{ maxLength: 500 }}
                            helperText={`${form.description.length}/500`}
                        />

                        {/* Photo upload */}
                        <DamagePhotoPicker
                            photos={photos}
                            onAdd={addFiles}
                            onRemove={removePhoto}
                            max={MAX_DAMAGE_PHOTOS}
                            anyUploading={anyUploading}
                        />

                    </div>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 3, pt: 0, gap: 1 }}>
                    <Button
                        onClick={handleClose}
                        disabled={submitting}
                        variant="outlined"
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={submitting || anyUploading}
                        variant="contained"
                        startIcon={
                            submitting
                                ? <CircularProgress size={16} color="inherit" />
                                : <AlertTriangle size={16} />
                        }
                        sx={{
                            background: '#ef4444',
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 700,
                            px: 3,
                            '&:hover': { background: '#dc2626' },
                            '&:disabled': { background: '#fca5a5' },
                        }}
                    >
                        {submitting ? 'Submitting…' : 'Submit Report'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

DamageReportModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    booking: PropTypes.shape({
        booking_id: PropTypes.string,
        brand: PropTypes.string,
        model: PropTypes.string,
    }).isRequired,
    onSubmitted: PropTypes.func,
};

export default DamageReportModal;
