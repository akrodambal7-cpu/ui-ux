/**
 * ShareMenu.jsx — TP5 §6.6 Page publique de partage
 * Route: "/share/:shareId" — accessible sans connexion, sans sidebar, lecture seule.
 */
import { Link, useParams } from 'react-router-dom';
import RepitoLogo from '../assets/RepitoLogo';
import CourseList from '../components/CourseList';
import { WEEK_DAYS } from '../context/MealsContext';
import { MOCK_WEEK_MENU, SLOTS, SHARE_ID } from '../data/mockData';
import { NotFound } from './ErrorPages';
import '../styles/Menu.css';

const ShareMenu = () => {
  const { shareId } = useParams();
  if (shareId !== SHARE_ID) return <NotFound />;

  return (
    <div className="share-page">
      <header className="share-header">
        <Link to="/" className="share-brand">
          <RepitoLogo variant="orange" size={38} />
          <span>Repito</span>
        </Link>
        <Link to="/login?mode=register" className="tp-btn tp-btn--primary">
          Créer mon menu
        </Link>
      </header>

      <main className="tp-page">
        <div className="tp-header">
          <div>
            <span className="share-readonly">Lecture seule</span>
            <h1 className="tp-title">
              Menu partagé par <span>Famille Benali</span>
            </h1>
            <p className="tp-subtitle">Semaine du 9 au 15 novembre</p>
          </div>
        </div>

        <section className="share-grid">
          {WEEK_DAYS.map((d) => (
            <article key={d.id} className="tp-card share-day">
              <h2 className="random-day-title">{d.fullLabel}</h2>
              {SLOTS.map((s) => (
                <div key={s.key} className="share-slot">
                  <span className="share-slot-label">
                    {s.label} · {s.time}
                  </span>
                  <CourseList slot={MOCK_WEEK_MENU[d.id]?.[s.key]} />
                </div>
              ))}
            </article>
          ))}
        </section>
      </main>

      <footer className="landing-footer">© 2026 Repito · Menu partagé en lecture seule</footer>
    </div>
  );
};

export default ShareMenu;
