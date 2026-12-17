export const generateRandomEmptySlots = (weekPlan, meals, weekDays) => {
  const nextPlan = { ...weekPlan };
  let filledCount = 0;

  for (const day of weekDays) {
    const dayPlan = { ...(weekPlan[day.id] || {}) };

    for (const slot of ['lunch', 'dinner']) {
      if (dayPlan[slot] || meals.length === 0) continue;

      const meal = meals[Math.floor(Math.random() * meals.length)];
      dayPlan[slot] = meal.id;
      filledCount += 1;
    }

    nextPlan[day.id] = dayPlan;
  }

  return { nextPlan, filledCount };
};
