import { createBrowserRouter } from "react-router-dom";
import Root from "../Root";
import HomePage from "../pages/home/HomePage";
import Signin from "../pages/sign_in/Signin";
import SearchPage from "../pages/search/SearchPage";
import Signup from "../pages/sign_up/user_Sign_up/Signup";
import Signup_part2 from "../pages/sign_up/user_Sign_up/Signup_part2";
import AllBrands from "../pages/all_brands/AllBrands";
import BrandPage from "../components/BrandPage";
import { DashboardRoutes } from "./DashboardRoutes";
import Agencies from "../pages/agency/Agencies";
import CarTypePage from "../components/CarTypePage";
import DriverSignUp from "../pages/sign_up/driver_signup/DriverSignUp";
import AgencySignUp from "../pages/sign_up/agency_sign_up/AgencySignUp";
import AgencyBusinessInfo from "../pages/sign_up/agency_sign_up/AgencyBusinessInfo";
import AgencyInfoReview from "../pages/sign_up/agency_sign_up/AgencyInfoReview";
import ViewAgencyDetails from "../pages/agency/ViewAgencyDetails";
import BrowseCars from "../pages/search/BrowseCars";
import HowItWorksPage from "../pages/how-it-works/HowItWorksPage";
import About from "../pages/about/About";
import Contact from "../pages/contact/Contact";
import ViewDetails from "../components/ViewDetails";
import Booking from "../pages/booking/Booking";
import BookingSuccess from "../pages/booking/BookingSuccess";
import PaymentSuccess from "../components/payment/PaymentSuccess";
import PaymentFail from "../components/payment/PaymentFail";
import ErrorPage from "../ErrorPage";
import EmailVerificationPage from "../pages/sign_up/user_Sign_up/EmailVerificationPage";
import PrivateRoute from "../private/PrivateRoute";
import PersonalInfo from "../pages/sign_up/user_Sign_up/PersonalInfo";
import PhotoUpload from "../pages/sign_up/user_Sign_up/PhotoUpload";
import ReviewInfo from "../pages/sign_up/user_Sign_up/ReviewInfo";
import DriverEmailVerificationPage from "../pages/sign_up/driver_signup/DriverEmailVerificationPage";
import DriverPersonalInfo from "../pages/sign_up/driver_signup/DriverPersonalInfo";
import DriverPhotoUpload from "../pages/sign_up/driver_signup/DriverPhotoUpload";
import DrivingInfo from "../pages/sign_up/driver_signup/DrivingInfo";
import DriverInfoReview from "../pages/sign_up/driver_signup/DriverInfoReview";
import MapSelectPage from "../pages/search/MapSelectPage";

const router = createBrowserRouter([
    {
        path: "/",
        element: <Root></Root>,
        errorElement: <ErrorPage/>,
        children: [
            {
                path: "/",
                element: <HomePage />
            },
            {
                path: "/agencies",
                element: <Agencies />
            },
            {
                path: "/sign-in",
                element: <Signin />
            },

            // user sign-up routes
            {
                path: "/sign-up",
                element: <Signup />
            },
            {
                path: "/sign-up/email-verification",
                element: <PrivateRoute><EmailVerificationPage /></PrivateRoute>
            },
            {
                path: "/sign-up/user-info",
                element: <PrivateRoute><Signup_part2 /></PrivateRoute>
            },
            {
                path: "/sign-up/user-contact-info",
                element: <PrivateRoute><PersonalInfo /></PrivateRoute>
            },
            {
                path: "/sign-up/user-photo-upload",
                element: <PhotoUpload />
            },
            {
                path: "/sign-up/user-info-review",
                element: <ReviewInfo />
            },

            // agency sign-up routes
            {
                path: "/sign-up/agency",
                element: <AgencySignUp />
            },
            {
                path: "/sign-up/agency/email-verification",
                element: <DriverEmailVerificationPage nextPath="/sign-up/agency/personal-info" />
            },
            {
                // Owner details (same form as drivers)
                path: "/sign-up/agency/personal-info",
                element: <DriverPersonalInfo nextPath="/sign-up/agency/business-info" />
            },
            {
                path: "/sign-up/agency/business-info",
                element: <AgencyBusinessInfo />
            },
            {
                path: "/sign-up/agency/photo-upload",
                element: <DriverPhotoUpload nextPath="/sign-up/agency/information-review" />
            },
            {
                path: "/sign-up/agency/information-review",
                element: <AgencyInfoReview />
            },

            // driver sign-up routes
            {
                path: "/sign-up/driver",
                element: <DriverSignUp />
            },
            {
                path: "/sign-up/driver/email-verification",
                element: <DriverEmailVerificationPage />
            },
            {
                path: "/sign-up/driver/personal-info",
                element: <DriverPersonalInfo />
            },
            {
                path: "/sign-up/driver/driving-info",
                element: <DrivingInfo />
            },
            {
                path: "/sign-up/driver/photo-upload",
                element: <DriverPhotoUpload />
            },
            {
                path: "/sign-up/driver/information-review",
                element: <DriverInfoReview />
            },

            {
                path: '/view-all-brands',
                element: <AllBrands></AllBrands>
            },
            {
                path: '/brand/:brandName',
                element: <BrandPage />
            },
            {
                path: '/carType/:type',
                element: <CarTypePage/>
            },
            {
                path: '/agency/:id',
                element: <ViewAgencyDetails/>
            },
            {
                path: '/search/queries',
                element:<SearchPage/>
            },
            {
                path: '/search/map-select',
                element: <MapSelectPage/>
            },
            {
                path: '/search',
                element: <BrowseCars />
            },
            {
                path: '/how-it-works',
                element: <HowItWorksPage />
            },
            {
                path: '/about',
                element: <About />
            },
            {
                path: '/contact',
                element: <Contact />
            },
            {
                path: '/details/:name',
                element: <ViewDetails/>
            },
            {
                path: '/booking-info',
                element: <Booking/>
            },
            {
                path: '/booking-success',
                element: <BookingSuccess/>
            },
            {
                path: "/payment/successful/:tran_id",
                element: <PaymentSuccess />,
            },
            {
                path: "/payment/failed",
                element: <PaymentFail />
            },
        ]
    },
    ...DashboardRoutes
])

export default router;