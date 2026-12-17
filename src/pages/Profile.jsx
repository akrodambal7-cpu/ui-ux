import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../styles/Profile.css';

const Profile = () => {
  const { user, profile, logout, updateUserProfile } = useAuth();
  const [form, setForm] = useState({
    displayName: profile?.displayName || '',
    diet: profile?.diet || '',
    householdSize: profile?.householdSize || 1,
    favoriteCuisine: profile?.favoriteCuisine || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setForm({
      displayName: profile?.displayName || '',
      diet: profile?.diet || '',
      householdSize: profile?.householdSize || 1,
      favoriteCuisine: profile?.favoriteCuisine || '',
    });
  }, [profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
    setNotice('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const displayName = form.displayName.trim();
    const householdSize = Number(form.householdSize);

    if (!displayName) {
      setError('Le nom complet est requis.');
      return;
    }
    if (!Number.isInteger(householdSize) || householdSize < 1) {
      setError('Le nombre de personnes doit être au moins égal à 1.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');
    try {
      await updateUserProfile({
        displayName,
        diet: form.diet.trim(),
        householdSize,
        favoriteCuisine: form.favoriteCuisine.trim(),
      });
      setNotice('Votre profil a été mis à jour.');
    } catch (saveError) {
      setError(saveError.message || 'Impossible de mettre à jour le profil.');
    } finally {
      setSaving(false);
    }
  };

  const username = profile?.displayName || 'Utilisateur';

  return (
    <div className="profile-page">
      <Navbar username={username} onLogout={logout} />

      <main className="profile-main">
        <header className="profile-header">
          <div>
            <h1 className="profile-title">
              Mon <span>profil</span>
            </h1>
            <p className="profile-subtitle">
              Gérez vos informations et vos préférences de repas.
            </p>
          </div>
          <div className="profile-avatar" aria-hidden="true">
            {username.trim().charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="profile-card" aria-label="Informations du profil">
          <div className="profile-card-heading">
            <h2>Informations personnelles</h2>
            <span className="profile-role">{profile?.role || 'Membre'}</span>
          </div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <label className="profile-field">
              <span>Nom complet</span>
              <input
                type="text"
                name="displayName"
                value={form.displayName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </label>

            <label className="profile-field">
              <span>Adresse e-mail</span>
              <input
                type="email"
                value={profile?.email || user?.email || ''}
                readOnly
                aria-describedby="profile-email-help"
              />
              <small id="profile-email-help">L&apos;adresse e-mail ne peut pas être modifiée ici.</small>
            </label>

            <label className="profile-field">
              <span>Préférence alimentaire</span>
              <input
                type="text"
                name="diet"
                value={form.diet}
                onChange={handleChange}
                placeholder="Ex. : Équilibré"
              />
            </label>

            <label className="profile-field">
              <span>Nombre de personnes au foyer</span>
              <input
                type="number"
                name="householdSize"
                min="1"
                step="1"
                value={form.householdSize}
                onChange={handleChange}
                required
              />
            </label>

            <label className="profile-field profile-field-wide">
              <span>Cuisine préférée</span>
              <input
                type="text"
                name="favoriteCuisine"
                value={form.favoriteCuisine}
                onChange={handleChange}
                placeholder="Ex. : Cuisine algérienne"
              />
            </label>

            {error && <p className="profile-message error" role="alert">{error}</p>}
            {notice && <p className="profile-message success" role="status">{notice}</p>}

            <div className="profile-form-actions">
              <button type="submit" className="profile-save-button" disabled={saving}>
                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default Profile;
