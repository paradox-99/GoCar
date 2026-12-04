import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Button, Divider, FormControl, IconButton, InputAdornment, InputLabel, OutlinedInput, TextField } from "@mui/material";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import google from "../../assets/search.png"
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { PropagateLoader } from "react-spinners";
import { sendEmailVerification } from "firebase/auth";
import { useDispatch } from "react-redux";
import { setUserData } from "../../redux/userSignUpSlice";
import { nextStep, setEmail } from "../../redux/signupSlice";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
    email: z.string()
        .min(1, 'Email is required.')
        .email('Please enter a valid email address.')
        .transform(email => email.toLowerCase().trim()),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .transform(password => password.trim())
});

const Signin = () => {

    const { handleEmailLogin, handleGoogleLogin, setUser, createServerSession, logOut } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const redirectPath = location.state?.from || location.state || '/';

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(schema)
    })

    const isEmailNotVerified = (error) => error?.response?.data?.code === 'EMAIL_NOT_VERIFIED';

    // The server refuses sessions for unverified emails: resend the link and sign out
    const handleUnverifiedEmail = async (firebaseUser) => {
        let resent = false;
        try {
            await sendEmailVerification(firebaseUser);
            resent = true;
        } catch {
            // e.g. auth/too-many-requests: a link was sent recently
        }
        await logOut().catch(() => {});
        toast.error(
            resent
                ? 'Please verify your email before signing in. We sent a new verification link to your inbox.'
                : 'Please verify your email before signing in. Check your inbox (and spam folder) for the verification link.',
            { duration: 6000 }
        );
    };

    const handleLogin = async (data) => {
        await new Promise(resolve => setTimeout(() => resolve(), 1000));
        setLoading(true);

        const email = data.email;
        const password = data.password;
        let firebaseUser = null;

        try {
            const result = await handleEmailLogin(email, password);
            firebaseUser = result.user;

            if (result.user.email) {
                await createServerSession(result.user);
            }
            setUser(result.user);
            toast.success("Log in successful.")
            navigate(redirectPath, { replace: true });
        }
        catch (error) {
            if (firebaseUser && isEmailNotVerified(error)) {
                await handleUnverifiedEmail(firebaseUser);
            } else {
                toast.error('Login failed.');
            }
            setLoading(false);
        }
    }

    const googleLogin = async () => {
        try {
            const result = await handleGoogleLogin();
            setUser(result.user);

            if (result.user.metadata.lastLoginAt - result.user.metadata.createdAt > 5000) {
                try {
                    await createServerSession(result.user);
                } catch (error) {
                    if (isEmailNotVerified(error)) {
                        await handleUnverifiedEmail(result.user);
                        return;
                    }
                    throw error;
                }
                toast.success("Log in successful.")
                navigate(redirectPath, { replace: true });
            }
            else {
                const user = result.user;
                await sendEmailVerification(user);
                dispatch(setUserData(user));
                dispatch(setEmail(user.email));
                dispatch(nextStep());
                toast.success("Account created successfully. Please verify your email.");
                navigate('/sign-up/email-verification');
            }
        }
        catch {
            toast.error('Login failed.');
        }
    }

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event) => {
        event.preventDefault();
    };

    if (loading) {
        return <div className="w-full h-screen flex justify-center items-center">
            <PropagateLoader
                color="#F58300"
                speedMultiplier={1}
            />
        </div>
    }

    return (
        <div className="pt-8 lg:pt-20 flex justify-center items-center h-screen">
            <div className="lg:border rounded-lg lg:shadow-md lg:w-1/4 h-fit px-10 py-6">
                <h1 className="text-3xl text-center mb-5 font-bold">Sign in</h1>
                <div className="space-y-4">
                    <form onSubmit={handleSubmit(handleLogin)} className="space-y-4">
                        <TextField id="email" label="Email" variant="outlined" type="email" fullWidth size="small" {...register("email")} />
                        <FormControl variant="outlined" fullWidth size="small">
                            <InputLabel htmlFor="outlined-adornment-password">Password</InputLabel>
                            <OutlinedInput
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                {...register("password")}
                                endAdornment={
                                    <InputAdornment position="end">
                                        <IconButton
                                            aria-label={
                                                showPassword ? 'hide the password' : 'display the password'
                                            }
                                            onClick={handleClickShowPassword}
                                            onMouseDown={handleMouseDownPassword}
                                            onMouseUp={handleMouseUpPassword}
                                            edge="end"
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                }
                                label="Password"
                                size="small"
                            />
                        </FormControl>
                        {errors.email && <p className="text-red-500">{errors.email.message}</p>}
                        {errors.password && <p className="text-red-500">{errors.password.message}</p>}
                        <div className="">
                            <Link className="hover:underline">Forgotten password?</Link>
                        </div>
                        <Button variant="contained" type="submit" fullWidth sx={{ backgroundColor: '#F58300', fontWeight: 700 }}>Sign in</Button>
                    </form>
                    <div>
                        <p className="text-center">Don&rsquo;t have an account? <Link to={'/sign-up'} className="text-[#F58300]">Create new</Link></p>
                    </div>
                    <Divider>OR</Divider>
                    <div className="w-full">
                        <Link onClick={googleLogin}>
                            <div className="border border-gray-400 rounded p-2 flex gap-2 text-lg font-medium justify-center items-center">
                                <img src={google} alt="" className="w-6" />
                                <p>Sign in with Google</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signin;