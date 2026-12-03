/**
 * WeeklyCalendar.jsx — SCRUM-21 ("Consulter le menu hebdomadaire en calendrier")
 * @author Aberrahmane (SCRUM-21 — Menu hebdomadaire en calendrier)
 * Route: "/calendar"
 * Integrates SCRUM-18 (modify/remove planned meal) and SCRUM-31 (random menu generator).
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RandomMenuBanner from '../components/RandomMenuBanner';
import { useAuth } from '../context/AuthContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { generateRandomEmptySlots } from '../utils/randomMenuGenerator';
import { CalendarIcon, PlusIcon, PencilIcon, TrashIcon } from '../assets/icons';
import stickerCalendar from '../assets/images/sticker-calendar.png';
import '../styles/WeeklyCalendar.css';

const WeeklyCalendar = () => {
  const navigate = useNavigate();
  const { profile, logout } = useAuth();
  const {
    meals,
    weekPlan,
    getMealById,
    removePlannedMeal,
    applyWeekPlan,
  } = useMeals();

  const [toast, setToast] = useState('');
  const username = profile?.displayName || 'Utilisateur';

  const emptyCount = WEEK_DAYS.reduce((total, day) => {
    const slots = weekPlan[day.id] || {};
    return total + (!slots.lunch ? 1 : 0) + (!slots.dinner ? 1 : 0);
  }, 0);

  const handleGenerateRandom = async () => {
    const { nextPlan, filledCount } = generateRandomEmptySlots(
      weekPlan,
      meals,
      WEEK_DAYS
    );
    if (filledCount === 0) {
      setToast('Tous les créneaux de la semaine sont déjà remplis.');
      return;
    }
    await applyWeekPlan(nextPlan);
    setToast(`${filledCount} créneau(x) vide(s) généré(s) aléatoirement ✓`);
  };

  const handleRemoveSlot = async (day, slotKey) => {
    await removePlannedMeal(day.id, slotKey);
    setToast(
      `Repas retiré du ${day.fullLabel} (${
        slotKey === 'lunch' ? 'déjeuner' : 'dîner'
      }).`
    );
  };

  return (
    <div className="calendar-page">
      <Navbar username={username} onLogout={logout} />

      <main className="calendar-main">
        {/* Header */}
        <header className="calendar-header">
          <div>
            <h1 className="calendar-title">
              Menu de la <span>semaine</span>
            </h1>
            <p className="calendar-subtitle">
              Vue calendrier complète · {14 - emptyCount} / 14 créneaux planifiés
            </p>
          </div>

          <div className="calendar-header-right">
            <img
              src={stickerCalendar}
              alt=""
              className="calendar-sticker"
              aria-hidden="true"
            />
            <button
              type="button"
              className="btn-go-plan"
              onClick={() => navigate('/plan')}
            >
              <CalendarIcon size={16} />
              <span>Planifier un repas</span>
            </button>
          </div>
        </header>

        {/* SCRUM-31 Random Menu Generator Banner */}
        <RandomMenuBanner
          emptyCount={emptyCount}
          onGenerate={handleGenerateRandom}
          feedback={toast}
        />

        {/* 7-Day Calendar Grid */}
        <section className="calendar-grid" aria-label="Calendrier hebdomadaire">
          {WEEK_DAYS.map((day) => {
            const slots = weekPlan[day.id] || { lunch: null, dinner: null };
            const lunchMeal = getMealById(slots.lunch);
            const dinnerMeal = getMealById(slots.dinner);
            const isToday = day.id === 'mer';

            return (
              <article
                key={day.id}
                className={`cal-day-card${isToday ? ' today' : ''}`}
              >
                <div className="cal-day-head">
                  <div>
                    <span className="cal-day-short">{day.short}</span>
                    <h2 className="cal-day-num">{day.num} nov.</h2>
                  </div>
                  {isToday && <span className="cal-today-pill">Aujourd&apos;hui</span>}
                </div>

                {/* Lunch & Dinner Slots */}
                {[
                  { key: 'lunch', label: 'Déjeuner · 12:30', meal: lunchMeal },
                  { key: 'dinner', label: 'Dîner · 20:00', meal: dinnerMeal },
                ].map(({ key, label, meal }) => (
                  <div
                    key={key}
                    className={`cal-slot${meal ? ' filled' : ' empty'}`}
                  >
                    <span className="cal-slot-label">{label}</span>

                    {meal ? (
                      <div className="cal-slot-body">
                        <div className="cal-slot-thumb">
                          <img src={meal.image} alt={meal.name} />
                        </div>
                        <div className="cal-slot-info">
                          <strong className="cal-slot-name">{meal.name}</strong>
                          <span className="cal-slot-cat">{meal.category}</span>
                        </div>
                        <div className="cal-slot-actions">
                          <button
                            type="button"
                            className="cal-icon-btn"
                            title="Modifier ce créneau"
                            aria-label={`Modifier ${label} du ${day.fullLabel}`}
                            onClick={() =>
                              navigate(
                                `/plan?day=${day.id}&slot=${key}&meal=${meal.id}`
                              )
                            }
                          >
                            <PencilIcon size={13} />
                          </button>
                          <button
                            type="button"
                            className="cal-icon-btn danger"
                            title="Retirer ce repas"
                            aria-label={`Retirer ${meal.name} du ${day.fullLabel}`}
                            onClick={() => handleRemoveSlot(day, key)}
                          >
                            <TrashIcon size={13} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="cal-slot-add"
                        onClick={() =>
                          navigate(`/plan?day=${day.id}&slot=${key}`)
                        }
                      >
                        <PlusIcon size={14} />
                        <span>Ajouter</span>
                      </button>
                    )}
                  </div>
                ))}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
};

export default WeeklyCalendar;
