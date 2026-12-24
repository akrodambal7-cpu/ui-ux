/**
 * ActivityLog.jsx — TP5 §3 Journal d'activité (Admin)
 * Route: "/admin/activity"
 * Tableau : date, utilisateur, type d'action, élément concerné.
 * Filtres par type et par utilisateur + pagination. Données fictives.
 */
import { useMemo, useState } from 'react';
import { MOCK_ACTIVITY_LOG, ACTION_TYPES, LOG_USER_OPTIONS } from '../data/mockData';
import { ChevronLeftIcon, ChevronRightIcon } from '../assets/icons';
import stickerQuestion from '../assets/images/sticker-question.png';

const PAGE_SIZE = 10;
const TYPE_LABEL = Object.fromEntries(ACTION_TYPES.map((t) => [t.key, t.label]));

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const ActivityLog = () => {
  const [type, setType] = useState('all');
  const [user, setUser] = useState('all');
  const [page, setPage] = useState(1);

  const rows = useMemo(
    () =>
      MOCK_ACTIVITY_LOG.filter(
        (r) => (type === 'all' || r.type === type) && (user === 'all' || r.user === user)
      ),
    [type, user]
  );

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = rows.length ? (current - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(current * PAGE_SIZE, rows.length);

  const resetFilters = () => {
    setType('all');
    setUser('all');
    setPage(1);
  };

  return (
    <div className="tp-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title">
            Journal <span>d&apos;activité</span>
          </h1>
          <p className="tp-subtitle">Toutes les actions effectuées dans l&apos;application.</p>
        </div>
      </header>

      <div className="tp-filters">
        <label className="tp-field">
          Type d&apos;action
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Toutes les actions</option>
            {ACTION_TYPES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="tp-field">
          Utilisateur
          <select
            value={user}
            onChange={(e) => {
              setUser(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Tous les utilisateurs</option>
            {LOG_USER_OPTIONS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>
        {(type !== 'all' || user !== 'all') && (
          <button type="button" className="tp-btn tp-btn--ghost" onClick={resetFilters}>
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          <img src={stickerQuestion} alt="" aria-hidden="true" />
          <h3>Aucune action trouvée</h3>
          <p>Aucune entrée du journal ne correspond à ces filtres.</p>
          <button type="button" className="tp-btn" onClick={resetFilters}>
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <>
          <div className="tp-table-wrap">
            <table className="tp-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Utilisateur</th>
                  <th scope="col">Type d&apos;action</th>
                  <th scope="col">Élément concerné</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(r.date)}</td>
                    <td>{r.user}</td>
                    <td>
                      <span className={`tp-badge tp-badge--${r.type}`}>{TYPE_LABEL[r.type]}</span>
                    </td>
                    <td>{r.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav className="tp-pagination" aria-label="Pagination du journal">
            <span>
              {from}–{to} sur {rows.length} actions
            </span>
            <div className="tp-pages">
              <button
                type="button"
                className="tp-page-btn"
                onClick={() => setPage(current - 1)}
                disabled={current === 1}
                aria-label="Page précédente"
              >
                <ChevronLeftIcon size={16} />
              </button>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`tp-page-btn${n === current ? ' active' : ''}`}
                  onClick={() => setPage(n)}
                  aria-current={n === current ? 'page' : undefined}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="tp-page-btn"
                onClick={() => setPage(current + 1)}
                disabled={current === pageCount}
                aria-label="Page suivante"
              >
                <ChevronRightIcon size={16} />
              </button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
};

export default ActivityLog;
