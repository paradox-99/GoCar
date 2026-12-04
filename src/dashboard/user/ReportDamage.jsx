import { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, TextField, Button, MenuItem, FormControl, InputLabel, Select, Divider } from '@mui/material';
import { IoDocumentTextOutline, IoAlertCircleOutline } from 'react-icons/io5';
import useAxiosPublic from '../../hooks/useAxiosPublic';
import useRole from '../../hooks/useRole';
import useImageUploads from '../../hooks/useImageUploads';
import DamagePhotoPicker from '../shared/DamagePhotoPicker';
import { DAMAGE_TYPES, SEVERITIES, MAX_DAMAGE_PHOTOS } from '../shared/damageOptions';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ReportDamage = () => {
    const role = useRole();
    const axiosPublic = useAxiosPublic();
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(true);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        booking_id: '',
        damage_type: 'Other',
        severity: 'Low',
        description: '',
    });

    const {
        photos, addFiles, removePhoto,
        uploadedUrls, anyUploading, anyFailed,
    } = useImageUploads({
        folder: `damage-reports/${formData.booking_id || 'unassigned'}`,
        max: MAX_DAMAGE_PHOTOS,
    });

    useEffect(() => {
        const userId = role?.user_id;
        if (!userId) return;

        const fetchRunningBookings = async () => {
            setBookingsLoading(true);
            try {
                const res = await axiosPublic.get(`bookingRoutes/getUserBookings/${userId}`);
                // Damage can only be reported for bookings that are currently running
                setBookings((res.data || []).filter(b => b.status === 'Running'));
            } catch (error) {
                console.error('Error fetching bookings:', error);
                toast.error('Could not load your bookings.');
            } finally {
                setBookingsLoading(false);
            }
        };
        fetchRunningBookings();
    }, [role?.user_id, axiosPublic]);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.booking_id) {
            toast.error('Please select a booking');
            return;
        }
        if (!formData.description.trim()) {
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
            await axiosPublic.post('returnDamageRoutes/user-damage', {
                booking_id: formData.booking_id,
                user_id: role?.user_id,
                damage_type: formData.damage_type,
                severity: formData.severity,
                description: formData.description.trim(),
                ...(uploadedUrls.length > 0 && { photos: uploadedUrls }),
            });
            toast.success('Damage report submitted successfully');
            navigate('/dashboard/user/damage-history');
        } catch (error) {
            console.error('Error submitting report:', error);
            toast.error(error?.response?.data?.message || 'Failed to submit report. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <IoAlertCircleOutline size={32} color="#F58300" />
                <Typography variant="h4" fontWeight="bold">Report Damage</Typography>
            </Box>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Please provide accurate details about the damage to help us process your report.
            </Typography>

            <Card elevation={3} sx={{ borderRadius: 4, overflow: 'hidden' }}>
                <Box sx={{ bgcolor: 'secondary.main', p: 1 }} />
                <CardContent sx={{ p: 4 }}>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <FormControl fullWidth required>
                                    <InputLabel>Select Booking</InputLabel>
                                    <Select
                                        name="booking_id"
                                        value={formData.booking_id}
                                        onChange={handleChange}
                                        label="Select Booking"
                                        disabled={photos.length > 0}
                                    >
                                        {bookings.map((booking) => (
                                            <MenuItem key={booking.booking_id} value={booking.booking_id}>
                                                {booking.brand} {booking.model} - {new Date(booking.start_ts).toLocaleDateString()} ({booking.booking_id})
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                {!bookingsLoading && bookings.length === 0 && (
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                        You have no running bookings. Damage can only be reported during an active trip.
                                    </Typography>
                                )}
                                {photos.length > 0 && (
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                        Remove the photos to change the booking.
                                    </Typography>
                                )}
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Damage Type</InputLabel>
                                    <Select
                                        name="damage_type"
                                        value={formData.damage_type}
                                        onChange={handleChange}
                                        label="Damage Type"
                                    >
                                        {DAMAGE_TYPES.map(t => (
                                            <MenuItem key={t} value={t}>{t}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Severity</InputLabel>
                                    <Select
                                        name="severity"
                                        value={formData.severity}
                                        onChange={handleChange}
                                        label="Severity"
                                    >
                                        {SEVERITIES.map(s => (
                                            <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={4}
                                    required
                                    label="Description of Damage"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Explain how the damage occurred and specific details..."
                                    variant="outlined"
                                    inputProps={{ maxLength: 500 }}
                                    helperText={`${formData.description.length}/500`}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                {formData.booking_id ? (
                                    <DamagePhotoPicker
                                        photos={photos}
                                        onAdd={addFiles}
                                        onRemove={removePhoto}
                                        max={MAX_DAMAGE_PHOTOS}
                                        anyUploading={anyUploading}
                                    />
                                ) : (
                                    <Typography variant="body2" color="text.secondary">
                                        Select a booking to add photos.
                                    </Typography>
                                )}
                            </Grid>

                            <Grid item xs={12}>
                                <Divider sx={{ my: 2 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                    <Button variant="outlined" onClick={() => navigate('/dashboard')}>
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        color="primary"
                                        disabled={loading || anyUploading}
                                        startIcon={<IoDocumentTextOutline />}
                                        sx={{ px: 4, py: 1.5, borderRadius: 2 }}
                                    >
                                        {loading ? 'Submitting...' : 'Submit Damage Report'}
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
};

export default ReportDamage;
