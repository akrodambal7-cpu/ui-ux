/**
 * MealHistory.jsx — TP5 §6.4 Historique des repas
 * Route: "/history" — nom du repas, dernière utilisation, nombre de fois servi.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMeals } from '../context/MealsContext';
import { MOCK_HISTORY } from '../data/mockData';
import { SearchIcon } from '../assets/icons';
import stickerQuestion from '../assets/images/sticker-question.png';
import '../styles/Menu.css';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const COLUMNS = [
  { key: 'name', label: 'Repas' },
  { key: 'lastUsed', label: 'Dernière utilisation' },
  { key: 'count', label: 'Nombre de fois servi' },
];

const MealHistory = () => {
  const { getMealById } = useMeals();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: 'lastUsed', dir: 'desc' });

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = MOCK_HISTORY.filter((r) => r.name.toLowerCase().includes(q));
    const sign = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = a[sort.key];
      const vb = b[sort.key];
      return (typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), 'fr')) * sign;
    });
  }, [search, sort]);

  const toggleSort = (key) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));

  return (
    <div className="tp-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title">
            Historique des <span>repas</span>
          </h1>
          <p className="tp-subtitle">Les repas servis ces dernières semaines.</p>
        </div>
      </header>

      <div className="tp-filters">
        <label className="tp-field">
          Rechercher
          <span className="search-field">
            <SearchIcon size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nom du repas…"
            />
          </span>
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          <img src={stickerQuestion} alt="" aria-hidden="true" />
          <h3>Aucun repas trouvé</h3>
          <p>Aucun repas de l&apos;historique ne correspond à « {search} ».</p>
          <button type="button" className="tp-btn" onClick={() => setSearch('')}>
            Effacer la recherche
          </button>
        </div>
      ) : (
        <div className="tp-table-wrap">
          <table className="tp-table">
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'
                    }
                  >
                    <button type="button" className="tp-sort-btn" onClick={() => toggleSort(c.key)}>
                      {c.label}
                      {sort.key === c.key && <span aria-hidden="true">{sort.dir === 'asc' ? '▲' : '▼'}</span>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const meal = getMealById(r.mealId);
                return (
                  <tr key={r.id}>
                    <td>
                      <span className="history-meal">
                        {meal && <img src={meal.image} alt="" />}
                        <strong>{r.name}</strong>
                      </span>
                    </td>
                    <td>{formatDate(r.lastUsed)}</td>
                    <td>
                      <span className="history-count">{r.count} fois</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="tp-subtitle" style={{ marginTop: 16 }}>
        Envie de nouveauté ? <Link to="/meals" className="text-link">Parcourir le catalogue</Link>
      </p>
    </div>
  );
};

export default MealHistory;
