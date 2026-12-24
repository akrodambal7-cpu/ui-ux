/**
 * Home.jsx — W01 Tableau de bord (TP5 + repito.figcraft W01 + 02 Accueil)
 * Route: "/home"
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import {
  ArrowUpRightIcon,
  PlusIcon,
  UtensilsIcon,
  GridIcon,
  ShoppingCartIcon,
  ShuffleIcon,
  ChevronRightIcon,
} from '../assets/icons';
import couscousImg from '../assets/images/couscous.png';
import stickerSun from '../assets/images/sticker-sun.png';
import stickerMoon from '../assets/images/sticker-moon.png';
import stickerQuestion from '../assets/images/sticker-question.png';
import '../styles/Home.css';

const AI_IDEA_IDS = ['chorba', 'mechouia', 'mtewem'];

const Home = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { meals, weekPlan, getMealById, scheduleMeal } = useMeals();
  const toast = useToast();

  const username = profile?.displayName || 'Utilisateur';

  const todayPlan = weekPlan.mer || { lunch: 'couscous', dinner: null };
  const lunchMeal = getMealById(todayPlan.lunch) || getMealById('couscous');
  const dinnerMeal = getMealById(todayPlan.dinner);

  const aiDinnerIdeas = useMemo(
    () => AI_IDEA_IDS.map((id) => getMealById(id)).filter(Boolean),
    [getMealById]
  );

  const weekStats = useMemo(() => {
    let planned = 0;
    const seen = {};
    let repeats = 0;
    WEEK_DAYS.forEach((d) => {
      const s = weekPlan[d.id] || {};
      ['lunch', 'dinner'].forEach((k) => {
        if (s[k]) {
          planned += 1;
          seen[s[k]] = (seen[s[k]] || 0) + 1;
          if (seen[s[k]] === 2) repeats += 1;
        }
      });
    });
    const total = WEEK_DAYS.length * 2;
    return {
      planned,
      empty: total - planned,
      percent: Math.round((planned / total) * 100),
      repeats,
    };
  }, [weekPlan]);

  const handleSelectIdea = async (idea) => {
    await scheduleMeal('mer', 'dinner', idea.id);
    toast.success(`${idea.name} planifié pour ce soir !`);
  };

  return (
    <AppLayout canvasClass="app-canvas--home">
      <div className="home-main">
        <div className="home-left-col">
          <section className="home-greeting" aria-label="Accueil">
            <h1 className="home-title">
              Qu&apos;est-ce qu&apos;on mange <span>aujourd&apos;hui&nbsp;?</span>
            </h1>
            <p className="home-date-sub">
              Mercredi 11 novembre · bonjour {username} · {meals.length} repas au catalogue
            </p>
          </section>

          <section className="home-kpi-strip" aria-label="Résumé de la semaine">
            <div className="home-kpi-pill">
              <strong>{weekStats.percent}%</strong>
              <span>Semaine remplie</span>
            </div>
            <div className="home-kpi-pill">
              <strong>{weekStats.planned}</strong>
              <span>Créneaux planifiés</span>
            </div>
            <div className="home-kpi-pill">
              <strong>{weekStats.empty}</strong>
              <span>Créneaux vides</span>
            </div>
            <div className="home-kpi-pill">
              <strong>{weekStats.repeats}</strong>
              <span>Alerte(s) répétition</span>
            </div>
          </section>

          <section className="menu-section" aria-label="Le menu d'aujourd'hui">
            <h2 className="home-section-title">Le menu d&apos;aujourd&apos;hui</h2>

            <div className="menu-cards-grid">
              <article className="meal-hero-card meal-hero-card--lunch">
                <div className="meal-hero-clip" aria-hidden="true">
                  <div className="meal-hero-deco-circle" />
                </div>

                <img
                  src={stickerSun}
                  alt=""
                  className="sticker-sun"
                  aria-hidden="true"
                />

                <div className="meal-hero-content">
                  <p className="meal-slot-time">Déjeuner · 12:30</p>
                  <h3 className="meal-slot-title">
                    {lunchMeal?.name === 'Couscous aux légumes' ? (
                      <>
                        Couscous
                        <br />
                        aux légumes
                      </>
                    ) : (
                      lunchMeal?.name || 'Couscous aux légumes'
                    )}
                  </h3>

                  <Button
                    variant="white"
                    className="btn-see-meal"
                    onClick={() =>
                      navigate(`/meals/edit/${lunchMeal?.id || 'couscous'}`)
                    }
                  >
                    <ArrowUpRightIcon size={12} />
                    <span>Voir le repas</span>
                  </Button>
                </div>

                <div className="lunch-plate-wrap" aria-hidden="true">
                  <img
                    src={lunchMeal?.image || couscousImg}
                    alt={lunchMeal?.name || 'Couscous aux légumes'}
                  />
                </div>
              </article>

              <article className="meal-hero-card meal-hero-card--dinner">
                <img
                  src={stickerMoon}
                  alt=""
                  className="sticker-moon"
                  aria-hidden="true"
                />

                <div className="dinner-top">
                  <p className="meal-slot-time meal-slot-time--dark">
                    Dîner · 20:00
                  </p>
                  <h3 className="meal-slot-title meal-slot-title--dark">
                    {dinnerMeal ? (
                      dinnerMeal.name
                    ) : (
                      <>
                        Rien de
                        <br />
                        prévu
                      </>
                    )}
                  </h3>
                  <p className="dinner-subtext">
                    {dinnerMeal
                      ? `${dinnerMeal.subtitle} — planifié pour ce soir.`
                      : 'Choisissez un repas ou essayez le mode aléatoire.'}
                  </p>
                </div>

                <div className="dinner-actions">
                  <Button
                    variant="dark"
                    className="btn-dinner-dark"
                    onClick={() => navigate('/plan?day=mer&slot=dinner')}
                  >
                    <PlusIcon size={15} />
                    <span>
                      {dinnerMeal ? 'Changer le dîner' : 'Planifier le dîner'}
                    </span>
                  </Button>
                </div>
              </article>
            </div>
          </section>
        </div>

        <aside className="home-right-col" aria-label="Raccourcis et suggestions">
          <section className="shortcuts-section">
            <div className="shortcuts-header">
              <h2 className="home-right-title">Raccourcis</h2>
              <img
                src={stickerQuestion}
                alt=""
                className="sticker-question"
                aria-hidden="true"
              />
            </div>

            <div className="shortcuts-list">
              <button
                type="button"
                className="shortcut-pill"
                onClick={() => navigate('/meals/new')}
              >
                <span className="shortcut-icon shortcut-icon--orange">
                  <PlusIcon size={17} />
                </span>
                <span className="shortcut-label">Ajouter un repas</span>
                <ChevronRightIcon size={18} className="shortcut-chevron" />
              </button>

              <button
                type="button"
                className="shortcut-pill"
                onClick={() => navigate('/calendar')}
              >
                <span className="shortcut-icon shortcut-icon--beige">
                  <GridIcon size={17} />
                </span>
                <span className="shortcut-label">Menu de la semaine</span>
                <ChevronRightIcon size={18} className="shortcut-chevron" />
              </button>

              <button
                type="button"
                className="shortcut-pill"
                onClick={() => navigate('/shopping-list')}
              >
                <span className="shortcut-icon shortcut-icon--beige">
                  <ShoppingCartIcon size={17} />
                </span>
                <span className="shortcut-label">Liste de courses</span>
                <ChevronRightIcon size={18} className="shortcut-chevron" />
              </button>

              <button
                type="button"
                className="shortcut-pill"
                onClick={() => navigate('/random')}
              >
                <span className="shortcut-icon shortcut-icon--beige">
                  <ShuffleIcon size={17} />
                </span>
                <span className="shortcut-label">Mode aléatoire</span>
                <ChevronRightIcon size={18} className="shortcut-chevron" />
              </button>

              <button
                type="button"
                className="shortcut-pill"
                onClick={() => navigate('/meals')}
              >
                <span className="shortcut-icon shortcut-icon--beige">
                  <UtensilsIcon size={17} />
                </span>
                <span className="shortcut-label">Catalogue repas</span>
                <ChevronRightIcon size={18} className="shortcut-chevron" />
              </button>
            </div>
          </section>

          <section className="ideas-section">
            <h2 className="home-right-title">Suggestions pour ce soir</h2>

            <div className="ideas-list">
              {aiDinnerIdeas.map((idea) => (
                <Card
                  key={idea.id}
                  image={idea.image}
                  title={idea.name}
                  subtitle={idea.subtitle}
                  isSelected={dinnerMeal?.id === idea.id}
                  onAction={() => handleSelectIdea(idea)}
                />
              ))}
            </div>
          </section>
        </aside>
      </div>
    </AppLayout>
  );
};

export default Home;
