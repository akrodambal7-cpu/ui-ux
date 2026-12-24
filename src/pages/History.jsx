/**
 * History.jsx — W07 Historique des repas (TP5 Section 6.4 + repito.figcraft W07)
 * Route: "/history"
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { useMeals } from '../context/MealsContext';
import { ClockIcon, SearchIcon, RefreshIcon } from '../assets/icons';
import '../styles/MemberPages.css';

const History = () => {
  const navigate = useNavigate();
  const { meals } = useMeals();

  const [query, setQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = useMemo(() => {
    return meals
      .filter((m) => {
        const matchName = m.name.toLowerCase().includes(query.trim().toLowerCase());
        const d = m.lastServed || '';
        const matchFrom = !dateFrom || (d && d >= dateFrom);
        const matchTo = !dateTo || (d && d <= dateTo);
        return matchName && matchFrom && matchTo;
      })
      .sort((a, b) => (b.lastServed || '').localeCompare(a.lastServed || ''));
  }, [meals, query, dateFrom, dateTo]);

  const totalServings = useMemo(
    () => meals.reduce((sum, m) => sum + (m.servedCount || 0), 0),
    [meals]
  );

  const resetFilters = () => {
    setQuery('');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <AppLayout canvasClass="app-canvas--home">
      <div className="member-page">
        <header className="member-head">
          <div>
            <span className="member-kicker">
              <ClockIcon size={14} />
              <span>{totalServings} repas servis enregistrés</span>
            </span>
            <h1 className="member-title">
              Historique des <span>repas</span>
            </h1>
            <p className="member-subtitle">
              Suivez la dernière utilisation et la fréquence de chaque plat pour éviter les répétitions.
            </p>
          </div>
        </header>

        <section className="member-filter-bar" aria-label="Filtres historique">
          <div className="member-search-box">
            <SearchIcon size={17} />
            <input
              type="search"
              placeholder="Rechercher un repas..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <label className="date-filter-field">
            <span>Du</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </label>

          <label className="date-filter-field">
            <span>Au</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </label>

          <button type="button" className="btn-member-ghost" onClick={resetFilters}>
            <RefreshIcon size={15} />
            <span>Réinitialiser</span>
          </button>
        </section>

        {filtered.length === 0 ? (
          <div className="member-empty-card">
            <ClockIcon size={32} />
            <h2>Aucun résultat pour cette période</h2>
            <p>Élargissez la période ou modifiez la recherche pour voir plus de repas.</p>
            <button type="button" className="btn-member-primary" onClick={resetFilters}>
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <section className="member-panel">
            <div className="member-panel-head">
              <h2>{filtered.length} résultat(s) · triés par date</h2>
            </div>

            <div className="table-scroll-wrap">
              <table className="member-table">
                <thead>
                  <tr>
                    <th>Nom du repas</th>
                    <th>Catégorie</th>
                    <th>Dernière utilisation</th>
                    <th>Nombre de fois servi</th>
                    <th>Note</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <div className="table-meal-cell">
                          <img src={m.image} alt={m.name} />
                          <strong>{m.name}</strong>
                        </div>
                      </td>
                      <td>
                        <span className="cat-pill">{m.category}</span>
                      </td>
                      <td>{m.lastServed || '—'}</td>
                      <td>
                        <strong>{m.servedCount ?? 0} fois</strong>
                      </td>
                      <td>★ {m.rating}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-table-action"
                          onClick={() => navigate(`/plan?meal=${m.id}`)}
                        >
                          Planifier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
};

export default History;
