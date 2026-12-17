/**
 * WeeklyCalendar.jsx — TP5 §6.1 Grille du menu de la semaine
 * @author Aberrahmane (SCRUM-21) — refonte TP5
 * Route: "/calendar"
 * 7 jours × (déjeuner, dîner) × (entrée, plat, dessert), boutons Ajouter / Modifier / Supprimer.
 * Données fictives (MOCK_WEEK_MENU) : la persistance sera branchée au TP6.
 * Sur téléphone : consultation jour par jour au lieu des 7 colonnes.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CourseList from '../components/CourseList';
import { useToast } from '../context/ToastContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { MOCK_WEEK_MENU, SLOTS, COURSES, SHARE_ID } from '../data/mockData';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ShuffleIcon,
  PrinterIcon,
  ShareIcon,
  ChevronRightIcon,
} from '../assets/icons';
import '../styles/Menu.css';

const TODAY = 'mer';

const WeeklyCalendar = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { getMealById } = useMeals();
  const [menu, setMenu] = useState(MOCK_WEEK_MENU);
  const [mobileDay, setMobileDay] = useState(TODAY);

  const total = WEEK_DAYS.length * SLOTS.length * COURSES.length;
  const filled = WEEK_DAYS.reduce(
    (acc, d) =>
      acc +
      SLOTS.reduce(
        (a, s) => a + COURSES.filter((c) => menu[d.id]?.[s.key]?.[c.key]).length,
        0
      ),
    0
  );

  const courseLabel = (k) => COURSES.find((c) => c.key === k).label.toLowerCase();
  const slotLabel = (k) => SLOTS.find((s) => s.key === k).label.toLowerCase();

  const goPlan = (day, slotKey) => navigate(`/plan?day=${day.id}&slot=${slotKey}`);

  const handleDelete = (day, slotKey, courseKey) => {
    const meal = getMealById(menu[day.id][slotKey][courseKey]);
    setMenu((m) => ({
      ...m,
      [day.id]: { ...m[day.id], [slotKey]: { ...m[day.id][slotKey], [courseKey]: null } },
    }));
    toast.success(`${meal?.name || 'Repas'} retiré (${courseLabel(courseKey)}, ${slotLabel(slotKey)} du ${day.fullLabel}).`);
  };

  const copyShareLink = async () => {
    const url = `${window.location.origin}/share/${SHARE_ID}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Lien de partage copié dans le presse-papiers.');
    } catch {
      toast.info(`Lien de partage : ${url}`);
    }
  };

  return (
    <div className="tp-page menu-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title">
            Menu de la <span>semaine</span>
          </h1>
          <p className="tp-subtitle">
            Semaine du 9 au 15 novembre · {filled} / {total} plats planifiés
          </p>
        </div>
        <div className="tp-actions">
          <button type="button" className="tp-btn tp-btn--ghost" onClick={copyShareLink}>
            <ShareIcon size={16} /> Partager
          </button>
          <Link to="/calendar/print" className="tp-btn tp-btn--ghost">
            <PrinterIcon size={16} /> Imprimer
          </Link>
          <Link to="/calendar/random" className="tp-btn tp-btn--primary">
            <ShuffleIcon size={16} /> Mode aléatoire
          </Link>
        </div>
      </header>

      {/* Sélecteur de jour (téléphone uniquement) */}
      <div className="day-tabs" role="tablist" aria-label="Choisir un jour">
        {WEEK_DAYS.map((d) => (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={mobileDay === d.id}
            className={`day-tab${mobileDay === d.id ? ' active' : ''}`}
            onClick={() => setMobileDay(d.id)}
          >
            <span>{d.short}</span>
            <strong>{d.num}</strong>
          </button>
        ))}
      </div>

      <section className="week-grid" aria-label="Menu de la semaine">
        {WEEK_DAYS.map((day) => (
          <article
            key={day.id}
            className={`week-day${day.id === TODAY ? ' today' : ''}${
              mobileDay === day.id ? ' mobile-active' : ''
            }`}
          >
            <header className="week-day-head">
              <div>
                <span className="week-day-short">{day.short}</span>
                <strong className="week-day-num">{day.num} nov.</strong>
              </div>
              <Link
                to={`/calendar/${day.id}`}
                className="week-day-link"
                aria-label={`Voir le détail du ${day.fullLabel}`}
              >
                Détail <ChevronRightIcon size={14} />
              </Link>
            </header>

            {SLOTS.map((slot) => (
              <div key={slot.key} className="week-slot">
                <div className="week-slot-head">
                  <span>
                    {slot.label} · {slot.time}
                  </span>
                  <button
                    type="button"
                    className="tp-icon-btn sm no-print"
                    title={`Ajouter au ${slot.label.toLowerCase()}`}
                    aria-label={`Ajouter un repas au ${slot.label.toLowerCase()} du ${day.fullLabel}`}
                    onClick={() => goPlan(day, slot.key)}
                  >
                    <PlusIcon size={14} />
                  </button>
                </div>
                <CourseList
                  slot={menu[day.id]?.[slot.key]}
                  renderEmpty={() => (
                    <button type="button" className="course-add" onClick={() => goPlan(day, slot.key)}>
                      <PlusIcon size={12} /> Ajouter
                    </button>
                  )}
                  renderActions={(courseKey, meal) =>
                    meal && (
                      <>
                        <button
                          type="button"
                          className="tp-icon-btn sm"
                          title="Modifier"
                          aria-label={`Modifier ${meal.name}`}
                          onClick={() => navigate(`/plan?day=${day.id}&slot=${slot.key}&meal=${meal.id}`)}
                        >
                          <PencilIcon size={13} />
                        </button>
                        <button
                          type="button"
                          className="tp-icon-btn sm danger"
                          title="Supprimer"
                          aria-label={`Supprimer ${meal.name}`}
                          onClick={() => handleDelete(day, slot.key, courseKey)}
                        >
                          <TrashIcon size={13} />
                        </button>
                      </>
                    )
                  }
                />
              </div>
            ))}
          </article>
        ))}
      </section>
    </div>
  );
};

export default WeeklyCalendar;
