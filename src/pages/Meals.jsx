/**
 * Meals.jsx — W03 Catalogue + 04 Fiche repas + 10 Donner un avis + 11 Supprimer
 * Route: "/meals"
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import DeleteMealModal from '../components/DeleteMealModal';
import { useAuth } from '../context/AuthContext';
import { useMeals } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import {
  SearchIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  StarIcon,
  TagIcon,
  XIcon,
  CalendarIcon,
} from '../assets/icons';
import stickerPlus from '../assets/images/sticker-plus.png';
import stickerTajine from '../assets/images/sticker-tajine.png';
import stickerSalad from '../assets/images/sticker-salad.png';
import stickerMakroud from '../assets/images/sticker-makroud.png';
import '../styles/Meals.css';

const CATEGORY_CONFIG = {
  Plat: {
    cardClass: 'meal-catalog-card--plat',
    sticker: stickerTajine,
  },
  Entrée: {
    cardClass: 'meal-catalog-card--entree',
    sticker: stickerSalad,
  },
  Dessert: {
    cardClass: 'meal-catalog-card--dessert',
    sticker: stickerMakroud,
  },
};

const FILTERS = [
  { key: 'Tous', label: 'Tous' },
  { key: 'Entrée', label: 'Entrées' },
  { key: 'Plat', label: 'Plats' },
  { key: 'Dessert', label: 'Desserts' },
];

const Meals = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { meals, tagsCatalog, deleteMeal, addReview } = useMeals();
  const toast = useToast();

  const username = profile?.displayName || 'Utilisateur';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tous');
  const [tagFilter, setTagFilter] = useState('Tous');
  const [mealToDelete, setMealToDelete] = useState(null);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const filteredMeals = useMemo(() => {
    return meals.filter((m) => {
      const matchesCat = categoryFilter === 'Tous' || m.category === categoryFilter;
      const matchesTag =
        tagFilter === 'Tous' || (m.tags || []).includes(tagFilter);
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        (m.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        (m.ingredients || []).some((i) => i.toLowerCase().includes(q));
      return matchesCat && matchesTag && matchesQuery;
    });
  }, [meals, categoryFilter, tagFilter, search]);

  const handleConfirmDelete = (id) => {
    const target = meals.find((m) => m.id === id);
    deleteMeal(id, username);
    setMealToDelete(null);
    if (selectedMeal?.id === id) setSelectedMeal(null);
    toast.warning(`Repas « ${target?.name || id} » supprimé du catalogue.`);
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!selectedMeal) return;
    addReview(selectedMeal.id, {
      author: username,
      date: "Aujourd'hui",
      rating: reviewRating,
      text: reviewText.trim() || 'Excellent plat familial !',
    });
    setSelectedMeal((prev) =>
      prev
        ? {
            ...prev,
            reviews: [
              {
                id: `rev-${Date.now()}`,
                author: username,
                date: "Aujourd'hui",
                rating: reviewRating,
                text: reviewText.trim() || 'Excellent plat familial !',
              },
              ...(prev.reviews || []),
            ],
          }
        : null
    );
    setReviewText('');
    toast.success('Votre avis a été publié !');
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('Tous');
    setTagFilter('Tous');
  };

  return (
    <AppLayout canvasClass="app-canvas--warm">
      <div className="meals-main">
        <div className="meals-header-row">
          <div>
            <h1 className="meals-title">
              Nos meilleurs <span>repas</span>
            </h1>
            <p className="meals-subtitle">
              {meals.length} repas dans votre catalogue · Filtrable par catégorie et tags
            </p>
          </div>

          <div className="add-meal-cta-wrap">
            <img
              src={stickerPlus}
              alt=""
              className="add-meal-sticker"
              aria-hidden="true"
            />
            <button
              type="button"
              className="btn-add-meal"
              onClick={() => navigate('/meals/new')}
            >
              <PlusIcon size={17} />
              <span>Ajouter un repas</span>
            </button>
          </div>
        </div>

        <div className="meals-toolbar">
          <div className="meals-search-box">
            <SearchIcon size={18} className="meals-search-icon" />
            <input
              type="text"
              placeholder="Chercher un repas, ingrédient ou tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Chercher un repas par son nom"
            />
          </div>

          <div className="meals-filter-pills" role="tablist" aria-label="Filtrer par catégorie">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={categoryFilter === f.key}
                className={`filter-pill${categoryFilter === f.key ? ' active' : ''}`}
                onClick={() => setCategoryFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="meals-tags-bar" aria-label="Filtrer par tags">
          <span className="meals-tags-label">
            <TagIcon size={14} />
            <span>Tags :</span>
          </span>
          <button
            type="button"
            className={`tag-filter-chip${tagFilter === 'Tous' ? ' active' : ''}`}
            onClick={() => setTagFilter('Tous')}
          >
            Tous
          </button>
          {tagsCatalog.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tag-filter-chip${tagFilter === t.name ? ' active' : ''}`}
              onClick={() => setTagFilter(t.name)}
            >
              {t.name}
            </button>
          ))}
        </div>

        {filteredMeals.length === 0 ? (
          <div className="meals-empty">
            <p>Aucun repas ne correspond à vos critères.</p>
            <div className="meals-empty-actions">
              <button type="button" className="btn-card-edit" onClick={resetFilters}>
                Réinitialiser les filtres
              </button>
              <button
                type="button"
                className="btn-add-meal"
                onClick={() => navigate('/meals/new')}
              >
                <PlusIcon size={15} />
                <span>Ajouter un repas</span>
              </button>
            </div>
          </div>
        ) : (
          <section className="meals-catalog-grid" aria-label="Catalogue des repas">
            {filteredMeals.map((meal) => {
              const cfg = CATEGORY_CONFIG[meal.category] || CATEGORY_CONFIG.Plat;
              return (
                <article
                  key={meal.id}
                  className={`meal-catalog-card ${cfg.cardClass}`}
                >
                  <div className="meal-catalog-clip" aria-hidden="true">
                    <div className="meal-catalog-deco" />
                  </div>

                  <img
                    src={cfg.sticker}
                    alt=""
                    className="meal-category-sticker"
                    aria-hidden="true"
                  />

                  <div
                    className="meal-catalog-head"
                    onClick={() => setSelectedMeal(meal)}
                    style={{ cursor: 'pointer' }}
                  >
                    <h2 className="meal-catalog-name">{meal.name}</h2>
                    <span className="meal-catalog-cat">{meal.category}</span>
                  </div>

                  <div
                    className="meal-catalog-plate"
                    onClick={() => setSelectedMeal(meal)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img src={meal.image} alt={meal.name} />
                  </div>

                  {(meal.tags?.length > 0 || meal.allergens?.length > 0) && (
                    <div className="meal-card-badges">
                      {(meal.tags || []).slice(0, 2).map((tag) => (
                        <span key={tag} className="meal-mini-badge">
                          {tag}
                        </span>
                      ))}
                      {(meal.allergens || []).slice(0, 1).map((alg) => (
                        <span key={alg} className="meal-mini-badge meal-mini-badge--warn">
                          Allergène : {alg}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="meal-catalog-actions">
                    <button
                      type="button"
                      className="btn-card-edit"
                      onClick={() => setSelectedMeal(meal)}
                    >
                      <span>Fiche</span>
                    </button>

                    <button
                      type="button"
                      className="btn-card-edit"
                      onClick={() => navigate(`/meals/edit/${meal.id}`)}
                    >
                      <PencilIcon size={13} />
                      <span>Modifier</span>
                    </button>

                    <button
                      type="button"
                      className="btn-card-delete"
                      onClick={() => setMealToDelete(meal)}
                    >
                      <TrashIcon size={13} />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {selectedMeal && (
        <div
          className="meal-detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Fiche repas ${selectedMeal.name}`}
          onClick={() => setSelectedMeal(null)}
        >
          <div className="meal-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="meal-detail-close"
              onClick={() => setSelectedMeal(null)}
              aria-label="Fermer la fiche"
            >
              <XIcon size={18} />
            </button>

            <div className="meal-detail-top">
              <img src={selectedMeal.image} alt={selectedMeal.name} className="meal-detail-img" />
              <div>
                <span className="meal-catalog-cat">{selectedMeal.category}</span>
                <h2>{selectedMeal.name}</h2>
                <p className="meal-detail-rating">
                  <StarIcon size={15} className="star-gold" /> {selectedMeal.rating} · Servi{' '}
                  {selectedMeal.servedCount || 0} fois
                </p>
                <p className="meal-detail-desc">{selectedMeal.description}</p>
              </div>
            </div>

            <div className="meal-detail-section">
              <h3>Ingrédients</h3>
              <div className="meal-detail-chips">
                {(selectedMeal.ingredients || []).map((ing) => (
                  <span key={ing} className="detail-chip">
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            {(selectedMeal.tags?.length > 0 || selectedMeal.allergens?.length > 0) && (
              <div className="meal-detail-section">
                <h3>Régimes &amp; Allergènes</h3>
                <div className="meal-detail-chips">
                  {(selectedMeal.tags || []).map((t) => (
                    <span key={t} className="detail-chip detail-chip--tag">
                      {t}
                    </span>
                  ))}
                  {(selectedMeal.allergens || []).map((a) => (
                    <span key={a} className="detail-chip detail-chip--allergen">
                      Allergène : {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="meal-detail-section">
              <h3>Avis ({(selectedMeal.reviews || []).length})</h3>
              <form className="review-form" onSubmit={handleSubmitReview}>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  aria-label="Note"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5 ★
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Laisser un avis..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
                <button type="submit" className="btn-review-submit">
                  Publier
                </button>
              </form>

              <ul className="reviews-list">
                {(selectedMeal.reviews || []).length === 0 ? (
                  <li className="review-empty">Aucun avis pour le moment.</li>
                ) : (
                  selectedMeal.reviews.map((r) => (
                    <li key={r.id} className="review-item">
                      <strong>
                        {r.author} · {r.rating}/5 ★
                      </strong>
                      <span>{r.date}</span>
                      <p>{r.text}</p>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="meal-detail-footer">
              <button
                type="button"
                className="btn-add-meal"
                onClick={() => navigate(`/plan?meal=${selectedMeal.id}`)}
              >
                <CalendarIcon size={15} />
                <span>Planifier ce repas</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <DeleteMealModal
        meal={mealToDelete}
        onConfirm={handleConfirmDelete}
        onCancel={() => setMealToDelete(null)}
      />
    </AppLayout>
  );
};

export default Meals;
