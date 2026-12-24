/**
 * AuthContext.jsx
 * @author seddik (SCRUM-48) + TP5 Session & Role Management
 * Manages Firebase Authentication, simulated localStorage token expiration,
 * and role-based access (Membre / Admin) with instant demo session support.
 */
import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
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

export const TOKEN_EXPIRY_KEY = 'repito_token_expires_at';
export const DEMO_USER_KEY = 'repito_demo_session';
const DEFAULT_TTL_MS = 30 * 60 * 1000; // 30 minutes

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

export const setTokenExpiration = (ttlMs = DEFAULT_TTL_MS) => {
  localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + ttlMs));
};

export const isTokenExpired = () => {
  const raw = localStorage.getItem(TOKEN_EXPIRY_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  return Number.isFinite(ts) && Date.now() > ts;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const registeringRef = useRef(false);

  const ensureUserDoc = async (fbUser, fallbackName, preferredRole) => {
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
      role: preferredRole || 'Membre',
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
    const rawDemo = localStorage.getItem(DEMO_USER_KEY);
    if (rawDemo) {
      try {
        const parsed = JSON.parse(rawDemo);
        setUser(parsed.user);
        setProfile(parsed.profile);
        if (!localStorage.getItem(TOKEN_EXPIRY_KEY)) {
          setTokenExpiration();
        }
        setLoading(false);
      } catch {
        localStorage.removeItem(DEMO_USER_KEY);
      }
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (localStorage.getItem(DEMO_USER_KEY) && !fbUser) {
        setLoading(false);
        return;
      }
      setUser(fbUser);
      if (fbUser && !registeringRef.current) {
        if (!localStorage.getItem(TOKEN_EXPIRY_KEY)) {
          setTokenExpiration();
        }
        try {
          await ensureUserDoc(fbUser);
        } catch (err) {
          console.error('Firestore profile sync error:', err);
          setProfile({
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Utilisateur',
            email: fbUser.email || '',
            role: 'Membre',
            status: 'Actif',
            diet: 'Équilibré',
            householdSize: 4,
            favoriteCuisine: 'Cuisine algérienne',
          });
        }
      } else if (!fbUser && !localStorage.getItem(DEMO_USER_KEY)) {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email, password) => {
    try {
      localStorage.removeItem(DEMO_USER_KEY);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setTokenExpiration();
      await ensureUserDoc(cred.user);
      return cred.user;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const register = async ({ displayName, email, password, role = 'Membre' }) => {
    registeringRef.current = true;
    try {
      localStorage.removeItem(DEMO_USER_KEY);
      const cleanName = displayName?.trim() || email.trim().split('@')[0];
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: cleanName });
      setTokenExpiration();
      await ensureUserDoc(cred.user, cleanName, role);
      return cred.user;
    } catch (err) {
      throw new Error(formatAuthError(err));
    } finally {
      registeringRef.current = false;
    }
  };

  const loginAsDemo = useCallback((role = 'Membre') => {
    const isAdmin = role === 'Admin';
    const demoUser = {
      uid: isAdmin ? 'demo-admin-01' : 'demo-member-01',
      displayName: isAdmin ? 'Chaimaa (Admin)' : 'Amina Benali',
      email: isAdmin ? 'admin@repito.dz' : 'amina@repito.dz',
      isDemo: true,
    };
    const demoProfile = {
      uid: demoUser.uid,
      displayName: demoUser.displayName,
      email: demoUser.email,
      role: isAdmin ? 'Admin' : 'Membre',
      status: 'Actif',
      diet: 'Équilibré',
      householdSize: 4,
      favoriteCuisine: 'Cuisine algérienne',
    };
    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify({ user: demoUser, profile: demoProfile })
    );
    setTokenExpiration();
    setUser(demoUser);
    setProfile(demoProfile);
  }, []);

  const switchRole = useCallback((nextRole) => {
    setProfile((prev) => {
      const updated = { ...(prev || {}), role: nextRole };
      const rawDemo = localStorage.getItem(DEMO_USER_KEY);
      if (rawDemo) {
        try {
          const parsed = JSON.parse(rawDemo);
          localStorage.setItem(
            DEMO_USER_KEY,
            JSON.stringify({ ...parsed, profile: updated })
          );
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
    setProfile(null);
    try {
      await signOut(auth);
    } catch {
      // ignore offline signout error
    }
  }, []);

  const expireSessionNow = useCallback(() => {
    localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() - 5000));
  }, []);

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const updateUserProfile = async (updates) => {
    if (!user) return;
    if (!user.isDemo && updates.displayName && updates.displayName !== user.displayName) {
      await updateProfile(user, { displayName: updates.displayName });
    }
    if (!user.isDemo) {
      try {
        const ref = doc(db, 'users', user.uid);
        await updateDoc(ref, updates);
      } catch (err) {
        console.error('Firestore profile update error:', err);
      }
    }
    setProfile((prev) => {
      const updated = { ...(prev || {}), ...updates };
      const rawDemo = localStorage.getItem(DEMO_USER_KEY);
      if (rawDemo) {
        try {
          const parsed = JSON.parse(rawDemo);
          localStorage.setItem(
            DEMO_USER_KEY,
            JSON.stringify({ ...parsed, profile: updated })
          );
        } catch {
          // ignore
        }
      }
      return updated;
    });
  };

  const role = profile?.role || 'Membre';
  const isAdmin = role === 'Admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isAdmin,
        loading,
        login,
        register,
        loginAsDemo,
        switchRole,
        logout,
        expireSessionNow,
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
