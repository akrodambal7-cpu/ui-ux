/**
 * AdminActivityLog.jsx — Journal d'activité Admin (TP5 Section 3)
 * Route: "/admin/activity"
 */
import { useState, useMemo } from 'react';
import AppLayout from '../components/AppLayout';
import { useMeals } from '../context/MealsContext';
import {
  ActivityIcon,
  FilterIcon,
  RefreshIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../assets/icons';
import '../styles/Admin.css';

const PAGE_SIZE = 5;

const AdminActivityLog = () => {
  const { activityLogs } = useMeals();

  const [actionFilter, setActionFilter] = useState('Tous');
  const [userFilter, setUserFilter] = useState('Tous');
  const [page, setPage] = useState(1);

  const uniqueUsers = useMemo(() => {
    const set = new Set(activityLogs.map((l) => l.user));
    return ['Tous', ...Array.from(set)];
  }, [activityLogs]);

  const filteredLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      const matchAction = actionFilter === 'Tous' || log.action === actionFilter;
      const matchUser = userFilter === 'Tous' || log.user === userFilter;
      return matchAction && matchUser;
    });
  }, [activityLogs, actionFilter, userFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleActionChange = (val) => {
    setActionFilter(val);
    setPage(1);
  };

  const handleUserChange = (val) => {
    setUserFilter(val);
    setPage(1);
  };

  const handleReset = () => {
    setActionFilter('Tous');
    setUserFilter('Tous');
    setPage(1);
  };

  const actionClass = (action) => {
    if (action === 'Création') return 'action-badge--create';
    if (action === 'Modification') return 'action-badge--update';
    return 'action-badge--delete';
  };

  return (
    <AppLayout canvasClass="app-canvas--warm">
      <div className="admin-main">
        <header className="admin-header">
          <div>
            <div className="admin-kicker">
              <ActivityIcon size={15} />
              <span>Audit &amp; Traçabilité · Admin</span>
            </div>
            <h1 className="admin-title">
              Journal <span>d&apos;activité</span>
            </h1>
          </div>
        </header>

        <section className="admin-panel" aria-label="Journal d'activité">
          <div className="admin-panel-head">
            <h2>{filteredLogs.length} action(s) enregistrée(s)</h2>

            <div className="activity-filters">
              <label className="activity-select-wrap">
                <FilterIcon size={14} />
                <span>Action :</span>
                <select
                  value={actionFilter}
                  onChange={(e) => handleActionChange(e.target.value)}
                  aria-label="Filtrer par type d'action"
                >
                  <option value="Tous">Tous</option>
                  <option value="Création">Création</option>
                  <option value="Modification">Modification</option>
                  <option value="Suppression">Suppression</option>
                </select>
              </label>

              <label className="activity-select-wrap">
                <span>Utilisateur :</span>
                <select
                  value={userFilter}
                  onChange={(e) => handleUserChange(e.target.value)}
                  aria-label="Filtrer par utilisateur"
                >
                  {uniqueUsers.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className="admin-btn-secondary"
                onClick={handleReset}
              >
                <RefreshIcon size={14} />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>

          {paginatedLogs.length === 0 ? (
            <div className="admin-empty-state">
              <p>Aucune action ne correspond aux filtres sélectionnés.</p>
              <button
                type="button"
                className="admin-btn-primary"
                onClick={handleReset}
              >
                Afficher tout le journal
              </button>
            </div>
          ) : (
            <>
              <div className="table-scroll-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Utilisateur</th>
                      <th>Type d&apos;action</th>
                      <th>Élément concerné</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{log.date}</td>
                        <td>
                          <strong>{log.user}</strong>
                        </td>
                        <td>
                          <span className={`action-badge ${actionClass(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td>{log.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <nav className="activity-pagination" aria-label="Pagination du journal">
                <button
                  type="button"
                  className="page-btn"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeftIcon size={15} />
                  <span>Précédent</span>
                </button>

                <div className="page-numbers">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`page-num-btn${safePage === num ? ' active' : ''}`}
                      onClick={() => setPage(num)}
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="page-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <span>Suivant</span>
                  <ChevronRightIcon size={15} />
                </button>
              </nav>
            </>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default AdminActivityLog;
