import { useState, useEffect } from 'react';
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../utils/firebase';

/**
 * useAuth — manages Firebase authentication state.
 * Returns { user, login, logout, authLoading, authError }
 * user === undefined while session resolves
 * user === null if not logged in
 * user === object if logged in
 */
export function useAuth() {
    const [user, setUser] = useState(undefined); // undefined = loading
    const [authError, setAuthError] = useState('');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser ?? null);
        });
        return unsubscribe;
    }, []);

    const login = async (email, password) => {
        setAuthError('');
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            const messages = {
                'auth/user-not-found': 'No account found with this email.',
                'auth/wrong-password': 'Incorrect password.',
                'auth/invalid-email': 'Invalid email address.',
                'auth/too-many-requests': 'Too many attempts. Try again later.',
                'auth/invalid-credential': 'Invalid email or password.',
            };
            setAuthError(messages[err.code] || 'Login failed. Please try again.');
            throw err;
        }
    };

    const logout = () => signOut(auth);

    return { user, login, logout, authError, setAuthError };
}
