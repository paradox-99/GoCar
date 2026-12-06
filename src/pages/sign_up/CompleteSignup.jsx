import { Navigate, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import useAuth from "../../hooks/useAuth";
import { useRoleQuery } from "../../hooks/useRole";
import { setUserData } from "../../redux/userSignUpSlice";
import * as userSignup from "../../redux/signupSlice";
import * as driverSignup from "../../redux/driverSignupSlice";

// Where each account type's sign-up continues after the email/password step
const accountTypes = [
    {
        id: 'user',
        title: 'Customer',
        description: 'Rent cars and bikes, book drivers, and manage your trips.',
        slice: userSignup,
        next: '/sign-up/user-info',
    },
    {
        id: 'driver',
        title: 'Driver',
        description: 'Offer your driving services and take trips with GoCar.',
        slice: driverSignup,
        next: '/sign-up/driver/personal-info',
    },
    {
        id: 'agency',
        title: 'Agency',
        description: 'List your fleet and manage bookings for your agency.',
        slice: driverSignup,
        next: '/sign-up/agency/personal-info',
    },
];

/**
 * For a signed-in account that has no GoCar profile yet, because sign-up was
 * left before the last step. Lets the person pick their account type and
 * continue that sign-up flow.
 */
const CompleteSignup = () => {
    const { user } = useAuth();
    const { data: role, isSuccess } = useRoleQuery();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    if (!isSuccess) {
        return <div className="flex items-center justify-center w-full h-[600px]"><span className="loading loading-ring w-[100px]"></span></div>;
    }

    // Already has a profile: nothing to finish
    if (role) {
        return <Navigate to="/dashboard" replace />;
    }

    const continueAs = (type) => {
        dispatch(setUserData(user));
        dispatch(type.slice.setEmail(user.email));
        dispatch(type.slice.nextStep());
        navigate(type.next);
    };

    return (
        <div className="pt-28 pb-16 px-4 min-h-[70vh] flex flex-col items-center">
            <h1 className="text-2xl lg:text-3xl font-bold text-center">Finish setting up your account</h1>
            <p className="mt-3 text-gray-600 text-center max-w-xl">
                You&apos;re signed in as <span className="font-semibold">{user?.email}</span>, but your GoCar profile
                isn&apos;t complete yet. Choose your account type to continue where you left off.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-3 w-full max-w-4xl">
                {accountTypes.map((type) => (
                    <button
                        key={type.id}
                        onClick={() => continueAs(type)}
                        className="text-left border border-gray-200 rounded-xl p-6 hover:border-[#f58000] hover:shadow-lg transition-all"
                    >
                        <h2 className="text-lg font-semibold">{type.title}</h2>
                        <p className="mt-2 text-sm text-gray-600">{type.description}</p>
                        <span className="mt-4 inline-block text-sm font-semibold text-[#f58000]">Continue →</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default CompleteSignup;
