import { createSlice } from '@reduxjs/toolkit';

// Agency business details collected during agency sign-up.
// The owner's personal details reuse the driver sign-up state (`state.driver`),
// because the agency flow reuses the driver's personal-info and photo pages.
const initialState = {
     agencyName: '',
     agencyPhone: '',
     agencyEmail: '',
     tradeLicense: '',
     tradeLicenseExpiry: '',
     tin: '',
     insuranceNumber: '',
     agencyAddress: null,
     agencyArea: '',
};

const agencySignupSlice = createSlice({
     // Must be unique: slices sharing a name also share action types
     name: 'agencySignup',
     initialState,
     reducers: {
          setBusinessInfo: (state, action) => ({ ...state, ...action.payload }),
          resetAgencySignup: () => initialState,
     },
});

export const { setBusinessInfo, resetAgencySignup } = agencySignupSlice.actions;

export default agencySignupSlice.reducer;
