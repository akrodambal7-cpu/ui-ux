/**
 * WeeklyCalendar.jsx — Menu de la semaine (TP5 Section 6.1, 6.2, 6.5, 6.6, 6.7 & 7)
 * Route: "/calendar"
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import RandomMenuBanner from '../components/RandomMenuBanner';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import { generateRandomEmptySlots } from '../utils/randomMenuGenerator';
import {
  CalendarIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ShareIcon,
  PrinterIcon,
  ShuffleIcon,
  GridIcon,
} from '../assets/icons';
import stickerCalendar from '../assets/images/sticker-calendar.png';
import '../styles/WeeklyCalendar.css';

const COURSE_LABELS = [
  { key: 'entree', label: 'Entrée' },
  { key: 'plat', label: 'Plat' },
  { key: 'dessert', label: 'Dessert' },
];

const WeeklyCalendar = () => {
  const navigate = useNavigate();
  const {
    meals,
    weekPlan,
    getMealById,
    removePlannedMeal,
    applyWeekPlan,
  } = useMeals();
  const toast = useToast();

  const [viewMode, setViewMode] = useState('week');
  const [selectedDayId, setSelectedDayId] = useState('mer');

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
      toast.info('Tous les créneaux de la semaine sont déjà remplis.');
      return;
    }
    await applyWeekPlan(nextPlan);
    toast.success(`${filledCount} créneau(x) vide(s) généré(s) aléatoirement !`);
  };

  const handleRemoveSlot = async (day, slotKey, courseKey = null) => {
    await removePlannedMeal(day.id, slotKey, courseKey);
    toast.warning(
      `Retiré du ${day.fullLabel} (${slotKey === 'lunch' ? 'déjeuner' : 'dîner'}).`
    );
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/share/semaine-46`;
    try {
      await navigator.clipboard?.writeText(shareUrl);
      toast.success('Lien public de partage copié dans le presse-papiers !');
    } catch {
      toast.info(`Lien de partage : ${shareUrl}`);
    }
    navigate('/share/semaine-46');
  };

  const activeDay = WEEK_DAYS.find((d) => d.id === selectedDayId) || WEEK_DAYS[2];

  const renderSlotCourses = (day, slotKey, slotLabel, dayPlan) => {
    const primaryMeal = getMealById(dayPlan[slotKey]);
    const coursesObj =
      dayPlan[slotKey === 'lunch' ? 'lunchCourses' : 'dinnerCourses'] || {};

    const resolved = {
      entree: getMealById(coursesObj.entree),
      plat: getMealById(coursesObj.plat) || (primaryMeal?.category === 'Plat' ? primaryMeal : null) || (!coursesObj.plat && !coursesObj.entree && !coursesObj.dessert ? primaryMeal : null),
      dessert: getMealById(coursesObj.dessert),
    };

    const hasAny = Boolean(resolved.entree || resolved.plat || resolved.dessert);

    return (
      <div key={slotKey} className={`cal-slot${hasAny ? ' filled' : ' empty'}`}>
        <div className="cal-slot-top-row">
          <span className="cal-slot-label">{slotLabel}</span>
          <div className="cal-slot-actions no-print">
            <button
              type="button"
              className="cal-icon-btn"
              title="Ajouter / Modifier ce créneau"
              aria-label={`Modifier ${slotLabel} du ${day.fullLabel}`}
              onClick={() =>
                navigate(
                  `/plan?day=${day.id}&slot=${slotKey}${
                    primaryMeal ? `&meal=${primaryMeal.id}` : ''
                  }`
                )
              }
            >
              <PencilIcon size={13} />
            </button>
            {hasAny && (
              <button
                type="button"
                className="cal-icon-btn danger"
                title="Supprimer ce créneau"
                aria-label={`Supprimer ${slotLabel} du ${day.fullLabel}`}
                onClick={() => handleRemoveSlot(day, slotKey)}
              >
                <TrashIcon size={13} />
              </button>
            )}
          </div>
        </div>

        <div className="cal-courses-stack">
          {COURSE_LABELS.map(({ key: cKey, label: cLabel }) => {
            const cMeal = resolved[cKey];
            return (
              <div key={cKey} className="cal-course-row">
                <span className="cal-course-tag">{cLabel}</span>
                {cMeal ? (
                  <div className="cal-course-filled">
                    <img src={cMeal.image} alt={cMeal.name} />
                    <strong>{cMeal.name}</strong>
                    <button
                      type="button"
                      className="cal-course-del no-print"
                      title={`Retirer ${cLabel}`}
                      onClick={() => handleRemoveSlot(day, slotKey, cKey)}
                      aria-label={`Retirer ${cLabel} ${cMeal.name}`}
                    >
                      <TrashIcon size={11} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="cal-course-add no-print"
                    onClick={() =>
                      navigate(`/plan?day=${day.id}&slot=${slotKey}&course=${cKey}`)
                    }
                  >
                    <PlusIcon size={12} />
                    <span>Ajouter</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <AppLayout canvasClass="app-canvas--home">
      <div className="calendar-main">
        <div className="print-only-header">
          <h1>Repito — Menu de la semaine (9 – 15 novembre 2026)</h1>
          <p>{14 - emptyCount} / 14 créneaux planifiés</p>
        </div>

        <header className="calendar-header">
          <div>
            <h1 className="calendar-title">
              Menu de la <span>semaine</span>
            </h1>
            <p className="calendar-subtitle">
              9 – 15 nov. 2026 · {14 - emptyCount} / 14 créneaux planifiés
            </p>
          </div>

          <div className="calendar-header-right no-print">
            <img
              src={stickerCalendar}
              alt=""
              className="calendar-sticker"
              aria-hidden="true"
            />
            <div className="cal-view-switch" role="group" aria-label="Mode d'affichage">
              <button
                type="button"
                className={`cal-switch-btn${viewMode === 'week' ? ' active' : ''}`}
                onClick={() => setViewMode('week')}
              >
                <GridIcon size={14} />
                <span>Semaine</span>
              </button>
              <button
                type="button"
                className={`cal-switch-btn${viewMode === 'day' ? ' active' : ''}`}
                onClick={() => setViewMode('day')}
              >
                <CalendarIcon size={14} />
                <span>Vue jour</span>
              </button>
            </div>

            <button
              type="button"
              className="cal-action-pill"
              onClick={() => navigate('/random')}
            >
              <ShuffleIcon size={15} />
              <span>Mode aléatoire</span>
            </button>

            <button
              type="button"
              className="cal-action-pill"
              onClick={handleCopyShareLink}
            >
              <ShareIcon size={15} />
              <span>Partager</span>
            </button>

            <button
              type="button"
              className="cal-action-pill"
              onClick={() => window.print()}
            >
              <PrinterIcon size={15} />
              <span>Imprimer</span>
            </button>

            <button
              type="button"
              className="btn-go-plan"
              onClick={() => navigate('/plan')}
            >
              <PlusIcon size={16} />
              <span>Planifier</span>
            </button>
          </div>
        </header>

        <RandomMenuBanner
          emptyCount={emptyCount}
          onGenerate={handleGenerateRandom}
        />

        <div
          className={`mobile-day-picker no-print${
            viewMode === 'day' ? ' always-visible' : ''
          }`}
          role="tablist"
          aria-label="Sélectionner un jour"
        >
          {WEEK_DAYS.map((day) => (
            <button
              key={day.id}
              type="button"
              role="tab"
              aria-selected={selectedDayId === day.id}
              className={`day-pill-btn${selectedDayId === day.id ? ' active' : ''}`}
              onClick={() => setSelectedDayId(day.id)}
            >
              <span>{day.short}</span>
              <strong>{day.num}</strong>
            </button>
          ))}
        </div>

        {viewMode === 'day' ? (
          <section className="daily-detail-card" aria-label={`Menu du ${activeDay.long}`}>
            <div className="daily-detail-head">
              <div>
                <span className="cal-day-short">{activeDay.long}</span>
                <h2>{activeDay.num} novembre 2026</h2>
              </div>
              <button
                type="button"
                className="cal-action-pill no-print"
                onClick={() => setViewMode('week')}
              >
                Voir toute la semaine
              </button>
            </div>
            <div className="daily-slots-grid">
              {renderSlotCourses(activeDay, 'lunch', 'Déjeuner · 12:30', weekPlan[activeDay.id] || {})}
              {renderSlotCourses(activeDay, 'dinner', 'Dîner · 20:00', weekPlan[activeDay.id] || {})}
            </div>
          </section>
        ) : (
          <section className="calendar-grid" aria-label="Calendrier hebdomadaire">
            {WEEK_DAYS.map((day) => {
              const slots = weekPlan[day.id] || { lunch: null, dinner: null };
              const isToday = day.id === 'mer';
              const isSelectedMobile = day.id === selectedDayId;

              return (
                <article
                  key={day.id}
                  className={`cal-day-card${isToday ? ' today' : ''}${
                    isSelectedMobile ? ' mobile-active' : ''
                  }`}
                >
                  <div className="cal-day-head">
                    <div>
                      <span className="cal-day-short">{day.short}</span>
                      <h2 className="cal-day-num">{day.num} nov.</h2>
                    </div>
                    {isToday && <span className="cal-today-pill">Aujourd&apos;hui</span>}
                  </div>

                  {renderSlotCourses(day, 'lunch', 'Déjeuner · 12:30', slots)}
                  {renderSlotCourses(day, 'dinner', 'Dîner · 20:00', slots)}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </AppLayout>
  );
};

export default WeeklyCalendar;
