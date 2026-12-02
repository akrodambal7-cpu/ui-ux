/**
 * AuthContext.jsx
 * @author seddik (SCRUM-48 — Inscription, Connexion, Déconnexion)
 * Manages Firebase Authentication state and syncs the user's Firestore profile.
 */
import { createContext, useContext, useEffect, useState, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext(null);

const formatAuthError = (err) => {
  switch (err?.code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cette adresse e-mail.';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez réessayer dans quelques instants.';
    default:
      return err?.message || 'Une erreur est survenue.';
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const registeringRef = useRef(false);

  const ensureUserDoc = async (fbUser, fallbackName) => {
    const ref = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      if (fallbackName && data.displayName !== fallbackName) {
        const updated = { ...data, displayName: fallbackName };
        await updateDoc(ref, { displayName: fallbackName });
        setProfile(updated);
        return updated;
      }
      setProfile(data);
      return data;
    }
    const initialProfile = {
      uid: fbUser.uid,
      displayName:
        fallbackName ||
        fbUser.displayName ||
        fbUser.email?.split('@')[0] ||
        'Utilisateur',
      email: fbUser.email || '',
      role: 'Admin',
      status: 'Actif',
      diet: 'Équilibré',
      householdSize: 4,
      favoriteCuisine: 'Cuisine algérienne',
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, initialProfile);
    setProfile(initialProfile);
    return initialProfile;
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser && !registeringRef.current) {
        try {
          await ensureUserDoc(fbUser);
        } catch (err) {
          console.error('Firestore profile sync error:', err);
          setProfile({
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Utilisateur',
            email: fbUser.email || '',
            role: 'Admin',
            status: 'Actif',
            diet: 'Équilibré',
            householdSize: 4,
            favoriteCuisine: 'Cuisine algérienne',
          });
        }
      } else if (!fbUser) {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserDoc(cred.user);
      return cred.user;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const register = async ({ displayName, email, password }) => {
    registeringRef.current = true;
    try {
      const cleanName = displayName?.trim() || email.trim().split('@')[0];
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: cleanName });
      await ensureUserDoc(cred.user, cleanName);
      return cred.user;
    } catch (err) {
      throw new Error(formatAuthError(err));
    } finally {
      registeringRef.current = false;
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const updateUserProfile = async (updates) => {
    if (!user) return;
    if (updates.displayName && updates.displayName !== user.displayName) {
      await updateProfile(user, { displayName: updates.displayName });
    }
    const ref = doc(db, 'users', user.uid);
    await updateDoc(ref, updates);
    setProfile((prev) => ({ ...(prev || {}), ...updates }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        resetPassword,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
