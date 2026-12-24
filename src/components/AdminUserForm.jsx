/**
 * AdminUserForm.jsx
 * Create or edit a user from the admin panel.
 */
import { useState } from 'react';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { app, db } from '../firebase/config';

/* A temporary secondary app keeps the admin's own session signed in. */
const createAccount = async ({ displayName, email, password, role }) => {
  const tempApp = initializeApp(app.options, `admin-create-${Date.now()}`);
  try {
    const { user } = await createUserWithEmailAndPassword(getAuth(tempApp), email, password);
    await updateProfile(user, { displayName });
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      displayName,
      email,
      role,
      status: 'Actif',
      diet: 'Équilibré',
      householdSize: 4,
      favoriteCuisine: 'Cuisine algérienne',
      createdAt: new Date().toISOString(),
    });
  } finally {
    await deleteApp(tempApp);
  }
};

/* user = null → creation */
const AdminUserForm = ({ user, onDone, onNotice }) => {
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(user?.role || 'Membre');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = displayName.trim();
    if (!name) return;
    setBusy(true);
    try {
      if (user) {
        await updateDoc(doc(db, 'users', user.id), { displayName: name, role });
        onNotice(`Utilisateur ${name} modifié.`);
      } else {
        await createAccount({ displayName: name, email: email.trim(), password, role });
        onNotice(`Utilisateur ${name} créé.`);
      }
      onDone();
    } catch (err) {
      console.error('Admin user save error:', err);
      onNotice(`Erreur : ${err.message}`);
      setBusy(false);
    }
  };

  return (
    <form className="admin-inline-form admin-user-form" onSubmit={handleSubmit}>
      <input
        className="admin-input"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Nom"
        aria-label="Nom"
        required
        autoFocus
      />
      {!user && (
        <>
          <input
            className="admin-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail"
            aria-label="E-mail"
            autoComplete="off"
            required
          />
          <input
            className="admin-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mot de passe (6 caractères min.)"
            aria-label="Mot de passe"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </>
      )}
      <select
        className="admin-input"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        aria-label="Rôle"
      >
        <option value="Membre">Membre</option>
        <option value="Admin">Admin</option>
      </select>
      <button type="submit" className="admin-btn-primary" disabled={busy}>
        {user ? 'Enregistrer' : 'Créer'}
      </button>
      <button type="button" className="admin-btn-secondary" onClick={onDone}>
        Annuler
      </button>
    </form>
  );
};

export default AdminUserForm;
