/**
 * randomMenuGenerator.js
 * @author Fatima (SCRUM-31 — Générer un menu aléatoire pour les créneaux vides)
 * Fills only empty lunch/dinner slots in the weekly plan without overwriting existing meals.
 */

export const generateRandomEmptySlots = (weekPlan, meals, weekDays) => {
  const pool = meals.filter((m) => m.category !== 'Dessert');
  const candidates = pool.length > 0 ? pool : meals;

  if (candidates.length === 0) {
    return { nextPlan: weekPlan, filledCount: 0 };
  }

  const nextPlan = {};
  let filledCount = 0;
  let lastPickedId = null;

  for (const day of weekDays) {
    const current = weekPlan[day.id] || { lunch: null, dinner: null };
    const updatedDay = { ...current };

    for (const slot of ['lunch', 'dinner']) {
      if (!updatedDay[slot]) {
        const filtered =
          candidates.length > 1
            ? candidates.filter((m) => m.id !== lastPickedId)
            : candidates;
        const choice = filtered[Math.floor(Math.random() * filtered.length)];
        updatedDay[slot] = choice.id;
        lastPickedId = choice.id;
        filledCount += 1;
      } else {
        lastPickedId = updatedDay[slot];
      }
    }

    nextPlan[day.id] = updatedDay;
  }

  return { nextPlan, filledCount };
};
