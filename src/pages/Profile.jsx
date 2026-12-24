/**
 * Profile.jsx — SCRUM-49 ("Profil utilisateur : consulter et modifier")
 * @author Fatima (SCRUM-49 — Profil utilisateur)
 * Route: "/profile"
 */
import { useState, useEffect } from 'react';
<<<<<<< HEAD
import { useAuth } from '../context/AuthContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
=======
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
>>>>>>> 6bac3b62bf2144a353c856a6257d2245537e0046
import { CheckIcon, UserIcon, MailIcon } from '../assets/icons';
import stickerChef from '../assets/images/sticker-chef.png';
import '../styles/Profile.css';

const DIET_OPTIONS = ['Tout', 'Équilibré', 'Végétarien', 'Traditionnel'];

const Profile = () => {
  const { user, profile, updateUserProfile } = useAuth();
  const { meals, weekPlan } = useMeals();
<<<<<<< HEAD
=======
  const toast = useToast();
>>>>>>> 6bac3b62bf2144a353c856a6257d2245537e0046

  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [diet, setDiet] = useState(profile?.diet || 'Équilibré');
  const [householdSize, setHouseholdSize] = useState(profile?.householdSize || 4);
  const [favoriteCuisine, setFavoriteCuisine] = useState(
    profile?.favoriteCuisine || 'Cuisine algérienne'
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || user?.displayName || '');
      setDiet(profile.diet || 'Équilibré');
      setHouseholdSize(profile.householdSize || 4);
      setFavoriteCuisine(profile.favoriteCuisine || 'Cuisine algérienne');
    }
  }, [profile, user]);

  const plannedCount = WEEK_DAYS.reduce((acc, d) => {
    const s = weekPlan[d.id] || {};
    return acc + (s.lunch ? 1 : 0) + (s.dinner ? 1 : 0);
  }, 0);

  const initial = (displayName?.trim()?.[0] || profile?.email?.[0] || 'U').toUpperCase();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    setErrorMsg('');

    if (!displayName.trim()) {
      setErrorMsg('Le nom complet est requis.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        displayName: displayName.trim(),
        diet,
        householdSize: Number(householdSize) || 1,
        favoriteCuisine: favoriteCuisine.trim() || 'Cuisine algérienne',
      });
      setSavedMsg('Profil mis à jour et synchronisé sur Firebase ✓');
<<<<<<< HEAD
    } catch (err) {
      setErrorMsg(err.message || 'Impossible de mettre à jour le profil.');
=======
      toast.success('Profil mis à jour !');
    } catch (err) {
      setErrorMsg(err.message || 'Impossible de mettre à jour le profil.');
      toast.error('Impossible de mettre à jour le profil.');
>>>>>>> 6bac3b62bf2144a353c856a6257d2245537e0046
    } finally {
      setSaving(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className="profile-page">

      <main className="profile-main">
        {/* Left Orange Summary Card */}
        <section className="profile-hero-card" aria-label="Résumé du profil">
          <div className="profile-hero-clip" aria-hidden="true">
            <div className="profile-hero-deco" />
          </div>

          <img
            src={stickerChef}
            alt=""
            className="profile-chef-sticker"
            aria-hidden="true"
          />

=======
    <AppLayout canvasClass="app-canvas--warm">
      <div className="profile-main">
        {/* Left Orange Summary Card */}
        <section className="profile-hero-card" aria-label="Résumé du profil">
          <div className="profile-hero-clip" aria-hidden="true">
            <div className="profile-hero-deco" />
          </div>

          <img
            src={stickerChef}
            alt=""
            className="profile-chef-sticker"
            aria-hidden="true"
          />

>>>>>>> 6bac3b62bf2144a353c856a6257d2245537e0046
          <div className="profile-avatar-lg" aria-hidden="true">
            {initial}
          </div>

          <span className="profile-role-pill">{profile?.role || 'Membre'}</span>
          <h1 className="profile-card-name">{displayName || 'Utilisateur'}</h1>
          <p className="profile-card-email">{profile?.email || user?.email}</p>

          <div className="profile-stats-row">
            <div className="profile-stat-box">
              <strong>{meals.length}</strong>
              <span>Repas catalogue</span>
            </div>
            <div className="profile-stat-box">
              <strong>{plannedCount}/14</strong>
              <span>Créneaux prévus</span>
            </div>
          </div>
        </section>

        {/* Right Edit Form */}
        <section className="profile-form-col" aria-label="Modifier le profil">
          <h2 className="profile-form-title">
            Mon <span>profil</span>
          </h2>
          <p className="profile-form-sub">
            Consultez et modifiez vos préférences personnelles.
          </p>

          {errorMsg && (
            <div className="profile-alert profile-alert--error" role="alert">
              {errorMsg}
            </div>
          )}
          {savedMsg && (
            <div className="profile-alert profile-alert--success" role="status">
              {savedMsg}
            </div>
          )}

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-field">
              <label htmlFor="profile-name">Nom complet</label>
              <div className="profile-input-wrap">
                <UserIcon size={17} className="profile-input-icon" />
                <input
                  id="profile-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Votre nom complet"
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Adresse e-mail (compte Firebase)</label>
              <div className="profile-input-wrap">
                <MailIcon size={17} className="profile-input-icon" />
                <input
                  id="profile-email"
                  type="email"
                  value={profile?.email || user?.email || ''}
                  disabled
                />
              </div>
            </div>

            <div className="profile-field">
              <span>Préférence alimentaire</span>
              <div className="profile-diet-pills">
                {DIET_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`diet-pill${diet === opt ? ' active' : ''}`}
                    onClick={() => setDiet(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="profile-row-2">
              <div className="profile-field">
                <label htmlFor="profile-household">Nombre de personnes</label>
                <input
                  id="profile-household"
                  type="number"
                  min={1}
                  max={12}
                  className="profile-plain-input"
                  value={householdSize}
                  onChange={(e) => setHouseholdSize(e.target.value)}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-cuisine">Cuisine favorite</label>
                <input
                  id="profile-cuisine"
                  type="text"
                  className="profile-plain-input"
                  value={favoriteCuisine}
                  onChange={(e) => setFavoriteCuisine(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-save-profile"
              disabled={saving}
            >
              <span>
                {saving ? 'Enregistrement...' : 'Enregistrer mon profil'}
              </span>
              <span className="btn-save-profile-circle" aria-hidden="true">
                <CheckIcon size={15} />
              </span>
            </button>
          </form>
        </section>
      </div>
    </AppLayout>
  );
};

export default Profile;
