/**
 * RandomMenu.jsx — TP5 §6.5 Mode aléatoire
 * Route: "/calendar/random"
 * Actions : Générer (tous les créneaux non verrouillés), Régénérer un créneau,
 * Verrouiller / déverrouiller un créneau. Résultat local (données fictives).
 */
import { useMemo, useState } from 'react';
import CourseList from '../components/CourseList';
import { useToast } from '../context/ToastContext';
import { useMeals, WEEK_DAYS, EXTRA_AI_DISHES } from '../context/MealsContext';
import { MOCK_WEEK_MENU, SLOTS } from '../data/mockData';
import { ShuffleIcon, RefreshIcon, LockIcon, UnlockIcon, CheckIcon } from '../assets/icons';
import '../styles/Menu.css';

const pick = (list) => (list.length ? list[Math.floor(Math.random() * list.length)].id : null);

const RandomMenu = () => {
  const toast = useToast();
  const { meals } = useMeals();
  const [menu, setMenu] = useState(MOCK_WEEK_MENU);
  const [locked, setLocked] = useState({}); // { 'lun-lunch': true }

  const pool = useMemo(() => {
    const all = [...meals, ...EXTRA_AI_DISHES.filter((e) => !meals.some((m) => m.id === e.id))];
    return {
      entree: all.filter((m) => m.category === 'Entrée'),
      plat: all.filter((m) => m.category === 'Plat'),
      dessert: all.filter((m) => m.category === 'Dessert'),
    };
  }, [meals]);

  const randomSlot = () => ({
    entree: pick(pool.entree),
    plat: pick(pool.plat),
    dessert: pick(pool.dessert),
  });

  const lockedCount = Object.values(locked).filter(Boolean).length;

  const generateAll = () => {
    setMenu((m) => {
      const next = { ...m };
      WEEK_DAYS.forEach((d) => {
        next[d.id] = { ...m[d.id] };
        SLOTS.forEach((s) => {
          if (!locked[`${d.id}-${s.key}`]) next[d.id][s.key] = randomSlot();
        });
      });
      return next;
    });
    toast.success(
      `Menu généré : ${14 - lockedCount} créneau(x) renouvelé(s)${
        lockedCount ? `, ${lockedCount} verrouillé(s) conservé(s)` : ''
      }.`
    );
  };

  const regenerate = (day, slot) => {
    setMenu((m) => ({ ...m, [day.id]: { ...m[day.id], [slot.key]: randomSlot() } }));
    toast.info(`${slot.label} du ${day.fullLabel} régénéré.`);
  };

  const toggleLock = (day, slot) => {
    const k = `${day.id}-${slot.key}`;
    const nowLocked = !locked[k];
    setLocked((l) => ({ ...l, [k]: nowLocked }));
    toast.info(`${slot.label} du ${day.fullLabel} ${nowLocked ? 'verrouillé' : 'déverrouillé'}.`);
  };

  return (
    <div className="tp-page menu-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title">
            Mode <span>aléatoire</span>
          </h1>
          <p className="tp-subtitle">
            Générez un menu complet. Verrouillez les créneaux à garder : ils ne seront pas modifiés.
          </p>
        </div>
        <div className="tp-actions">
          <button
            type="button"
            className="tp-btn tp-btn--ghost"
            onClick={() => toast.success('Menu enregistré pour la semaine (simulation TP5).')}
          >
            <CheckIcon size={14} /> Valider ce menu
          </button>
          <button
            type="button"
            className="tp-btn tp-btn--primary"
            onClick={generateAll}
            disabled={lockedCount === 14}
          >
            <ShuffleIcon size={16} /> Générer
          </button>
        </div>
      </header>

      <p className="random-status">
        <LockIcon size={14} /> {lockedCount} / 14 créneaux verrouillés
      </p>

      <section className="random-grid">
        {WEEK_DAYS.map((day) => (
          <article key={day.id} className="tp-card random-day">
            <h2 className="random-day-title">{day.fullLabel}</h2>
            {SLOTS.map((slot) => {
              const isLocked = !!locked[`${day.id}-${slot.key}`];
              return (
                <div key={slot.key} className={`random-slot${isLocked ? ' locked' : ''}`}>
                  <div className="random-slot-head">
                    <span>{slot.label}</span>
                    <div className="random-slot-actions">
                      <button
                        type="button"
                        className="tp-icon-btn sm"
                        onClick={() => regenerate(day, slot)}
                        disabled={isLocked}
                        title="Régénérer ce créneau"
                        aria-label={`Régénérer le ${slot.label.toLowerCase()} du ${day.fullLabel}`}
                      >
                        <RefreshIcon size={14} />
                      </button>
                      <button
                        type="button"
                        className={`tp-icon-btn sm${isLocked ? ' active' : ''}`}
                        onClick={() => toggleLock(day, slot)}
                        aria-pressed={isLocked}
                        title={isLocked ? 'Déverrouiller' : 'Verrouiller'}
                        aria-label={`${isLocked ? 'Déverrouiller' : 'Verrouiller'} le ${slot.label.toLowerCase()} du ${day.fullLabel}`}
                      >
                        {isLocked ? <LockIcon size={14} /> : <UnlockIcon size={14} />}
                      </button>
                    </div>
                  </div>
                  <CourseList slot={menu[day.id]?.[slot.key]} />
                </div>
              );
            })}
          </article>
        ))}
      </section>
    </div>
  );
};

export default RandomMenu;
