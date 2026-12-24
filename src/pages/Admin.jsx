/**
 * Admin.jsx — Complete Admin Space (TP5 Côté Admin + SCRUM-50)
 * Handles: /admin (Dashboard), /admin/users, /admin/meals,
 *          /admin/categories, /admin/ingredients, /admin/tags, /admin/allergens
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import AppLayout from '../components/AppLayout';
import AdminUserForm from '../components/AdminUserForm';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import { generateRandomEmptySlots } from '../utils/randomMenuGenerator';
import {
  ShieldIcon,
  UsersIcon,
  UtensilsIcon,
  LayersIcon,
  PackageIcon,
  TagIcon,
  AlertTriangleIcon,
  ActivityIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  RefreshIcon,
  ShuffleIcon,
  SearchIcon,
} from '../assets/icons';
import '../styles/Admin.css';

const FALLBACK_USERS = [
  { id: 'u-1', displayName: 'Chaimaa', email: 'chaimaa@repito.dz', diet: 'Équilibré', role: 'Admin', status: 'Actif' },
  { id: 'u-2', displayName: 'Amina Benali', email: 'amina@repito.dz', diet: 'Équilibré', role: 'Membre', status: 'Actif' },
  { id: 'u-3', displayName: 'Seddik', email: 'seddik@repito.dz', diet: 'Traditionnel', role: 'Membre', status: 'Actif' },
  { id: 'u-4', displayName: 'Fatima', email: 'fatima@repito.dz', diet: 'Végétarien', role: 'Membre', status: 'Actif' },
  { id: 'u-5', displayName: 'Aberrahmane', email: 'aberrahmane@repito.dz', diet: 'Tout', role: 'Membre', status: 'Actif' },
  { id: 'u-6', displayName: 'Sidi Mohammed', email: 'sidimohammed@repito.dz', diet: 'Équilibré', role: 'Membre', status: 'Suspendu' },
];

const TaxonomyCrudSection = ({
  title,
  entityLabel,
  items,
  setItems,
  primaryPlaceholder,
  secondaryLabel,
  secondaryPlaceholder,
  secondaryField,
  actor,
  logActivity,
  toast,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [extraInput, setExtraInput] = useState('');
  const [query, setQuery] = useState('');

  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      toast.warning(`Veuillez saisir un nom de ${entityLabel.toLowerCase()}.`);
      return;
    }
    const created = {
      id: `${entityLabel.toLowerCase()}-${Date.now()}`,
      name: nameInput.trim(),
      [secondaryField]: extraInput.trim() || 'Standard',
    };
    setItems((prev) => [created, ...prev]);
    logActivity(actor, 'Création', `${entityLabel} : ${created.name}`);
    toast.success(`${entityLabel} « ${created.name} » ajouté(e) !`);
    setNameInput('');
    setExtraInput('');
  };

  const handleDelete = (item) => {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    logActivity(actor, 'Suppression', `${entityLabel} : ${item.name}`);
    toast.warning(`${entityLabel} « ${item.name} » supprimé(e).`);
  };

  return (
    <section className="admin-panel" aria-label={title}>
      <div className="admin-panel-head">
        <h2>
          {title} ({items.length})
        </h2>
        <div className="admin-search-mini">
          <SearchIcon size={15} />
          <input
            type="search"
            placeholder={`Rechercher ${entityLabel.toLowerCase()}...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <form className="admin-crud-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder={primaryPlaceholder}
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
        />
        <input
          type="text"
          placeholder={secondaryPlaceholder}
          value={extraInput}
          onChange={(e) => setExtraInput(e.target.value)}
        />
        <button type="submit" className="admin-btn-primary">
          <PlusIcon size={14} />
          <span>Ajouter</span>
        </button>
      </form>

      {filtered.length === 0 ? (
        <div className="admin-empty-state">
          <p>Aucun élément trouvé pour « {query} ».</p>
          {query && (
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setQuery('')}
            >
              Réinitialiser la recherche
            </button>
          )}
        </div>
      ) : (
        <div className="table-scroll-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>{secondaryLabel}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item[secondaryField] || '—'}</td>
                  <td>
                    <button
                      type="button"
                      className="admin-icon-btn danger"
                      onClick={() => handleDelete(item)}
                      aria-label={`Supprimer ${item.name}`}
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
  );
};

const Admin = ({ section = 'dashboard' }) => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const {
    meals,
    weekPlan,
    getMealById,
    deleteMeal,
    removePlannedMeal,
    applyWeekPlan,
    resetCatalogToSeed,
    clearWeekPlan,
    categories,
    setCategories,
    ingredientsCatalog,
    setIngredientsCatalog,
    tagsCatalog,
    setTagsCatalog,
    allergensCatalog,
    setAllergensCatalog,
    activityLogs,
    logActivity,
  } = useMeals();
  const toast = useToast();

  const [usersList, setUsersList] = useState(FALLBACK_USERS);
  const [userSearch, setUserSearch] = useState('');
  const [userForm, setUserForm] = useState(null); // null | { user: object | null }

  const username = profile?.displayName || 'Admin';

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        if (!snap.empty) {
          setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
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
    setUsersList((prev) =>
      prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x))
    );
    try {
      await updateDoc(doc(db, 'users', u.id), { role: nextRole });
    } catch {
      // fallback mode when offline/demo
    }
    logActivity(username, 'Modification', `Utilisateur : ${u.displayName || u.email} (${nextRole})`);
    toast.info(`Rôle de ${u.displayName || u.email} changé en ${nextRole}.`);
  };

  const handleToggleStatus = async (u) => {
    const nextStatus = u.status === 'Suspendu' ? 'Actif' : 'Suspendu';
    setUsersList((prev) =>
      prev.map((x) => (x.id === u.id ? { ...x, status: nextStatus } : x))
    );
    try {
      await updateDoc(doc(db, 'users', u.id), { status: nextStatus });
    } catch {
      // fallback mode
    }
    logActivity(username, 'Modification', `Utilisateur : ${u.displayName || u.email} (${nextStatus})`);
    toast.warning(`Statut de ${u.displayName || u.email} : ${nextStatus}.`);
  };

  const handleDeleteUser = async (u) => {
    if (u.id === user?.uid) {
      toast.error('Impossible de supprimer votre propre session active.');
      return;
    }
    if (!window.confirm(`Supprimer ${u.displayName || u.email} ?`)) return;
    setUsersList((prev) => prev.filter((x) => x.id !== u.id));
    try {
      await deleteDoc(doc(db, 'users', u.id));
    } catch {
      // fallback mode
    }
    logActivity(username, 'Suppression', `Utilisateur : ${u.displayName || u.email}`);
    toast.warning(`Utilisateur ${u.displayName || u.email} supprimé.`);
  };

  const handleFillRandom = async () => {
    const { nextPlan, filledCount } = generateRandomEmptySlots(
      weekPlan,
      meals,
      WEEK_DAYS
    );
    await applyWeekPlan(nextPlan);
    logActivity(username, 'Modification', `Planning : ${filledCount} créneau(x) générés`);
    toast.success(`${filledCount} créneau(x) complété(s) automatiquement.`);
  };

  const filteredUsers = usersList.filter(
    (u) =>
      (u.displayName || '').toLowerCase().includes(userSearch.trim().toLowerCase()) ||
      (u.email || '').toLowerCase().includes(userSearch.trim().toLowerCase())
  );

  return (
    <AppLayout canvasClass="app-canvas--warm">
      <div className="admin-main">
        <header className="admin-header">
          <div>
            <div className="admin-kicker">
              <ShieldIcon size={15} />
              <span>Espace Administration · Repito</span>
            </div>
            <h1 className="admin-title">
              {section === 'dashboard' && (
                <>
                  Tableau de bord <span>Admin</span>
                </>
              )}
              {section === 'users' && (
                <>
                  Gestion des <span>utilisateurs</span>
                </>
              )}
              {section === 'meals' && (
                <>
                  Gestion des <span>repas</span>
                </>
              )}
              {section === 'categories' && (
                <>
                  Gestion des <span>catégories</span>
                </>
              )}
              {section === 'ingredients' && (
                <>
                  Gestion des <span>ingrédients</span>
                </>
              )}
              {section === 'tags' && (
                <>
                  Gestion des <span>tags</span>
                </>
              )}
              {section === 'allergens' && (
                <>
                  Gestion des <span>allergènes</span>
                </>
              )}
            </h1>
          </div>
        </header>

        {section === 'dashboard' && (
          <>
            <section className="admin-kpi-grid" aria-label="Statistiques globales">
              <article className="admin-kpi-card admin-kpi-card--orange" onClick={() => navigate('/admin/users')} style={{ cursor: 'pointer' }}>
                <span>Utilisateurs inscrits</span>
                <strong>{usersList.length}</strong>
              </article>
              <article className="admin-kpi-card" onClick={() => navigate('/admin/meals')} style={{ cursor: 'pointer' }}>
                <span>Repas dans le catalogue</span>
                <strong>{meals.length}</strong>
              </article>
              <article className="admin-kpi-card" onClick={() => navigate('/admin/tags')} style={{ cursor: 'pointer' }}>
                <span>Catégories / Tags / Allergènes</span>
                <strong>{categories.length + tagsCatalog.length + allergensCatalog.length}</strong>
              </article>
              <article className="admin-kpi-card" onClick={() => navigate('/admin/activity')} style={{ cursor: 'pointer' }}>
                <span>Actions journalisées</span>
                <strong>{activityLogs.length}</strong>
              </article>
            </section>

            <section className="admin-shortcuts-grid" aria-label="Sections Administration">
              {[
                { label: 'Utilisateurs', desc: `${usersList.length} comptes`, path: '/admin/users', icon: UsersIcon },
                { label: 'Repas', desc: `${meals.length} recettes`, path: '/admin/meals', icon: UtensilsIcon },
                { label: 'Catégories', desc: `${categories.length} catégories`, path: '/admin/categories', icon: LayersIcon },
                { label: 'Ingrédients', desc: `${ingredientsCatalog.length} ingrédients`, path: '/admin/ingredients', icon: PackageIcon },
                { label: 'Tags', desc: `${tagsCatalog.length} tags`, path: '/admin/tags', icon: TagIcon },
                { label: 'Allergènes', desc: `${allergensCatalog.length} allergènes`, path: '/admin/allergens', icon: AlertTriangleIcon },
                { label: "Journal d'activité", desc: `${activityLogs.length} entrées`, path: '/admin/activity', icon: ActivityIcon },
              ].map((card) => {
                const IconCmp = card.icon;
                return (
                  <button
                    key={card.path}
                    type="button"
                    className="admin-shortcut-card"
                    onClick={() => navigate(card.path)}
                  >
                    <span className="admin-shortcut-icon">
                      <IconCmp size={18} />
                    </span>
                    <div>
                      <strong>{card.label}</strong>
                      <span>{card.desc}</span>
                    </div>
                  </button>
                );
              })}
            </section>

            <section className="admin-panel" aria-label="Supervision du planning">
              <div className="admin-panel-head">
                <h2>Supervision du planning ({plannedCount}/14)</h2>
                <div className="admin-panel-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={async () => {
                      await clearWeekPlan();
                      logActivity(username, 'Suppression', 'Planning : semaine vidée');
                      toast.warning('Planning de la semaine vidé.');
                    }}
                  >
                    <TrashIcon size={14} />
                    <span>Vider</span>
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
          </>
        )}

        {section === 'users' && (
          <section className="admin-panel" aria-label="Gestion des utilisateurs">
            <div className="admin-panel-head">
              <h2>Utilisateurs ({filteredUsers.length})</h2>
              <div className="admin-search-mini">
                <SearchIcon size={15} />
                <input
                  type="search"
                  placeholder="Filtrer par nom ou e-mail..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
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
                onNotice={(msg) =>
                  /^Erreur/i.test(msg) ? toast.error(msg) : toast.success(msg)
                }
              />
            )}

            {filteredUsers.length === 0 ? (
              <div className="admin-empty-state">
                <p>Aucun utilisateur trouvé.</p>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setUserSearch('')}
                >
                  Réinitialiser
                </button>
              </div>
            ) : (
              <div className="table-scroll-wrap">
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
                    {filteredUsers.map((u) => (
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

        {section === 'meals' && (
          <section className="admin-panel" aria-label="Gestion des repas">
            <div className="admin-panel-head">
              <h2>Catalogue des repas ({meals.length})</h2>
              <div className="admin-panel-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={async () => {
                    await resetCatalogToSeed();
                    logActivity(username, 'Modification', 'Catalogue : réinitialisé');
                    toast.success('Catalogue réinitialisé avec les recettes par défaut !');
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

            {meals.length === 0 ? (
              <div className="admin-empty-state">
                <p>Aucun repas dans le catalogue.</p>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={resetCatalogToSeed}
                >
                  Restaurer les repas
                </button>
              </div>
            ) : (
              <div className="admin-meals-list">
                {meals.map((meal) => (
                  <div key={meal.id} className="admin-meal-row">
                    <img src={meal.image} alt={meal.name} className="admin-meal-img" />
                    <div className="admin-meal-info">
                      <strong>{meal.name}</strong>
                      <span>
                        {meal.category} · {meal.ingredients?.length || 0} ingrédients
                        {meal.tags?.length ? ` · ${meal.tags.join(', ')}` : ''}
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
                          await deleteMeal(meal.id, username);
                          toast.warning(`${meal.name} supprimé du catalogue.`);
                        }}
                        aria-label={`Supprimer ${meal.name}`}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {section === 'categories' && (
          <TaxonomyCrudSection
            title="Catégories de repas"
            entityLabel="Catégorie"
            items={categories}
            setItems={setCategories}
            primaryPlaceholder="Nom (ex : Boisson)"
            secondaryLabel="Description"
            secondaryPlaceholder="Description courte..."
            secondaryField="description"
            actor={username}
            logActivity={logActivity}
            toast={toast}
          />
        )}

        {section === 'ingredients' && (
          <TaxonomyCrudSection
            title="Base des ingrédients"
            entityLabel="Ingrédient"
            items={ingredientsCatalog}
            setItems={setIngredientsCatalog}
            primaryPlaceholder="Ingrédient (ex : Coriandre)"
            secondaryLabel="Rayon"
            secondaryPlaceholder="Rayon (ex : Légumes & Fruits)"
            secondaryField="category"
            actor={username}
            logActivity={logActivity}
            toast={toast}
          />
        )}

        {section === 'tags' && (
          <TaxonomyCrudSection
            title="Tags & régimes alimentaires"
            entityLabel="Tag"
            items={tagsCatalog}
            setItems={setTagsCatalog}
            primaryPlaceholder="Nom du tag (ex : Sans lactose)"
            secondaryLabel="Description"
            secondaryPlaceholder="Description du tag..."
            secondaryField="description"
            actor={username}
            logActivity={logActivity}
            toast={toast}
          />
        )}

        {section === 'allergens' && (
          <TaxonomyCrudSection
            title="Allergènes alimentaires"
            entityLabel="Allergène"
            items={allergensCatalog}
            setItems={setAllergensCatalog}
            primaryPlaceholder="Allergène (ex : Arachides)"
            secondaryLabel="Sources principales"
            secondaryPlaceholder="Ex : Cacahuètes, huiles..."
            secondaryField="note"
            actor={username}
            logActivity={logActivity}
            toast={toast}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default Admin;
