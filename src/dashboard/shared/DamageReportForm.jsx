import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import useAxiosPublic from '../../hooks/useAxiosPublic';
import useRole from '../../hooks/useRole';
import useImageUploads from '../../hooks/useImageUploads';
import DamagePhotoPicker from './DamagePhotoPicker';
import { DAMAGE_TYPES, SEVERITIES, MAX_DAMAGE_PHOTOS } from './damageOptions';
import toast from 'react-hot-toast';
import { TextField, Button, Typography, Paper, Grid, MenuItem, InputAdornment, Box } from '@mui/material';

/**
 * Damage report form for drivers and agencies.
 * Opened from a trip/booking detail page with `state={{ booking }}`.
 */
const DamageReportForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const axiosPublic = useAxiosPublic();
    const role = useRole();
    const bookingData = location.state?.booking;

    const [loading, setLoading] = useState(false);
    const [damageType, setDamageType] = useState('Scratch');
    const [severity, setSeverity] = useState('Low');
    const [description, setDescription] = useState('');
    const [estimatedCost, setEstimatedCost] = useState('0');

    const {
        photos, addFiles, removePhoto,
        uploadedUrls, anyUploading, anyFailed,
    } = useImageUploads({
        folder: `damage-reports/${bookingData?.booking_id || 'unknown'}`,
        max: MAX_DAMAGE_PHOTOS,
    });

    if (!bookingData) {
        return (
            <div className="p-6">
                No booking selected. Open this page from a trip or booking detail page.{' '}
                <Link to="/dashboard" className="underline">Go back</Link>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!role?.user_id) {
            toast.error('Your account is still loading. Please try again.');
            return;
        }
        if (!description.trim()) {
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

        setLoading(true);
        try {
            const response = await axiosPublic.post('returnDamageRoutes/damage', {
                booking_id: bookingData.booking_id,
                damage_type: damageType,
                severity,
                description: description.trim(),
                photos: uploadedUrls,
                estimated_cost: Math.max(0, parseInt(estimatedCost, 10) || 0),
            });
            if (response.status === 201) {
                toast.success('Damage report submitted successfully.');
                navigate(-1);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to submit report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <Box className="mb-6">
                    <Typography variant="h4" fontWeight="bold" gutterBottom>Report Vehicle Damage</Typography>
                    <Typography variant="body1" color="textSecondary">
                        Provide accurate details about the damage for Booking #{bookingData.booking_id}.
                    </Typography>
                </Box>

                <Paper className="p-8 rounded-xl shadow-sm border border-gray-100">
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={4}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Damage Type"
                                    value={damageType}
                                    onChange={(e) => setDamageType(e.target.value)}
                                    required
                                >
                                    {DAMAGE_TYPES.map((option) => (
                                        <MenuItem key={option} value={option}>{option}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Severity"
                                    value={severity}
                                    onChange={(e) => setSeverity(e.target.value)}
                                    required
                                >
                                    {SEVERITIES.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={4}
                                    label="Damage Description"
                                    placeholder="Describe exactly what happened and where the damage is..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    inputProps={{ maxLength: 500 }}
                                    helperText={`${description.length}/500`}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Estimated Repair Cost"
                                    type="number"
                                    value={estimatedCost}
                                    onChange={(e) => setEstimatedCost(e.target.value)}
                                    inputProps={{ min: 0 }}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">৳</InputAdornment>,
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <DamagePhotoPicker
                                    photos={photos}
                                    onAdd={addFiles}
                                    onRemove={removePhoto}
                                    max={MAX_DAMAGE_PHOTOS}
                                    anyUploading={anyUploading}
                                />
                            </Grid>

                            <Grid item xs={12} className="flex gap-4 mt-4">
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={loading || anyUploading}
                                    sx={{
                                        background: '#ef4444',
                                        '&:hover': { background: '#dc2626' },
                                        fontWeight: 'bold',
                                        px: 6
                                    }}
                                >
                                    {loading ? 'Submitting...' : 'Submit Report'}
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    onClick={() => navigate(-1)}
                                    disabled={loading}
                                >
                                    Cancel
                                </Button>
                            </Grid>
                        </Grid>
                    </form>
                </Paper>
            </div>
        </div>
    );
};

export default DamageReportForm;
