/**
 * ShoppingList.jsx — Liste de courses regroupée (TP5 Section 6.3 + Backlog)
 * Route: "/shopping-list"
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import {
  ShoppingCartIcon,
  CheckIcon,
  PrinterIcon,
  RefreshIcon,
  UsersIcon,
} from '../assets/icons';
import '../styles/MemberPages.css';

const categorizeIngredient = (name) => {
  const lower = name.toLowerCase();
  if (/(carotte|courgette|tomate|poivron|navet|oignon|citron|coriandre|persil)/.test(lower)) {
    return 'Légumes & Herbes';
  }
  if (/(poulet|viande|bœuf|boeuf|thon)/.test(lower)) {
    return 'Viandes & Poissons';
  }
  if (/(semoule|frik|rechta|pâtes|pois chiches|dattes|olive)/.test(lower)) {
    return 'Épicerie & Féculents';
  }
  if (/(beurre|mozzarella|miel|amande|safran|hanout|fleur)/.test(lower)) {
    return 'Épices, Laitier & Sucré';
  }
  return 'Autres ingrédients';
};

const ShoppingList = () => {
  const navigate = useNavigate();
  const { weekPlan, getMealById } = useMeals();
  const toast = useToast();

  const [servings, setServings] = useState(4);
  const [checkedMap, setCheckedMap] = useState({});

  const groupedItems = useMemo(() => {
    const unique = new Map();

    WEEK_DAYS.forEach((day) => {
      const slotData = weekPlan[day.id] || {};
      const ids = [
        slotData.lunch,
        slotData.dinner,
        slotData.lunchCourses?.entree,
        slotData.lunchCourses?.plat,
        slotData.lunchCourses?.dessert,
        slotData.dinnerCourses?.entree,
        slotData.dinnerCourses?.plat,
        slotData.dinnerCourses?.dessert,
      ].filter(Boolean);

      ids.forEach((mealId) => {
        const meal = getMealById(mealId);
        (meal?.ingredients || []).forEach((ing) => {
          const key = ing.trim().toLowerCase();
          if (!unique.has(key)) {
            unique.set(key, {
              key,
              name: ing,
              group: categorizeIngredient(ing),
              meals: new Set([meal.name]),
            });
          } else {
            unique.get(key).meals.add(meal.name);
          }
        });
      });
    });

    const groups = {};
    unique.forEach((item) => {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push({
        ...item,
        mealsList: Array.from(item.meals),
      });
    });

    return Object.entries(groups);
  }, [weekPlan, getMealById]);

  const totalItems = useMemo(
    () => groupedItems.reduce((acc, [, items]) => acc + items.length, 0),
    [groupedItems]
  );

  const checkedCount = useMemo(
    () =>
      groupedItems.reduce(
        (acc, [, items]) => acc + items.filter((i) => checkedMap[i.key]).length,
        0
      ),
    [groupedItems, checkedMap]
  );

  const toggleItem = (key) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetChecks = () => {
    setCheckedMap({});
    toast.info('Cases réinitialisées.');
  };

  return (
    <AppLayout canvasClass="app-canvas--home">
      <div className="member-page">
        <header className="member-head">
          <div>
            <span className="member-kicker">
              <ShoppingCartIcon size={14} />
              <span>Générée depuis le menu de la semaine</span>
            </span>
            <h1 className="member-title">
              Liste de <span>courses</span>
            </h1>
            <p className="member-subtitle">
              {checkedCount} / {totalItems} articles cochés · Foyers de {servings} personnes
            </p>
          </div>

          <div className="shopping-head-actions no-print">
            <div className="servings-selector" role="group" aria-label="Nombre de personnes">
              <span className="servings-label">
                <UsersIcon size={15} />
                <span>Personnes :</span>
              </span>
              {[2, 4, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`servings-pill${servings === n ? ' active' : ''}`}
                  onClick={() => {
                    setServings(n);
                    toast.info(`Liste adaptée pour ${n} personnes.`);
                  }}
                >
                  {n}
                </button>
              ))}
            </div>

            <button type="button" className="btn-member-ghost" onClick={handleResetChecks}>
              <RefreshIcon size={15} />
              <span>Décocher</span>
            </button>

            <button
              type="button"
              className="btn-member-primary"
              onClick={() => window.print()}
            >
              <PrinterIcon size={15} />
              <span>Imprimer</span>
            </button>
          </div>
        </header>

        {totalItems === 0 ? (
          <div className="member-empty-card">
            <ShoppingCartIcon size={32} />
            <h2>Aucun ingrédient à acheter</h2>
            <p>Planifiez des repas dans votre semaine pour générer automatiquement la liste de courses.</p>
            <button
              type="button"
              className="btn-member-primary"
              onClick={() => navigate('/calendar')}
            >
              Aller au menu de la semaine
            </button>
          </div>
        ) : (
          <div className="shopping-groups-grid">
            {groupedItems.map(([groupName, items]) => (
              <section key={groupName} className="shopping-group-card">
                <div className="shopping-group-head">
                  <h2>{groupName}</h2>
                  <span>{items.length} article(s)</span>
                </div>

                <ul className="shopping-list">
                  {items.map((item) => {
                    const isChecked = Boolean(checkedMap[item.key]);
                    return (
                      <li key={item.key}>
                        <label className={`shopping-item${isChecked ? ' checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleItem(item.key)}
                            className="sr-only-input"
                          />
                          <span className={`shopping-checkbox${isChecked ? ' checked' : ''}`} aria-hidden="true">
                            {isChecked && <CheckIcon size={12} />}
                          </span>
                          <div className="shopping-item-text">
                            <strong>{item.name}</strong>
                            <small>
                              Pour {servings} pers. · {item.mealsList.join(', ')}
                            </small>
                          </div>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default ShoppingList;
