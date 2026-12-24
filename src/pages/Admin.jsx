/**
 * Admin.jsx — SCRUM-50 ("Espace Admin complet")
 * @author chaimaa (SCRUM-47 Scrum Master, SCRUM-50 Espace Admin complet)
 * Route: "/admin"
 * Full administration dashboard backed by Cloud Firestore (users, meals, weekly plan).
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import AdminEntityPanel, { ENTITIES } from '../components/AdminEntityPanel';
import AdminUserForm from '../components/AdminUserForm';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { generateRandomEmptySlots } from '../utils/randomMenuGenerator';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  RefreshIcon,
  ShuffleIcon,
} from '../assets/icons';
import '../styles/Admin.css';

const SECTION_TITLES = {
  dashboard: ['Tableau de bord', 'Admin'],
  users: ['Gestion des', 'utilisateurs'],
  meals: ['Catalogue des', 'repas'],
  categories: ['Gestion des', 'catégories'],
  ingredients: ['Gestion des', 'ingrédients'],
  tags: ['Gestion des', 'tags'],
  allergens: ['Gestion des', 'allergènes'],
};

/** Classe un message en succès / avertissement / erreur pour le toast. */
const toastTypeOf = (msg) => {
  if (/^Erreur/i.test(msg)) return 'error';
  if (/Impossible|existe déjà/i.test(msg)) return 'warning';
  return 'success';
};

const Admin = ({ section = 'dashboard' }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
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

  const tab = section; // piloté par la route (sidebar Admin)
  const [userForm, setUserForm] = useState(null); // null | { user: object | null }
  const [usersList, setUsersList] = useState([]);
  const setNotice = (msg) => toast.show(msg, toastTypeOf(msg));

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
      toast.error('Impossible de supprimer votre propre session active.');
      return;
    }
    if (!window.confirm(`Supprimer ${u.displayName || u.email} ?`)) return;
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

      <main className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div>
            <h1 className="admin-title">
              {SECTION_TITLES[tab][0]} <span>{SECTION_TITLES[tab][1]}</span>
            </h1>
          </div>
        </header>

        {/* KPI Cards */}
        {tab === 'dashboard' && (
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
        )}

        {/* TAB 1: USERS MANAGEMENT */}
        {tab === 'users' && (
          <section className="admin-panel" aria-label="Gestion des utilisateurs">
            <div className="admin-panel-head">
              <h2>Gestion des utilisateurs</h2>
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => setUserForm({ user: null })}
              >
                <PlusIcon size={14} />
                <span>Nouvel utilisateur</span>
              </button>
            </div>

            {userForm && (
              <AdminUserForm
                key={userForm.user?.id || 'new'}
                user={userForm.user}
                onDone={() => setUserForm(null)}
                onNotice={setNotice}
              />
            )}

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
                            className="admin-icon-btn"
                            onClick={() => setUserForm({ user: u })}
                            aria-label={`Modifier ${u.displayName || u.email}`}
                          >
                            <PencilIcon size={14} />
                          </button>{' '}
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

        {ENTITIES[tab] && (
          <AdminEntityPanel key={tab} entity={tab} onNotice={setNotice} />
        )}

        {/* TAB 3: WEEKLY PLAN MANAGEMENT */}
        {tab === 'dashboard' && (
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
