// Shared options for damage reports. Severity values must match the
// `damage_severity` enum in the database: Low, Medium, High.

export const DAMAGE_TYPES = [
    'Scratch', 'Dent', 'Mechanical', 'Electrical',
    'Interior', 'Tyre', 'Glass', 'Other',
];

export const SEVERITIES = [
    { value: 'Low',    label: 'Low — Minor scratches, small dents' },
    { value: 'Medium', label: 'Medium — Large dents, paint damage' },
    { value: 'High',   label: 'High — Structural or mechanical damage' },
];

export const MAX_DAMAGE_PHOTOS = 5;
