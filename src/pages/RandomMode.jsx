/**
 * RandomMode.jsx — W06 Mode aléatoire (TP5 Section 6.5 + repito.figcraft W06)
 * Route: "/random"
 */
import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { useMeals, WEEK_DAYS, EXTRA_AI_DISHES } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import {
  ShuffleIcon,
  RefreshIcon,
  LockIcon,
  UnlockIcon,
  CheckIcon,
  XIcon,
  CalendarIcon,
} from '../assets/icons';
import '../styles/MemberPages.css';

const pickCandidate = (pool, excludeIds = []) => {
  const filtered = pool.filter((m) => !excludeIds.includes(m.id));
  const list = filtered.length > 0 ? filtered : pool;
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
};

const RandomMode = () => {
  const navigate = useNavigate();
  const { meals, weekPlan, applyWeekPlan } = useMeals();
  const toast = useToast();

  const pool = useMemo(() => {
    const all = [...meals, ...EXTRA_AI_DISHES];
    const nonDesserts = all.filter((m) => m.category !== 'Dessert');
    return nonDesserts.length > 0 ? nonDesserts : all;
  }, [meals]);

  const emptySlots = useMemo(() => {
    const list = [];
    WEEK_DAYS.forEach((day) => {
      const s = weekPlan[day.id] || {};
      if (!s.lunch) list.push({ key: `${day.id}-lunch`, day, slot: 'lunch', label: `${day.short} ${day.num} · Déjeuner` });
      if (!s.dinner) list.push({ key: `${day.id}-dinner`, day, slot: 'dinner', label: `${day.short} ${day.num} · Dîner` });
    });
    return list;
  }, [weekPlan]);

  const buildInitialProposals = useCallback(() => {
    const obj = {};
    emptySlots.forEach((item, idx) => {
      const dish = pool[idx % pool.length] || pool[0];
      obj[item.key] = {
        meal: dish,
        status: idx === 0 ? 'accepted' : 'pending',
        locked: false,
      };
    });
    return obj;
  }, [emptySlots, pool]);

  const [proposals, setProposals] = useState(buildInitialProposals);

  const handleGenerateAll = () => {
    setProposals((prev) => {
      const next = { ...prev };
      emptySlots.forEach((item) => {
        const cur = next[item.key];
        if (cur?.locked) return;
        const choice = pickCandidate(pool, cur?.meal ? [cur.meal.id] : []);
        next[item.key] = {
          meal: choice,
          status: 'pending',
          locked: false,
        };
      });
      return next;
    });
    toast.info('Propositions régénérées (créneaux verrouillés conservés).');
  };

  const handleRegenerateOne = (key) => {
    setProposals((prev) => {
      const cur = prev[key];
      if (cur?.locked) {
        toast.warning('Déverrouillez ce créneau avant de le régénérer.');
        return prev;
      }
      const nextMeal = pickCandidate(pool, cur?.meal ? [cur.meal.id] : []);
      return {
        ...prev,
        [key]: { ...cur, meal: nextMeal, status: 'pending' },
      };
    });
  };

  const handleToggleLock = (key) => {
    setProposals((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      return { ...prev, [key]: { ...cur, locked: !cur.locked } };
    });
  };

  const handleSetStatus = (key, status) => {
    setProposals((prev) => ({
      ...prev,
      [key]: { ...prev[key], status },
    }));
  };

  const counts = useMemo(() => {
    const vals = Object.values(proposals);
    return {
      accepted: vals.filter((p) => p.status === 'accepted').length,
      pending: vals.filter((p) => p.status === 'pending').length,
      rejected: vals.filter((p) => p.status === 'rejected').length,
      locked: vals.filter((p) => p.locked).length,
    };
  }, [proposals]);

  const handleValidate = async () => {
    const toApply = emptySlots.filter(
      (item) => proposals[item.key]?.status === 'accepted' && proposals[item.key]?.meal
    );
    if (toApply.length === 0) {
      toast.warning('Acceptez au moins une proposition avant de valider.');
      return;
    }

    const nextPlan = { ...weekPlan };
    toApply.forEach((item) => {
      const meal = proposals[item.key].meal;
      const curDay = nextPlan[item.day.id] || { lunch: null, dinner: null };
      const coursesKey = item.slot === 'lunch' ? 'lunchCourses' : 'dinnerCourses';
      nextPlan[item.day.id] = {
        ...curDay,
        [item.slot]: meal.id,
        [coursesKey]: {
          entree: meal.category === 'Entrée' ? meal.id : null,
          plat: meal.category === 'Plat' ? meal.id : null,
          dessert: meal.category === 'Dessert' ? meal.id : null,
        },
      };
    });

    await applyWeekPlan(nextPlan);
    toast.success(`${toApply.length} proposition(s) ajoutée(s) au menu de la semaine !`);
    navigate('/calendar');
  };

  return (
    <AppLayout canvasClass="app-canvas--warm">
      <div className="member-page">
        <header className="member-head">
          <div>
            <span className="member-kicker">
              <ShuffleIcon size={14} />
              <span>Repas des 7 derniers jours exclus</span>
            </span>
            <h1 className="member-title">
              Mode <span>aléatoire</span>
            </h1>
            <p className="member-subtitle">
              {emptySlots.length > 0
                ? `Des idées pour vos ${emptySlots.length} créneaux vides cette semaine.`
                : 'Tous vos créneaux de la semaine sont déjà planifiés !'}
            </p>
          </div>

          <button
            type="button"
            className="btn-member-primary"
            onClick={handleGenerateAll}
            disabled={emptySlots.length === 0}
          >
            <ShuffleIcon size={16} />
            <span>Générer / Tout régénérer</span>
          </button>
        </header>

        {emptySlots.length === 0 ? (
          <div className="member-empty-card">
            <CalendarIcon size={32} />
            <h2>Semaine déjà complète</h2>
            <p>
              Aucun créneau vide à compléter. Consultez votre menu hebdomadaire pour modifier un créneau.
            </p>
            <button
              type="button"
              className="btn-member-primary"
              onClick={() => navigate('/calendar')}
            >
              Voir le menu de la semaine
            </button>
          </div>
        ) : (
          <div className="random-layout">
            <section className="random-list" aria-label="Propositions de repas">
              {emptySlots.map((item) => {
                const prop = proposals[item.key] || { meal: pool[0], status: 'pending', locked: false };
                const meal = prop.meal;
                return (
                  <article
                    key={item.key}
                    className={`random-slot-card status-${prop.status}`}
                  >
                    <div className="random-slot-top">
                      <span className="random-slot-when">{item.label}</span>
                      <div className="random-slot-badges">
                        {prop.locked && <span className="badge-pill badge-pill--lock">Verrouillé</span>}
                        <span className={`badge-pill badge-pill--${prop.status}`}>
                          {prop.status === 'accepted'
                            ? 'Accepté'
                            : prop.status === 'rejected'
                            ? 'Refusé'
                            : 'En attente'}
                        </span>
                      </div>
                    </div>

                    {meal && (
                      <div className="random-dish-row">
                        <img src={meal.image} alt={meal.name} className="random-dish-img" />
                        <div className="random-dish-info">
                          <strong>{meal.name}</strong>
                          <span>{meal.category} · ★ {meal.rating}</span>
                        </div>
                      </div>
                    )}

                    <div className="random-slot-actions">
                      <button
                        type="button"
                        className="btn-slot-act"
                        onClick={() => handleToggleLock(item.key)}
                        title={prop.locked ? 'Déverrouiller ce créneau' : 'Verrouiller ce créneau'}
                      >
                        {prop.locked ? <UnlockIcon size={15} /> : <LockIcon size={15} />}
                        <span>{prop.locked ? 'Déverrouiller' : 'Verrouiller'}</span>
                      </button>

                      <button
                        type="button"
                        className="btn-slot-act"
                        onClick={() => handleRegenerateOne(item.key)}
                      >
                        <RefreshIcon size={15} />
                        <span>Régénérer</span>
                      </button>

                      <button
                        type="button"
                        className={`btn-slot-act btn-slot-act--reject${prop.status === 'rejected' ? ' active' : ''}`}
                        onClick={() => handleSetStatus(item.key, 'rejected')}
                      >
                        <XIcon size={15} />
                        <span>Refuser</span>
                      </button>

                      <button
                        type="button"
                        className={`btn-slot-act btn-slot-act--accept${prop.status === 'accepted' ? ' active' : ''}`}
                        onClick={() => handleSetStatus(item.key, 'accepted')}
                      >
                        <CheckIcon size={14} />
                        <span>Accepter</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="random-summary-card" aria-label="Récapitulatif">
              <h2>Récapitulatif</h2>
              <p className="summary-hint">
                Rien n&apos;est enregistré avant la validation.
              </p>

              <div className="summary-stats">
                <div><span>Acceptées</span><strong>{counts.accepted}</strong></div>
                <div><span>En attente</span><strong>{counts.pending}</strong></div>
                <div><span>Refusées</span><strong>{counts.rejected}</strong></div>
                <div><span>Verrouillées</span><strong>{counts.locked}</strong></div>
              </div>

              <button
                type="button"
                className="btn-member-primary btn-full"
                onClick={handleValidate}
              >
                <CheckIcon size={16} />
                <span>Valider {counts.accepted} proposition(s)</span>
              </button>
            </aside>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default RandomMode;
