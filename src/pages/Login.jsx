/**
 * Login.jsx — Route: "/"
 * @author seddik (SCRUM-48 — Authentification : inscription, connexion, déconnexion)
 * Pixel-faithful React implementation of 01 Connexion.svg connected to Firebase Auth.
 */
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import RepitoLogo from '../assets/RepitoLogo';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  SparkleIcon,
  ArrowUpRightIcon,
  ArrowLeftIcon,
  CheckIcon,
  UsersIcon,
  ShieldIcon,
} from '../assets/icons';
import couscousImg from '../assets/images/couscous.png';
import makroudImg from '../assets/images/makroud.png';
import chorbaImg from '../assets/images/chorba.png';
import mechouiaImg from '../assets/images/mechouia.png';
import stickerChef from '../assets/images/sticker-chef.png';
import '../styles/Login.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { user, isAdmin, login, register, loginAsDemo, resetPassword } = useAuth();
  const toast = useToast();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const expiredFlag =
    searchParams.get('expired') === '1' || Boolean(location.state?.expired);

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState(
    expiredFlag ? 'Votre session a expiré. Veuillez vous reconnecter.' : ''
  );
  const [infoMsg, setInfoMsg] = useState('');
  const [errors, setErrors] = useState({ fullName: '', email: '', password: '' });

  useEffect(() => {
    if (user) {
      navigate(isAdmin ? '/admin' : '/home', { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const validate = () => {
    const next = { fullName: '', email: '', password: '' };
    let isValid = true;

    if (mode === 'register' && !fullName.trim()) {
      next.fullName = 'Le nom complet est requis.';
      isValid = false;
    }

    if (!email.trim()) {
      next.email = "L'adresse e-mail est requise.";
      isValid = false;
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Veuillez saisir une adresse e-mail valide.';
      isValid = false;
    }

    if (!password.trim()) {
      next.password = 'Le mot de passe est requis.';
      isValid = false;
    } else if (mode === 'register' && password.length < 6) {
      next.password = 'Minimum 6 caractères requis.';
      isValid = false;
    }

    setErrors(next);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setInfoMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          displayName: fullName.trim(),
          email: email.trim(),
          password,
        });
      } else {
        await login(email.trim(), password);
      }
      navigate('/home');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async () => {
    setAuthError('');
    setInfoMsg('');
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      setErrors((p) => ({
        ...p,
        email: 'Entrez votre e-mail pour recevoir le lien de réinitialisation.',
      }));
      return;
    }
    try {
      await resetPassword(email.trim());
      setInfoMsg('E-mail de réinitialisation envoyé ! Vérifiez votre boîte.');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setAuthError('');
    setInfoMsg('');
    setErrors({ fullName: '', email: '', password: '' });
  };

  return (
    <main className="login-page">
      <div className="login-artboard">
        {/* ── Left Panel: Orange Rounded Card ── */}
        <section className="login-hero-card" aria-label="Présentation Repito">
          <div className="login-hero-bg-clip" aria-hidden="true">
            <div className="login-hero-deco-circle" />
          </div>

          <div className="login-logo">
            <RepitoLogo variant="white" size={48} />
            <span className="login-logo-name">Repito</span>
          </div>

          <div className="login-hero-copy">
            <h1 className="login-hero-heading">
              Planifiez vos repas,
              <br />
              mangez mieux.
            </h1>
            <p className="login-hero-sub">
              Le menu de la semaine pour toute la famille,
              <br />
              synchronisé avec Firebase.
            </p>
          </div>

          <div className="login-ai-pill-wrap">
            <div className="login-ai-pill">
              <span className="ai-pill-icon" aria-hidden="true">
                <SparkleIcon size={17} />
              </span>
              <div className="ai-pill-text">
                <span className="ai-pill-title">Ce soir : Chorba frik ?</span>
                <span className="ai-pill-sub">Suggestion du jour</span>
              </div>
            </div>
          </div>

          <div className="food-plate food-plate--makroud" aria-hidden="true">
            <img src={makroudImg} alt="Makroud" />
          </div>
          <div className="food-plate food-plate--chorba" aria-hidden="true">
            <img src={chorbaImg} alt="Chorba frik" />
          </div>
          <div className="food-plate food-plate--couscous" aria-hidden="true">
            <img src={couscousImg} alt="Couscous aux légumes" />
          </div>
          <div className="food-plate food-plate--mechouia" aria-hidden="true">
            <img src={mechouiaImg} alt="Salade méchouia" />
          </div>
        </section>

        {/* ── Right Panel: Login / Register Form Column ── */}
        <section className="login-form-panel" aria-label="Authentification">
          <div className="login-form-box">
            <img
              src={stickerChef}
              alt=""
              className="login-chef-sticker"
              aria-hidden="true"
            />

            <h2 className="login-title">
              {mode === 'login' ? (
                <>
                  Bon <span>retour !</span>
                </>
              ) : (
                <>
                  Créer un <span>compte</span>
                </>
              )}
            </h2>
            <p className="login-subtitle">
              {mode === 'login'
                ? 'Connectez-vous pour voir vos repas.'
                : 'Rejoignez Repito et planifiez votre semaine.'}
            </p>

            {authError && (
              <div className="auth-alert auth-alert--error" role="alert">
                {authError}
              </div>
            )}
            {infoMsg && (
              <div className="auth-alert auth-alert--info" role="status">
                {infoMsg}
              </div>
            )}

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              {mode === 'register' && (
                <Input
                  id="fullName"
                  label="Nom complet"
                  type="text"
                  placeholder="Ex : Sidi Mohammed"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                  }}
                  autoComplete="name"
                  leftIcon={<UsersIcon size={18} />}
                  error={errors.fullName}
                />
              )}

              <Input
                id="email"
                label="Adresse e-mail"
                type="email"
                placeholder="email@exemple.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                }}
                autoComplete="email"
                leftIcon={<MailIcon size={18} />}
                error={errors.email}
              />

              <Input
                id="password"
                label="Mot de passe"
                type={showPwd ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                }}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                leftIcon={<LockIcon size={18} />}
                error={errors.password}
                rightAction={
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={
                      showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                    }
                  >
                    {showPwd ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                  </button>
                }
              />

              {mode === 'login' && (
                <div className="form-options-row">
                  <label className="remember-check">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="sr-only-checkbox"
                    />
                    <span className={`check-box${rememberMe ? ' checked' : ''}`} aria-hidden="true">
                      {rememberMe && <CheckIcon size={13} />}
                    </span>
                    <span>Rester connecté</span>
                  </label>

                  <button
                    type="button"
                    className="forgot-link"
                    onClick={handleForgot}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
              )}

              <button type="submit" className="btn-login-pill" disabled={submitting}>
                <span>
                  {submitting
                    ? 'Chargement...'
                    : mode === 'login'
                    ? 'Se connecter'
                    : "S'inscrire"}
                </span>
                <span className="btn-login-circle" aria-hidden="true">
                  <ArrowUpRightIcon size={14} />
                </span>
              </button>
            </form>

            <p className="login-signup-text">
              {mode === 'login' ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}
              <button
                type="button"
                className="signup-link"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              >
                {mode === 'login' ? 'Créer un compte' : 'Se connecter'}
              </button>
            </p>

            <div className="login-demo-box">
              <span className="login-demo-label">Accès rapide démo (TP5)</span>
              <div className="login-demo-actions">
                <button
                  type="button"
                  className="login-demo-btn"
                  onClick={() => {
                    loginAsDemo('Membre');
                    toast.success('Connecté en tant que Membre (Amina Benali)');
                    navigate('/home');
                  }}
                >
                  <UsersIcon size={15} />
                  <span>Démo Membre</span>
                </button>
                <button
                  type="button"
                  className="login-demo-btn login-demo-btn--admin"
                  onClick={() => {
                    loginAsDemo('Admin');
                    toast.success('Connecté en tant que Admin (Chaimaa)');
                    navigate('/admin');
                  }}
                >
                  <ShieldIcon size={15} />
                  <span>Démo Admin</span>
                </button>
              </div>
              <button
                type="button"
                className="login-back-landing"
                onClick={() => navigate('/')}
              >
                <ArrowLeftIcon size={14} />
                <span>Retour à la page d&apos;accueil</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;
