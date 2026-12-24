/**
 * ErrorPage.jsx — System Error Pages 404, 403, 500 (TP5 Section 4)
 */
import { useNavigate } from 'react-router-dom';
import RepitoLogo from '../assets/RepitoLogo';
import { ArrowLeftIcon, HomeIcon, ShieldIcon, AlertTriangleIcon, RefreshIcon } from '../assets/icons';
import stickerQuestion from '../assets/images/sticker-question.png';
import '../styles/ErrorPage.css';

const ERROR_CONFIG = {
  403: {
    badge: 'Erreur 403 · Accès refusé',
    title: 'Accès non autorisé',
    description:
      "Vous n'avez pas les permissions nécessaires pour accéder à cette page réservée à l'Administrateur.",
    icon: ShieldIcon,
  },
  404: {
    badge: 'Erreur 404 · Page introuvable',
    title: "Oups, cette page n'existe pas",
    description:
      "Le lien que vous avez suivi est peut-être incorrect ou la page a été déplacée.",
    icon: AlertTriangleIcon,
  },
  500: {
    badge: 'Erreur 500 · Erreur serveur',
    title: 'Un incident technique est survenu',
    description:
      "Une erreur inattendue s'est produite lors du chargement de l'interface. Veuillez réessayer.",
    icon: AlertTriangleIcon,
  },
};

const ErrorPage = ({ code = '404', onRetry, errorMessage }) => {
  const navigate = useNavigate();
  const cfg = ERROR_CONFIG[String(code)] || ERROR_CONFIG['404'];
  const IconCmp = cfg.icon;

  return (
    <main className="error-page">
      <div className="error-card">
        <div className="error-brand">
          <RepitoLogo variant="orange" size={38} />
          <span>Repito</span>
        </div>

        <img
          src={stickerQuestion}
          alt=""
          className="error-sticker"
          aria-hidden="true"
        />

        <span className="error-badge">
          <IconCmp size={15} />
          <span>{cfg.badge}</span>
        </span>

        <div className="error-code-big">{code}</div>
        <h1 className="error-title">{cfg.title}</h1>
        <p className="error-desc">{cfg.description}</p>

        {errorMessage && (
          <p className="error-tech-note">Détail technique : {errorMessage}</p>
        )}

        <div className="error-actions">
          <button
            type="button"
            className="error-btn-ghost"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon size={16} />
            <span>Retour</span>
          </button>

          {onRetry ? (
            <button type="button" className="error-btn-primary" onClick={onRetry}>
              <RefreshIcon size={16} />
              <span>Réessayer</span>
            </button>
          ) : (
            <button
              type="button"
              className="error-btn-primary"
              onClick={() => navigate('/')}
            >
              <HomeIcon size={16} />
              <span>Accueil</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
};

export default ErrorPage;
