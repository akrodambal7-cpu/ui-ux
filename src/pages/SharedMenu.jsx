/**
 * SharedMenu.jsx — Public Read-Only Shared Menu (TP5 Section 6.6 & 6.7)
 * Routes: "/share" | "/share/:shareId"
 */
import { useParams, useNavigate } from 'react-router-dom';
import RepitoLogo from '../assets/RepitoLogo';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { useTheme } from '../context/ThemeContext';
import { PrinterIcon, ArrowLeftIcon, SunIcon, MoonIcon } from '../assets/icons';
import '../styles/SharedMenu.css';

const SharedMenu = () => {
  const { shareId } = useParams();
  const navigate = useNavigate();
  const { weekPlan, getMealById } = useMeals();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="shared-menu-page">
      <header className="shared-header no-print">
        <div className="shared-brand" onClick={() => navigate('/')}>
          <RepitoLogo variant="orange" size={38} />
          <div>
            <strong>Repito · Menu partagé</strong>
            <span>Lecture seule · Semaine {shareId || '46 (9 – 15 novembre)'}</span>
          </div>
        </div>

        <div className="shared-actions">
          <button
            type="button"
            className="shared-btn-ghost"
            onClick={toggleTheme}
            aria-label="Changer de thème"
          >
            {isDark ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          </button>
          <button
            type="button"
            className="shared-btn-ghost"
            onClick={() => navigate('/')}
          >
            <ArrowLeftIcon size={16} />
            <span>Accueil</span>
          </button>
          <button
            type="button"
            className="shared-btn-primary"
            onClick={() => window.print()}
          >
            <PrinterIcon size={16} />
            <span>Imprimer le menu</span>
          </button>
        </div>
      </header>

      <main className="shared-main">
        <div className="print-only-header">
          <h1>Repito — Menu de la semaine ({shareId || '9 – 15 novembre 2026'})</h1>
          <p>Document partagé en lecture seule</p>
        </div>

        <section className="shared-banner no-print">
          <div>
            <span className="shared-pill">Lien public · Lecture seule</span>
            <h1>Menu de la semaine de la famille Benali</h1>
            <p>
              Consultez les repas prévus pour le déjeuner et le dîner sans connexion requise.
            </p>
          </div>
        </section>

        <section className="shared-grid" aria-label="Menu hebdomadaire partagé">
          {WEEK_DAYS.map((day) => {
            const slotData = weekPlan[day.id] || {};
            const lunchMeal = getMealById(slotData.lunch);
            const dinnerMeal = getMealById(slotData.dinner);
            const lunchCourses = slotData.lunchCourses || {};
            const dinnerCourses = slotData.dinnerCourses || {};

            return (
              <article key={day.id} className="shared-day-card">
                <div className="shared-day-head">
                  <span>{day.long}</span>
                  <strong>{day.num} nov.</strong>
                </div>

                {[
                  { label: 'Déjeuner · 12:30', primary: lunchMeal, courses: lunchCourses },
                  { label: 'Dîner · 20:00', primary: dinnerMeal, courses: dinnerCourses },
                ].map((slot) => {
                  const entree = getMealById(slot.courses.entree);
                  const plat = getMealById(slot.courses.plat) || slot.primary;
                  const dessert = getMealById(slot.courses.dessert);
                  const hasAny = entree || plat || dessert;

                  return (
                    <div key={slot.label} className="shared-slot">
                      <span className="shared-slot-label">{slot.label}</span>
                      {!hasAny ? (
                        <p className="shared-empty-slot">Créneau libre</p>
                      ) : (
                        <ul className="shared-courses-list">
                          {entree && (
                            <li>
                              <em>Entrée :</em> {entree.name}
                            </li>
                          )}
                          {plat && (
                            <li>
                              <em>Plat :</em> {plat.name}
                            </li>
                          )}
                          {dessert && (
                            <li>
                              <em>Dessert :</em> {dessert.name}
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
};

export default SharedMenu;
