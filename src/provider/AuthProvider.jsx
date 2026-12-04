import { createContext, useEffect, useState } from "react";
import { createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, updateEmail, updatePassword, updateProfile } from "firebase/auth"
import auth from "../firebase/firebase.config";
import PropTypes from 'prop-types';
import useAxiosPublic from "../hooks/useAxiosPublic";

export const AuthContext = createContext(null);

const AuthProvider = ({children}) => {

    const [user, setUser] = useState();
    const [status, setStatus] = useState(true);
    const googleProvider = new GoogleAuthProvider();
    const axiosPublic = useAxiosPublic();

    const handleCreateUser = (email, password) => {
        setStatus(true);
        return createUserWithEmailAndPassword(auth, email, password);
    };
 
    const handleEmailLogin = (email, password) => {
        setStatus(true);
        return signInWithEmailAndPassword(auth, email, password);
    }

    const handleGoogleLogin = () => {
        setStatus(true);
        return signInWithPopup(auth, googleProvider);
    }

    const updateUser = (userName, email, password, url) => {
        return updateEmail(auth.currentUser, email)
            .then(
                updateProfile(auth.currentUser, {
                    displayName: userName,
                    photoURL: url
                })
                    .then(
                        updatePassword(user, password))
            )
    }

    /**
     * Exchange the Firebase ID token for the server's session cookie.
     * The server verifies the token, so it only trusts real sign-ins.
     */
    const createServerSession = async (firebaseUser = auth.currentUser) => {
        if (!firebaseUser) return null;
        // The server requires a verified email. Right after verifying (and
        // user.reload()), the cached ID token can still say "unverified", so
        // force a fresh token in that case.
        const { claims } = await firebaseUser.getIdTokenResult();
        const forceRefresh = firebaseUser.emailVerified && claims.email_verified !== true;
        const idToken = await firebaseUser.getIdToken(forceRefresh);
        return axiosPublic.post('authorization/jwt', { idToken }, { withCredentials: true });
    };

    const logOut = () => {
        setStatus(true);
        return signOut(auth);
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setStatus(false);
            
            if(!user){
                axiosPublic.post('authorization/logout', {}, { withCredentials: true });
            } else {
                // Keep the server session in step with the Firebase account
                // (e.g. after the cookie expires or right after sign-up)
                createServerSession(user).catch(() => {});
            }
        });

        return (() => {
            unsubscribe();
        })
    }, []);

    const authInfo = { user, status, setUser, handleCreateUser, handleEmailLogin, logOut, handleGoogleLogin, updateUser, createServerSession };

    return (
        <AuthContext.Provider value={authInfo}>
            {children}
        </AuthContext.Provider>
    );
};

AuthProvider.propTypes = {
    children: PropTypes.node.isRequired,
}

export default AuthProvider;