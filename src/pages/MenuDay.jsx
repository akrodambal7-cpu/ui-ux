/**
 * MenuDay.jsx — TP5 §6.2 Vue quotidienne
 * Route: "/calendar/:dayId" — détail du déjeuner et du dîner d'une journée.
 */
import { Link, Navigate, useParams } from 'react-router-dom';
import CourseList from '../components/CourseList';
import { WEEK_DAYS } from '../context/MealsContext';
import { MOCK_WEEK_MENU, SLOTS } from '../data/mockData';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '../assets/icons';
import '../styles/Menu.css';

const MenuDay = () => {
  const { dayId } = useParams();
  const index = WEEK_DAYS.findIndex((d) => d.id === dayId);
  if (index === -1) return <Navigate to="/calendar" replace />;

  const day = WEEK_DAYS[index];
  const prev = WEEK_DAYS[index - 1];
  const next = WEEK_DAYS[index + 1];
  const dayMenu = MOCK_WEEK_MENU[day.id] || {};

  return (
    <div className="tp-page menu-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title" style={{ textTransform: 'capitalize' }}>
            {day.fullLabel} <span>novembre</span>
          </h1>
          <p className="tp-subtitle">Menu prévu pour le déjeuner et le dîner.</p>
        </div>
        <div className="tp-actions">
          {prev ? (
            <Link to={`/calendar/${prev.id}`} className="tp-btn tp-btn--ghost">
              <ChevronLeftIcon size={16} /> {prev.short}
            </Link>
          ) : (
            <button type="button" className="tp-btn tp-btn--ghost" disabled>
              <ChevronLeftIcon size={16} /> Précédent
            </button>
          )}
          {next ? (
            <Link to={`/calendar/${next.id}`} className="tp-btn tp-btn--ghost">
              {next.short} <ChevronRightIcon size={16} />
            </Link>
          ) : (
            <button type="button" className="tp-btn tp-btn--ghost" disabled>
              Suivant <ChevronRightIcon size={16} />
            </button>
          )}
        </div>
      </header>

      <div className="day-detail-grid">
        {SLOTS.map((slot) => {
          const content = dayMenu[slot.key] || {};
          const isEmpty = !Object.values(content).some(Boolean);
          return (
            <section key={slot.key} className="tp-card day-detail-card">
              <h2 className="day-detail-title">
                {slot.label} <span>{slot.time}</span>
              </h2>
              {isEmpty ? (
                <div className="empty-state compact">
                  <h3>Aucun repas prévu</h3>
                  <p>Ce créneau est encore vide.</p>
                  <Link to={`/plan?day=${day.id}&slot=${slot.key}`} className="tp-btn tp-btn--primary">
                    <PlusIcon size={16} /> Planifier un repas
                  </Link>
                </div>
              ) : (
                <CourseList slot={content} size="lg" />
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default MenuDay;
