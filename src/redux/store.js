import { configureStore } from '@reduxjs/toolkit'
import signupReducer from '../redux/signupSlice';
import userSignupReducer from '../redux/userSignUpSlice'
// import agencyReducer from '../redux/agencyDataSlice'
import driverSignupReducer from '../redux/driverSignupSlice';
import agencySignupReducer from '../redux/agencySignupSlice';

const store = configureStore({
    reducer: {
          signup: signupReducer,
          user: userSignupReducer,
          driver: driverSignupReducer,
          agency: agencySignupReducer,
          // agency: agencyReducer
    }
})

export default store;