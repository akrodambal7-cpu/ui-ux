/**
 * MealsContext.jsx
 * @author Aberrahmane (SCRUM-17, SCRUM-21 — Catalogue, Calendrier & Sync Firestore)
 * Shared React Context synced with Cloud Firestore (collections "meals" and "plans/week")
 * with instant local state fallback.
 */
import { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import couscousImg from '../assets/images/couscous.png';
import chorbaImg from '../assets/images/chorba.png';
import makroudImg from '../assets/images/makroud.png';
import rechtaImg from '../assets/images/rechta.png';
import tajineImg from '../assets/images/tajine.png';
import mechouiaImg from '../assets/images/mechouia.png';
import taminaImg from '../assets/images/tamina.png';
import mtewemImg from '../assets/images/mtewem.png';
import lasagnesImg from '../assets/images/lasagnes.png';

const MealsContext = createContext(null);

const IMAGE_MAP = {
  couscous: couscousImg,
  chorba: chorbaImg,
  makroud: makroudImg,
  rechta: rechtaImg,
  tajine: tajineImg,
  mechouia: mechouiaImg,
  tamina: taminaImg,
  mtewem: mtewemImg,
  lasagnes: lasagnesImg,
};

export const INITIAL_MEALS = [
  {
    id: 'couscous',
    name: 'Couscous aux légumes',
    category: 'Plat',
    subtitle: 'Classique du vendredi',
    description:
      'Semoule fine cuite à la vapeur accompagnée de pois chiches, carottes, courgettes et navets.',
    ingredients: ['Semoule', 'Pois chiches', 'Carottes', 'Courgettes'],
    imageKey: 'couscous',
    image: couscousImg,
    rating: 4.8,
    updatedAt: '3 novembre',
  },
  {
    id: 'chorba',
    name: 'Chorba frik',
    category: 'Entrée',
    subtitle: 'Léger et chaud',
    description:
      'Soupe traditionnelle parfumée au blé vert concassé, coriandre fraîche et citron.',
    ingredients: ['Frik', 'Tomates', 'Pois chiches', 'Coriandre'],
    imageKey: 'chorba',
    image: chorbaImg,
    rating: 4.7,
    updatedAt: '1 novembre',
  },
  {
    id: 'makrout',
    name: 'Makrout',
    category: 'Dessert',
    subtitle: 'Fondant au miel',
    description:
      'Losanges de semoule fourrés à la pâte de dattes, dorés et trempés dans le miel.',
    ingredients: ['Semoule', 'Dattes', 'Miel', "Fleur d'oranger"],
    imageKey: 'makroud',
    image: makroudImg,
    rating: 4.9,
    updatedAt: '29 octobre',
  },
  {
    id: 'rechta',
    name: 'Rechta',
    category: 'Plat',
    subtitle: 'Parfumée à la cannelle',
    description:
      'Nouilles artisanales cuites à la vapeur avec poulet fermier, pois chiches et navets.',
    ingredients: ['Rechta', 'Poulet', 'Navets', 'Pois chiches'],
    imageKey: 'rechta',
    image: rechtaImg,
    rating: 4.6,
    updatedAt: '4 novembre',
  },
  {
    id: 'tajine',
    name: 'Tajine zitoun',
    category: 'Plat',
    subtitle: 'Mijoté aux olives',
    description:
      'Poulet mijoté aux olives vertes et citron confit, sauce blanche au safran.',
    ingredients: ['Poulet', 'Olives vertes', 'Citron confit', 'Safran'],
    imageKey: 'tajine',
    image: tajineImg,
    rating: 4.5,
    updatedAt: '2 novembre',
  },
  {
    id: 'mechouia',
    name: 'Salade méchouia',
    category: 'Entrée',
    subtitle: 'Prête en 20 min',
    description:
      'Salade fraîche de poivrons et tomates grillés, garnie d’olives, thon et œufs durs.',
    ingredients: ['Poivrons grillés', 'Tomates', 'Thon', 'Olives'],
    imageKey: 'mechouia',
    image: mechouiaImg,
    rating: 4.6,
    updatedAt: '5 novembre',
  },
  {
    id: 'tamina',
    name: 'Tamina',
    category: 'Dessert',
    subtitle: 'Douceur traditionnelle',
    description:
      'Semoule torréfiée liée au beurre fondu et miel, décorée d’amandes et de cannelle.',
    ingredients: ['Semoule fine', 'Beurre', 'Miel', 'Amandes'],
    imageKey: 'tamina',
    image: taminaImg,
    rating: 4.8,
    updatedAt: '30 octobre',
  },
  {
    id: 'mtewem',
    name: 'Mtewem',
    category: 'Plat',
    subtitle: 'Adoré par la famille',
    description:
      'Boulettes de viande tendres mijotées à l’ail, amandes grillées et pois chiches.',
    ingredients: ['Viande hachée', 'Ail', 'Pois chiches', 'Amandes'],
    imageKey: 'mtewem',
    image: mtewemImg,
    rating: 4.7,
    updatedAt: '6 novembre',
  },
];

export const EXTRA_AI_DISHES = [
  {
    id: 'lasagnes',
    name: 'Lasagnes',
    category: 'Plat',
    subtitle: 'Gratinées au four',
    description:
      'Couches de pâtes fraîches, sauce bolognaise maison, béchamel onctueuse et fromage gratiné.',
    ingredients: ['Pâtes lasagnes', 'Bœuf haché', 'Tomates', 'Mozzarella'],
    imageKey: 'lasagnes',
    image: lasagnesImg,
    rating: 4.6,
    updatedAt: '7 novembre',
  },
];

export const WEEK_DAYS = [
  { id: 'lun', short: 'Lun', num: 9, fullLabel: 'lundi 9' },
  { id: 'mar', short: 'Mar', num: 10, fullLabel: 'mardi 10' },
  { id: 'mer', short: 'Mer', num: 11, fullLabel: 'mercredi 11' },
  { id: 'jeu', short: 'Jeu', num: 12, fullLabel: 'jeudi 12' },
  { id: 'ven', short: 'Ven', num: 13, fullLabel: 'vendredi 13' },
  { id: 'sam', short: 'Sam', num: 14, fullLabel: 'samedi 14' },
  { id: 'dim', short: 'Dim', num: 15, fullLabel: 'dimanche 15' },
];

export const INITIAL_PLAN = {
  lun: { lunch: 'rechta', dinner: 'chorba' },
  mar: { lunch: 'tajine', dinner: 'rechta' },
  mer: { lunch: 'couscous', dinner: null },
  jeu: { lunch: 'mtewem', dinner: null },
  ven: { lunch: 'lasagnes', dinner: 'chorba' },
  sam: { lunch: 'couscous', dinner: 'lasagnes' },
  dim: { lunch: 'tajine', dinner: null },
};

const hydrateMeal = (data) => ({
  ...data,
  image: data.customImage || IMAGE_MAP[data.imageKey] || couscousImg,
});

const serializeMealForFirestore = (meal) => {
  const { image, ...rest } = meal;
  return {
    ...rest,
    customImage: image && image.startsWith('data:') ? image : rest.customImage || null,
  };
};

export const MealsProvider = ({ children }) => {
  const [meals, setMeals] = useState(INITIAL_MEALS);
  const [weekPlan, setWeekPlan] = useState(INITIAL_PLAN);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    let active = true;

    const seedAndSubscribe = async () => {
      try {
        const mealsSnap = await getDocs(collection(db, 'meals'));
        if (mealsSnap.empty) {
          await Promise.all(
            INITIAL_MEALS.map((m) =>
              setDoc(doc(db, 'meals', m.id), serializeMealForFirestore(m))
            )
          );
        }

        const planRef = doc(db, 'plans', 'week');
        const planSnap = await getDoc(planRef);
        if (!planSnap.exists()) {
          await setDoc(planRef, INITIAL_PLAN);
        }
        if (active) setSynced(true);
      } catch (err) {
        console.error('Firestore initial seed error:', err);
      }
    };

    seedAndSubscribe();

    const unsubMeals = onSnapshot(
      collection(db, 'meals'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map((d) =>
            hydrateMeal({ id: d.id, ...d.data() })
          );
          setMeals(list);
        }
      },
      (err) => console.error('Firestore meals snapshot error:', err)
    );

    const unsubPlan = onSnapshot(
      doc(db, 'plans', 'week'),
      (snap) => {
        if (snap.exists()) {
          setWeekPlan(snap.data());
        }
      },
      (err) => console.error('Firestore plan snapshot error:', err)
    );

    return () => {
      active = false;
      unsubMeals();
      unsubPlan();
    };
  }, []);

  const getMealById = (id) => {
    if (!id) return null;
    return (
      meals.find((m) => m.id === id) ||
      EXTRA_AI_DISHES.find((m) => m.id === id) ||
      null
    );
  };

  const addMeal = async (mealData) => {
    const id = `meal-${Date.now()}`;
    const newMeal = {
      ...mealData,
      id,
      rating: 4.5,
      updatedAt: "aujourd'hui",
      imageKey: 'couscous',
      customImage:
        mealData.image && mealData.image.startsWith('data:')
          ? mealData.image
          : null,
      image: mealData.image || couscousImg,
    };
    setMeals((prev) => [newMeal, ...prev]);
    try {
      await setDoc(doc(db, 'meals', id), serializeMealForFirestore(newMeal));
    } catch (err) {
      console.error('Firestore addMeal error:', err);
    }
    return newMeal;
  };

  const updateMeal = async (id, updates) => {
    const existing = meals.find((m) => m.id === id);
    const merged = {
      ...(existing || {}),
      ...updates,
      updatedAt: "aujourd'hui",
      customImage:
        updates.image && updates.image.startsWith('data:')
          ? updates.image
          : existing?.customImage || null,
    };
    setMeals((prev) => prev.map((m) => (m.id === id ? hydrateMeal(merged) : m)));
    try {
      await updateDoc(doc(db, 'meals', id), serializeMealForFirestore(merged));
    } catch (err) {
      console.error('Firestore updateMeal error:', err);
    }
  };

  const deleteMeal = async (id) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
    try {
      await deleteDoc(doc(db, 'meals', id));
    } catch (err) {
      console.error('Firestore deleteMeal error:', err);
    }
  };

  const scheduleMeal = async (dayId, slot, mealId) => {
    const nextPlan = {
      ...weekPlan,
      [dayId]: {
        ...(weekPlan[dayId] || { lunch: null, dinner: null }),
        [slot]: mealId,
      },
    };
    setWeekPlan(nextPlan);
    try {
      await setDoc(doc(db, 'plans', 'week'), nextPlan);
    } catch (err) {
      console.error('Firestore scheduleMeal error:', err);
    }
  };

  /* SCRUM-18: Remove a planned meal from a specific slot */
  const removePlannedMeal = async (dayId, slot) => {
    await scheduleMeal(dayId, slot, null);
  };

  /* SCRUM-31: Save randomly filled empty slots to Firestore */
  const applyWeekPlan = async (nextPlan) => {
    setWeekPlan(nextPlan);
    try {
      await setDoc(doc(db, 'plans', 'week'), nextPlan);
    } catch (err) {
      console.error('Firestore applyWeekPlan error:', err);
    }
  };

  /* SCRUM-50: Admin reset / clear helpers */
  const resetCatalogToSeed = async () => {
    setMeals(INITIAL_MEALS);
    try {
      await Promise.all(
        INITIAL_MEALS.map((m) =>
          setDoc(doc(db, 'meals', m.id), serializeMealForFirestore(m))
        )
      );
    } catch (err) {
      console.error('Firestore resetCatalog error:', err);
    }
  };

  const clearWeekPlan = async () => {
    const emptyPlan = WEEK_DAYS.reduce((acc, d) => {
      acc[d.id] = { lunch: null, dinner: null };
      return acc;
    }, {});
    await applyWeekPlan(emptyPlan);
  };

  return (
    <MealsContext.Provider
      value={{
        meals,
        weekPlan,
        synced,
        getMealById,
        addMeal,
        updateMeal,
        deleteMeal,
        scheduleMeal,
        removePlannedMeal,
        applyWeekPlan,
        resetCatalogToSeed,
        clearWeekPlan,
      }}
    >
      {children}
    </MealsContext.Provider>
  );
};

export const useMeals = () => {
  const ctx = useContext(MealsContext);
  if (!ctx) throw new Error('useMeals must be used inside MealsProvider');
  return ctx;
};
