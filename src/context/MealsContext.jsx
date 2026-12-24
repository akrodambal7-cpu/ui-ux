/**
 * MealsContext.jsx
 * @author Aberrahmane (SCRUM-17, SCRUM-21) + TP5 Extended Domain Data
 * Shared React Context synced with Cloud Firestore ("meals", "plans/week")
 * plus TP5 fictional datasets: tags, allergens, categories, ingredients,
 * meal history, household group, and Admin activity journal.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
    tags: ['Végétarien', 'Familial', 'Traditionnel'],
    allergens: ['Gluten'],
    imageKey: 'couscous',
    image: couscousImg,
    rating: 4.8,
    servedCount: 14,
    lastServed: '2026-11-11',
    updatedAt: '3 novembre',
    reviews: [
      { id: 'r1', author: 'Amina', date: '11 nov.', rating: 5, text: 'Toujours un succès le vendredi !' },
    ],
  },
  {
    id: 'chorba',
    name: 'Chorba frik',
    category: 'Entrée',
    subtitle: 'Léger et chaud',
    description:
      'Soupe traditionnelle parfumée au blé vert concassé, coriandre fraîche et citron.',
    ingredients: ['Frik', 'Tomates', 'Pois chiches', 'Coriandre'],
    tags: ['Traditionnel', 'Chaud'],
    allergens: ['Gluten'],
    imageKey: 'chorba',
    image: chorbaImg,
    rating: 4.7,
    servedCount: 11,
    lastServed: '2026-11-09',
    updatedAt: '1 novembre',
    reviews: [],
  },
  {
    id: 'makrout',
    name: 'Makrout',
    category: 'Dessert',
    subtitle: 'Fondant au miel',
    description:
      'Losanges de semoule fourrés à la pâte de dattes, dorés et trempés dans le miel.',
    ingredients: ['Semoule', 'Dattes', 'Miel', "Fleur d'oranger"],
    tags: ['Végétarien', 'Sucré', 'Traditionnel'],
    allergens: ['Gluten', 'Sésame'],
    imageKey: 'makroud',
    image: makroudImg,
    rating: 4.9,
    servedCount: 9,
    lastServed: '2026-11-06',
    updatedAt: '29 octobre',
    reviews: [],
  },
  {
    id: 'rechta',
    name: 'Rechta',
    category: 'Plat',
    subtitle: 'Parfumée à la cannelle',
    description:
      'Nouilles artisanales cuites à la vapeur avec poulet fermier, pois chiches et navets.',
    ingredients: ['Rechta', 'Poulet', 'Navets', 'Pois chiches'],
    tags: ['Traditionnel', 'Familial'],
    allergens: ['Gluten'],
    imageKey: 'rechta',
    image: rechtaImg,
    rating: 4.6,
    servedCount: 10,
    lastServed: '2026-11-09',
    updatedAt: '4 novembre',
    reviews: [],
  },
  {
    id: 'tajine',
    name: 'Tajine zitoun',
    category: 'Plat',
    subtitle: 'Mijoté aux olives',
    description:
      'Poulet mijoté aux olives vertes et citron confit, sauce blanche au safran.',
    ingredients: ['Poulet', 'Olives vertes', 'Citron confit', 'Safran'],
    tags: ['Sans gluten', 'Traditionnel'],
    allergens: [],
    imageKey: 'tajine',
    image: tajineImg,
    rating: 4.5,
    servedCount: 8,
    lastServed: '2026-11-02',
    updatedAt: '2 novembre',
    reviews: [
      { id: 'r2', author: 'Karim', date: '8 nov.', rating: 5, text: 'Parfait avec un peu plus de citron confit !' },
    ],
  },
  {
    id: 'mechouia',
    name: 'Salade méchouia',
    category: 'Entrée',
    subtitle: 'Prête en 20 min',
    description:
      'Salade fraîche de poivrons et tomates grillés, garnie d’olives, thon et œufs durs.',
    ingredients: ['Poivrons grillés', 'Tomates', 'Thon', 'Olives'],
    tags: ['Sans gluten', 'Rapide'],
    allergens: ['Poisson', 'Œufs'],
    imageKey: 'mechouia',
    image: mechouiaImg,
    rating: 4.6,
    servedCount: 12,
    lastServed: '2026-11-08',
    updatedAt: '5 novembre',
    reviews: [],
  },
  {
    id: 'tamina',
    name: 'Tamina',
    category: 'Dessert',
    subtitle: 'Douceur traditionnelle',
    description:
      'Semoule torréfiée liée au beurre fondu et miel, décorée d’amandes et de cannelle.',
    ingredients: ['Semoule fine', 'Beurre', 'Miel', 'Amandes'],
    tags: ['Végétarien', 'Rapide', 'Sucré'],
    allergens: ['Gluten', 'Produits laitiers', 'Fruits à coque'],
    imageKey: 'tamina',
    image: taminaImg,
    rating: 4.8,
    servedCount: 6,
    lastServed: '2026-10-30',
    updatedAt: '30 octobre',
    reviews: [],
  },
  {
    id: 'mtewem',
    name: 'Mtewem',
    category: 'Plat',
    subtitle: 'Adoré par la famille',
    description:
      'Boulettes de viande tendres mijotées à l’ail, amandes grillées et pois chiches.',
    ingredients: ['Viande hachée', 'Ail', 'Pois chiches', 'Amandes'],
    tags: ['Sans gluten', 'Familial'],
    allergens: ['Fruits à coque'],
    imageKey: 'mtewem',
    image: mtewemImg,
    rating: 4.7,
    servedCount: 7,
    lastServed: '2026-11-05',
    updatedAt: '6 novembre',
    reviews: [],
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
    tags: ['Familial', 'Enfants'],
    allergens: ['Gluten', 'Produits laitiers'],
    imageKey: 'lasagnes',
    image: lasagnesImg,
    rating: 4.6,
    servedCount: 5,
    lastServed: '2026-11-04',
    updatedAt: '7 novembre',
    reviews: [],
  },
];

export const WEEK_DAYS = [
  { id: 'lun', short: 'Lun', long: 'Lundi', num: 9, fullLabel: 'lundi 9' },
  { id: 'mar', short: 'Mar', long: 'Mardi', num: 10, fullLabel: 'mardi 10' },
  { id: 'mer', short: 'Mer', long: 'Mercredi', num: 11, fullLabel: 'mercredi 11' },
  { id: 'jeu', short: 'Jeu', long: 'Jeudi', num: 12, fullLabel: 'jeudi 12' },
  { id: 'ven', short: 'Ven', long: 'Vendredi', num: 13, fullLabel: 'vendredi 13' },
  { id: 'sam', short: 'Sam', long: 'Samedi', num: 14, fullLabel: 'samedi 14' },
  { id: 'dim', short: 'Dim', long: 'Dimanche', num: 15, fullLabel: 'dimanche 15' },
];

export const INITIAL_PLAN = {
  lun: {
    lunch: 'rechta',
    dinner: 'chorba',
    lunchCourses: { entree: 'mechouia', plat: 'rechta', dessert: 'makrout' },
    dinnerCourses: { entree: 'chorba', plat: null, dessert: null },
  },
  mar: {
    lunch: 'tajine',
    dinner: 'rechta',
    lunchCourses: { entree: null, plat: 'tajine', dessert: 'tamina' },
    dinnerCourses: { entree: 'chorba', plat: 'rechta', dessert: null },
  },
  mer: {
    lunch: 'couscous',
    dinner: null,
    lunchCourses: { entree: 'mechouia', plat: 'couscous', dessert: 'makrout' },
    dinnerCourses: { entree: null, plat: null, dessert: null },
  },
  jeu: {
    lunch: 'mtewem',
    dinner: null,
    lunchCourses: { entree: null, plat: 'mtewem', dessert: null },
    dinnerCourses: { entree: null, plat: null, dessert: null },
  },
  ven: {
    lunch: 'lasagnes',
    dinner: 'chorba',
    lunchCourses: { entree: 'mechouia', plat: 'lasagnes', dessert: 'tamina' },
    dinnerCourses: { entree: 'chorba', plat: null, dessert: null },
  },
  sam: {
    lunch: 'couscous',
    dinner: 'lasagnes',
    lunchCourses: { entree: null, plat: 'couscous', dessert: 'makrout' },
    dinnerCourses: { entree: null, plat: 'lasagnes', dessert: null },
  },
  dim: {
    lunch: 'tajine',
    dinner: null,
    lunchCourses: { entree: 'chorba', plat: 'tajine', dessert: 'tamina' },
    dinnerCourses: { entree: null, plat: null, dessert: null },
  },
};

const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Entrée', description: 'Soupes, salades et mises en bouche', color: '#8FBF7A' },
  { id: 'cat-2', name: 'Plat', description: 'Plats principaux traditionnels et familiaux', color: '#FF6B3D' },
  { id: 'cat-3', name: 'Dessert', description: 'Pâtisseries et douceurs au miel', color: '#E98FA8' },
];

const INITIAL_INGREDIENTS = [
  { id: 'ing-1', name: 'Semoule', category: 'Épicerie & Féculents' },
  { id: 'ing-2', name: 'Pois chiches', category: 'Épicerie & Féculents' },
  { id: 'ing-3', name: 'Poulet', category: 'Viandes & Poissons' },
  { id: 'ing-4', name: 'Viande hachée', category: 'Viandes & Poissons' },
  { id: 'ing-5', name: 'Tomates', category: 'Légumes & Fruits' },
  { id: 'ing-6', name: 'Carottes', category: 'Légumes & Fruits' },
  { id: 'ing-7', name: 'Courgettes', category: 'Légumes & Fruits' },
  { id: 'ing-8', name: 'Olives vertes', category: 'Épices & Condiments' },
  { id: 'ing-9', name: 'Miel', category: 'Produits laitiers & Sucré' },
  { id: 'ing-10', name: 'Amandes', category: 'Épices & Condiments' },
];

const INITIAL_TAGS = [
  { id: 'tag-1', name: 'Végétarien', description: 'Sans viande ni poisson', color: '#2E8B57' },
  { id: 'tag-2', name: 'Sans gluten', description: 'Adapté aux régimes sans gluten', color: '#2563EB' },
  { id: 'tag-3', name: 'Traditionnel', description: 'Recette algérienne authentique', color: '#FF6B3D' },
  { id: 'tag-4', name: 'Rapide', description: 'Préparation en moins de 25 min', color: '#D99B1C' },
  { id: 'tag-5', name: 'Familial', description: 'Convient aux grands repas de famille', color: '#9333EA' },
  { id: 'tag-6', name: 'Enfants', description: 'Apprécié par les plus jeunes', color: '#E98FA8' },
];

const INITIAL_ALLERGENS = [
  { id: 'alg-1', name: 'Gluten', severity: 'Élevée', note: 'Blé, semoule, frik, pâtes' },
  { id: 'alg-2', name: 'Fruits à coque', severity: 'Élevée', note: 'Amandes, noix, noisettes' },
  { id: 'alg-3', name: 'Produits laitiers', severity: 'Moyenne', note: 'Beurre, fromage, mozzarella' },
  { id: 'alg-4', name: 'Poisson', severity: 'Moyenne', note: 'Thon et produits de la mer' },
  { id: 'alg-5', name: 'Œufs', severity: 'Moyenne', note: 'Œufs durs et préparations' },
  { id: 'alg-6', name: 'Sésame', severity: 'Faible', note: 'Graines de sésame' },
];

const INITIAL_ACTIVITY_LOGS = [
  { id: 'act-1', date: '2026-12-16 21:40', user: 'Chaimaa', action: 'Création', target: 'Repas : Couscous aux légumes' },
  { id: 'act-2', date: '2026-12-16 20:15', user: 'Amina Benali', action: 'Modification', target: 'Planning : Mercredi Déjeuner' },
  { id: 'act-3', date: '2026-12-16 18:30', user: 'Seddik', action: 'Suppression', target: 'Tag : Sans sucre ajouté' },
  { id: 'act-4', date: '2026-12-15 16:45', user: 'Fatima', action: 'Création', target: 'Mode aléatoire : 3 créneaux validés' },
  { id: 'act-5', date: '2026-12-15 14:20', user: 'Aberrahmane', action: 'Modification', target: 'Repas : Tajine zitoun' },
  { id: 'act-6', date: '2026-12-14 19:05', user: 'Sidi Mohammed', action: 'Création', target: 'Catégorie : Boissons' },
  { id: 'act-7', date: '2026-12-14 11:12', user: 'Chaimaa', action: 'Modification', target: 'Utilisateur : Amina Benali (Actif)' },
  { id: 'act-8', date: '2026-12-13 17:50', user: 'Fatima', action: 'Création', target: 'Allergène : Sésame' },
  { id: 'act-9', date: '2026-12-12 10:30', user: 'Seddik', action: 'Suppression', target: 'Repas : Gratin simple' },
  { id: 'act-10', date: '2026-12-11 09:15', user: 'Aberrahmane', action: 'Modification', target: 'Ingrédient : Olives vertes' },
];

const INITIAL_GROUP_MEMBERS = [
  { id: 'grp-1', name: 'Amina Benali', role: 'Organisatrice', diet: 'Équilibré', allergies: [] },
  { id: 'grp-2', name: 'Karim Benali', role: 'Membre', diet: 'Sans gluten', allergies: ['Gluten'] },
  { id: 'grp-3', name: 'Nadia Benali', role: 'Membre', diet: 'Végétarien', allergies: [] },
  { id: 'grp-4', name: 'Yanis (Invité)', role: 'Invité', diet: 'Tout', allergies: ['Fruits à coque'] },
];

const hydrateMeal = (data) => ({
  tags: [],
  allergens: [],
  servedCount: 4,
  lastServed: '2026-11-01',
  reviews: [],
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

  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [ingredientsCatalog, setIngredientsCatalog] = useState(INITIAL_INGREDIENTS);
  const [tagsCatalog, setTagsCatalog] = useState(INITIAL_TAGS);
  const [allergensCatalog, setAllergensCatalog] = useState(INITIAL_ALLERGENS);
  const [activityLogs, setActivityLogs] = useState(INITIAL_ACTIVITY_LOGS);
  const [groupMembers, setGroupMembers] = useState(INITIAL_GROUP_MEMBERS);

  const logActivity = useCallback((userName, action, target) => {
    const now = new Date();
    const formatted = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setActivityLogs((prev) => [
      { id: `act-${Date.now()}`, date: formatted, user: userName || 'Utilisateur', action, target },
      ...prev,
    ]);
  }, []);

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

  const getMealById = useCallback(
    (id) => {
      if (!id) return null;
      return (
        meals.find((m) => m.id === id) ||
        EXTRA_AI_DISHES.find((m) => m.id === id) ||
        null
      );
    },
    [meals]
  );

  const addMeal = async (mealData, actor = 'Utilisateur') => {
    const id = `meal-${Date.now()}`;
    const newMeal = {
      tags: [],
      allergens: [],
      reviews: [],
      servedCount: 0,
      lastServed: new Date().toISOString().slice(0, 10),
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
    logActivity(actor, 'Création', `Repas : ${newMeal.name}`);
    try {
      await setDoc(doc(db, 'meals', id), serializeMealForFirestore(newMeal));
    } catch (err) {
      console.error('Firestore addMeal error:', err);
    }
    return newMeal;
  };

  const updateMeal = async (id, updates, actor = 'Utilisateur') => {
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
    logActivity(actor, 'Modification', `Repas : ${merged.name || id}`);
    try {
      await updateDoc(doc(db, 'meals', id), serializeMealForFirestore(merged));
    } catch (err) {
      console.error('Firestore updateMeal error:', err);
    }
  };

  const deleteMeal = async (id, actor = 'Utilisateur') => {
    const target = meals.find((m) => m.id === id);
    setMeals((prev) => prev.filter((m) => m.id !== id));
    logActivity(actor, 'Suppression', `Repas : ${target?.name || id}`);
    try {
      await deleteDoc(doc(db, 'meals', id));
    } catch (err) {
      console.error('Firestore deleteMeal error:', err);
    }
  };

  const addReview = (mealId, review) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              reviews: [{ id: `rev-${Date.now()}`, ...review }, ...(m.reviews || [])],
            }
          : m
      )
    );
  };

  const scheduleMeal = async (dayId, slot, mealId, courseKey = null) => {
    const currentDay = weekPlan[dayId] || { lunch: null, dinner: null };
    const coursesField = slot === 'lunch' ? 'lunchCourses' : 'dinnerCourses';
    const currentCourses = {
      entree: null,
      plat: currentDay[slot] || null,
      dessert: null,
      ...(currentDay[coursesField] || {}),
    };

    if (courseKey) {
      currentCourses[courseKey] = mealId;
    } else {
      const mealObj = getMealById(mealId);
      if (mealObj?.category === 'Entrée') currentCourses.entree = mealId;
      else if (mealObj?.category === 'Dessert') currentCourses.dessert = mealId;
      else currentCourses.plat = mealId;
    }

    const primaryMealId =
      mealId === null && !courseKey
        ? null
        : currentCourses.plat || currentCourses.entree || currentCourses.dessert || mealId;

    const nextPlan = {
      ...weekPlan,
      [dayId]: {
        ...currentDay,
        [slot]: primaryMealId,
        [coursesField]:
          mealId === null && !courseKey
            ? { entree: null, plat: null, dessert: null }
            : currentCourses,
      },
    };
    setWeekPlan(nextPlan);
    try {
      await setDoc(doc(db, 'plans', 'week'), nextPlan);
    } catch (err) {
      console.error('Firestore scheduleMeal error:', err);
    }
  };

  const removePlannedMeal = async (dayId, slot, courseKey = null) => {
    await scheduleMeal(dayId, slot, null, courseKey);
  };

  const applyWeekPlan = async (nextPlan) => {
    setWeekPlan(nextPlan);
    try {
      await setDoc(doc(db, 'plans', 'week'), nextPlan);
    } catch (err) {
      console.error('Firestore applyWeekPlan error:', err);
    }
  };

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
      acc[d.id] = {
        lunch: null,
        dinner: null,
        lunchCourses: { entree: null, plat: null, dessert: null },
        dinnerCourses: { entree: null, plat: null, dessert: null },
      };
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
        addReview,
        scheduleMeal,
        removePlannedMeal,
        applyWeekPlan,
        resetCatalogToSeed,
        clearWeekPlan,
        categories,
        setCategories,
        ingredientsCatalog,
        setIngredientsCatalog,
        tagsCatalog,
        setTagsCatalog,
        allergensCatalog,
        setAllergensCatalog,
        activityLogs,
        logActivity,
        groupMembers,
        setGroupMembers,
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
