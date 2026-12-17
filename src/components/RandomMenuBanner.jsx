import { ShuffleIcon } from '../assets/icons';
import '../styles/RandomMenuBanner.css';

const RandomMenuBanner = ({ emptyCount, onGenerate, feedback }) => (
  <section className="random-menu-banner" aria-label="Générer le menu de la semaine">
    <div className="random-menu-copy">
      <span className="random-menu-icon" aria-hidden="true">
        <ShuffleIcon size={18} />
      </span>
      <div>
        <h2 className="random-menu-title">Besoin d&apos;inspiration ?</h2>
        <p className="random-menu-description">
          Complétez {emptyCount} créneau{emptyCount > 1 ? 'x' : ''} vide{emptyCount > 1 ? 's' : ''}
          {' '}avec vos repas.
        </p>
        {feedback && <p className="random-menu-feedback" role="status">{feedback}</p>}
      </div>
    </div>
    <button
      type="button"
      className="random-menu-button"
      onClick={onGenerate}
      disabled={emptyCount === 0}
    >
      <ShuffleIcon size={15} />
      <span>Compléter au hasard</span>
    </button>
  </section>
);

export default RandomMenuBanner;
