/**
 * RandomMenuBanner.jsx
 * @author Fatima (SCRUM-31 — Générer un menu aléatoire pour les créneaux vides)
 * Reusable banner inviting the user to auto-fill empty slots in their weekly menu.
 */
import { ShuffleIcon } from '../assets/icons';
import stickerRobot from '../assets/images/sticker-robot.png';
import '../styles/RandomMenuBanner.css';

const RandomMenuBanner = ({ emptyCount, onGenerate, feedback }) => {
  return (
    <section className="random-banner-wrap" aria-label="Génération aléatoire du menu">
      <div className="random-banner-card">
        <div className="random-banner-left">
          <img
            src={stickerRobot}
            alt=""
            className="random-banner-sticker"
            aria-hidden="true"
          />
          <div>
            <h2 className="random-banner-title">Menu aléatoire intelligent</h2>
            <p className="random-banner-sub">
              {emptyCount > 0
                ? `${emptyCount} créneau(x) vide(s) cette semaine — complétez-les automatiquement sans écraser vos choix.`
                : 'Tous les créneaux de la semaine sont déjà planifiés !'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-random-generate"
          onClick={onGenerate}
          disabled={emptyCount === 0}
        >
          <ShuffleIcon size={16} />
          <span>Générer un menu aléatoire</span>
        </button>
      </div>

      {feedback && (
        <p className="random-banner-feedback" role="status">
          {feedback}
        </p>
      )}
    </section>
  );
};

export default RandomMenuBanner;
