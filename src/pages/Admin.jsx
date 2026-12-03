/**
 * Admin.jsx — SCRUM-50 ("Espace Admin complet")
 * @author chaimaa (SCRUM-47 Scrum Master, SCRUM-50 Espace Admin complet)
 * Route: "/admin"
 * Full administration dashboard backed by Cloud Firestore (users, meals, weekly plan).
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import Navbar from '../components/Navbar';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { generateRandomEmptySlots } from '../utils/randomMenuGenerator';
import {
  ShieldIcon,
  UsersIcon,
  UtensilsIcon,
  CalendarIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  RefreshIcon,
  ShuffleIcon,
} from '../assets/icons';
import '../styles/Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const {
    meals,
    weekPlan,
    getMealById,
    deleteMeal,
    removePlannedMeal,
    applyWeekPlan,
    resetCatalogToSeed,
    clearWeekPlan,
  } = useMeals();

  const [tab, setTab] = useState('users'); // 'users' | 'meals' | 'plan'
  const [usersList, setUsersList] = useState([]);
  const [notice, setNotice] = useState('');

  const username = profile?.displayName || 'Admin';

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Admin users snapshot error:', err)
    );
    return () => unsub();
  }, []);

  const plannedCount = WEEK_DAYS.reduce((acc, d) => {
    const s = weekPlan[d.id] || {};
    return acc + (s.lunch ? 1 : 0) + (s.dinner ? 1 : 0);
  }, 0);

  const handleToggleRole = async (u) => {
    const nextRole = u.role === 'Admin' ? 'Membre' : 'Admin';
    await updateDoc(doc(db, 'users', u.id), { role: nextRole });
    setNotice(`Rôle de ${u.displayName || u.email} changé en ${nextRole}.`);
  };

  const handleToggleStatus = async (u) => {
    const nextStatus = u.status === 'Suspendu' ? 'Actif' : 'Suspendu';
    await updateDoc(doc(db, 'users', u.id), { status: nextStatus });
    setNotice(`Statut de ${u.displayName || u.email} : ${nextStatus}.`);
  };

  const handleDeleteUser = async (u) => {
    if (u.id === user?.uid) {
      setNotice('Impossible de supprimer votre propre session active.');
      return;
    }
    await deleteDoc(doc(db, 'users', u.id));
    setNotice(`Utilisateur ${u.displayName || u.email} supprimé de Firestore.`);
  };

  const handleFillRandom = async () => {
    const { nextPlan, filledCount } = generateRandomEmptySlots(
      weekPlan,
      meals,
      WEEK_DAYS
    );
    await applyWeekPlan(nextPlan);
    setNotice(`${filledCount} créneau(x) complété(s) automatiquement.`);
  };

  return (
    <div className="admin-page">
      <Navbar username={username} onLogout={logout} />

      <main className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div>
            <div className="admin-kicker">
              <ShieldIcon size={15} />
              <span>Espace Administration · SCRUM-50</span>
            </div>
            <h1 className="admin-title">
              Tableau de bord <span>Admin</span>
            </h1>
          </div>

          <div className="admin-tab-bar" role="tablist" aria-label="Sections Admin">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'users'}
              className={`admin-tab${tab === 'users' ? ' active' : ''}`}
              onClick={() => setTab('users')}
            >
              <UsersIcon size={15} />
              <span>Utilisateurs ({usersList.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'meals'}
              className={`admin-tab${tab === 'meals' ? ' active' : ''}`}
              onClick={() => setTab('meals')}
            >
              <UtensilsIcon size={15} />
              <span>Catalogue ({meals.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'plan'}
              className={`admin-tab${tab === 'plan' ? ' active' : ''}`}
              onClick={() => setTab('plan')}
            >
              <CalendarIcon size={15} />
              <span>Planning ({plannedCount}/14)</span>
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="admin-kpi-grid" aria-label="Statistiques globales">
          <article className="admin-kpi-card admin-kpi-card--orange">
            <span>Utilisateurs inscrits</span>
            <strong>{usersList.length}</strong>
          </article>
          <article className="admin-kpi-card">
            <span>Repas dans le catalogue</span>
            <strong>{meals.length}</strong>
          </article>
          <article className="admin-kpi-card">
            <span>Créneaux planifiés</span>
            <strong>{plannedCount} / 14</strong>
          </article>
          <article className="admin-kpi-card">
            <span>Base synchronisée</span>
            <strong>Firestore ✓</strong>
          </article>
        </section>

        {notice && (
          <p className="admin-notice" role="status">
            {notice}
          </p>
        )}

        {/* TAB 1: USERS MANAGEMENT */}
        {tab === 'users' && (
          <section className="admin-panel" aria-label="Gestion des utilisateurs">
            <div className="admin-panel-head">
              <h2>Gestion des utilisateurs</h2>
              <span className="admin-panel-hint">
                Collection Firestore <code>users</code>
              </span>
            </div>

            {usersList.length === 0 ? (
              <p className="admin-empty">Aucun utilisateur enregistré pour le moment.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>E-mail</th>
                      <th>Préférence</th>
                      <th>Rôle</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.displayName || 'Sans nom'}</strong>
                        </td>
                        <td>{u.email}</td>
                        <td>{u.diet || 'Équilibré'}</td>
                        <td>
                          <button
                            type="button"
                            className={`admin-pill-badge ${
                              u.role === 'Admin'
                                ? 'admin-role-admin'
                                : 'admin-role-member'
                            }`}
                            onClick={() => handleToggleRole(u)}
                            title="Cliquer pour changer le rôle"
                          >
                            {u.role || 'Membre'}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`admin-pill-badge ${
                              u.status === 'Suspendu' ? 'status-off' : 'status-on'
                            }`}
                            onClick={() => handleToggleStatus(u)}
                            title="Cliquer pour activer/suspendre"
                          >
                            {u.status || 'Actif'}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-icon-btn danger"
                            onClick={() => handleDeleteUser(u)}
                            aria-label={`Supprimer ${u.displayName || u.email}`}
                          >
                            <TrashIcon size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: CATALOG MANAGEMENT */}
        {tab === 'meals' && (
          <section className="admin-panel" aria-label="Gestion du catalogue">
            <div className="admin-panel-head">
              <h2>Gestion du catalogue</h2>
              <div className="admin-panel-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={async () => {
                    await resetCatalogToSeed();
                    setNotice('Catalogue réinitialisé avec les 8 recettes par défaut ✓');
                  }}
                >
                  <RefreshIcon size={14} />
                  <span>Réinitialiser</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => navigate('/meals/new')}
                >
                  <PlusIcon size={14} />
                  <span>Nouveau repas</span>
                </button>
              </div>
            </div>

            <div className="admin-meals-list">
              {meals.map((meal) => (
                <div key={meal.id} className="admin-meal-row">
                  <img src={meal.image} alt={meal.name} className="admin-meal-img" />
                  <div className="admin-meal-info">
                    <strong>{meal.name}</strong>
                    <span>
                      {meal.category} · {meal.ingredients?.length || 0} ingrédients
                    </span>
                  </div>
                  <div className="admin-row-btns">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => navigate(`/meals/edit/${meal.id}`)}
                      aria-label={`Modifier ${meal.name}`}
                    >
                      <PencilIcon size={14} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={async () => {
                        await deleteMeal(meal.id);
                        setNotice(`${meal.name} supprimé du catalogue.`);
                      }}
                      aria-label={`Supprimer ${meal.name}`}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: WEEKLY PLAN MANAGEMENT */}
        {tab === 'plan' && (
          <section className="admin-panel" aria-label="Gestion du planning">
            <div className="admin-panel-head">
              <h2>Supervision du planning hebdomadaire</h2>
              <div className="admin-panel-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={async () => {
                    await clearWeekPlan();
                    setNotice('Planning de la semaine vidé.');
                  }}
                >
                  <TrashIcon size={14} />
                  <span>Vider la semaine</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={handleFillRandom}
                >
                  <ShuffleIcon size={14} />
                  <span>Compléter aléatoirement</span>
                </button>
              </div>
            </div>

            <div className="admin-plan-grid">
              {WEEK_DAYS.map((day) => {
                const slots = weekPlan[day.id] || {};
                const lunch = getMealById(slots.lunch);
                const dinner = getMealById(slots.dinner);

                return (
                  <div key={day.id} className="admin-plan-day">
                    <strong>{day.fullLabel}</strong>
                    <div className="admin-plan-slot">
                      <span>Midi : {lunch ? lunch.name : '— Vide —'}</span>
                      {lunch && (
                        <button
                          type="button"
                          className="admin-clear-mini"
                          onClick={() => removePlannedMeal(day.id, 'lunch')}
                        >
                          Retirer
                        </button>
                      )}
                    </div>
                    <div className="admin-plan-slot">
                      <span>Soir : {dinner ? dinner.name : '— Vide —'}</span>
                      {dinner && (
                        <button
                          type="button"
                          className="admin-clear-mini"
                          onClick={() => removePlannedMeal(day.id, 'dinner')}
                        >
                          Retirer
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default Admin;
