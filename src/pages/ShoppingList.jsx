/**
 * ShoppingList.jsx — TP5 §6.3 Liste de courses
 * Route: "/shopping" — articles groupés, case à cocher, sélecteur 2 / 4 / 6 personnes.
 * Quantités de base pour 2 personnes, multipliées selon le sélecteur.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { MOCK_SHOPPING_LIST } from '../data/mockData';
import { TrashIcon, RefreshIcon, CalendarIcon, UsersIcon } from '../assets/icons';
import stickerCheck from '../assets/images/sticker-check.png';
import '../styles/Menu.css';

const PEOPLE_OPTIONS = [2, 4, 6];

const formatQty = (qty, unit, factor) => {
  const v = qty * factor;
  if (unit === 'g' && v >= 1000) return `${(v / 1000).toLocaleString('fr-FR')} kg`;
  return `${v.toLocaleString('fr-FR')} ${unit}`;
};

const ShoppingList = () => {
  const toast = useToast();
  const [people, setPeople] = useState(4);
  const [groups, setGroups] = useState(MOCK_SHOPPING_LIST);
  const [checked, setChecked] = useState({});

  const factor = people / 2;
  const allItems = groups.flatMap((g) => g.items);
  const doneCount = allItems.filter((i) => checked[i.id]).length;

  const toggle = (id) => setChecked((c) => ({ ...c, [id]: !c[id] }));

  const removeChecked = () => {
    setGroups((gs) =>
      gs
        .map((g) => ({ ...g, items: g.items.filter((i) => !checked[i.id]) }))
        .filter((g) => g.items.length > 0)
    );
    toast.success(`${doneCount} article(s) retiré(s) de la liste.`);
    setChecked({});
  };

  const reset = () => {
    setGroups(MOCK_SHOPPING_LIST);
    setChecked({});
    toast.info('Liste de courses régénérée à partir du menu de la semaine.');
  };

  return (
    <div className="tp-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title">
            Liste de <span>courses</span>
          </h1>
          <p className="tp-subtitle">
            Générée depuis le menu de la semaine · {doneCount} / {allItems.length} articles cochés
          </p>
        </div>
        <div className="people-picker" role="radiogroup" aria-label="Nombre de personnes">
          <UsersIcon size={16} />
          {PEOPLE_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={people === n}
              className={`people-opt${people === n ? ' active' : ''}`}
              onClick={() => setPeople(n)}
            >
              {n} pers.
            </button>
          ))}
        </div>
      </header>

      {allItems.length === 0 ? (
        <div className="empty-state">
          <img src={stickerCheck} alt="" aria-hidden="true" />
          <h3>Votre liste est vide</h3>
          <p>Tous les articles ont été achetés. Régénérez la liste à partir de votre menu.</p>
          <button type="button" className="tp-btn tp-btn--primary" onClick={reset}>
            <RefreshIcon size={16} /> Régénérer la liste
          </button>
        </div>
      ) : (
        <>
          <div className="shop-progress" aria-hidden="true">
            <span style={{ width: `${(doneCount / allItems.length) * 100}%` }} />
          </div>

          <div className="shop-grid">
            {groups.map((g) => (
              <section key={g.group} className="tp-card shop-group">
                <h2>
                  {g.group} <span>{g.items.length}</span>
                </h2>
                <ul>
                  {g.items.map((item) => (
                    <li key={item.id}>
                      <label className={`shop-item${checked[item.id] ? ' done' : ''}`}>
                        <input
                          type="checkbox"
                          checked={!!checked[item.id]}
                          onChange={() => toggle(item.id)}
                        />
                        <span className="shop-name">{item.name}</span>
                        <span className="shop-qty">{formatQty(item.qty, item.unit, factor)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="tp-actions shop-footer">
            <Link to="/calendar" className="tp-btn tp-btn--ghost">
              <CalendarIcon size={16} /> Voir le menu
            </Link>
            <button
              type="button"
              className="tp-btn tp-btn--danger"
              onClick={removeChecked}
              disabled={doneCount === 0}
            >
              <TrashIcon size={16} /> Retirer les articles cochés
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ShoppingList;
