/**
 * Navbar.jsx — Topbar & Role-based Navigation Shell (TP5 Section 1, 2 & 8 + repito.figcraft)
 */
import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import {
  ArrowLeftIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
  UserIcon,
  ShieldIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
  ChevronRightIcon,
  ClockIcon,
} from '../assets/icons';
import '../styles/Navbar.css';

const ROUTE_BREADCRUMBS = {
  '/home': [{ label: 'Accueil', path: '/home' }, { label: 'Tableau de bord' }],
  '/calendar': [{ label: 'Accueil', path: '/home' }, { label: 'Menu de la semaine' }],
  '/plan': [
    { label: 'Accueil', path: '/home' },
    { label: 'Menu de la semaine', path: '/calendar' },
    { label: 'Planifier un repas' },
  ],
  '/random': [
    { label: 'Accueil', path: '/home' },
    { label: 'Menu de la semaine', path: '/calendar' },
    { label: 'Mode aléatoire' },
  ],
  '/meals': [{ label: 'Accueil', path: '/home' }, { label: 'Repas' }],
  '/meals/new': [
    { label: 'Accueil', path: '/home' },
    { label: 'Repas', path: '/meals' },
    { label: 'Nouveau repas' },
  ],
  '/history': [{ label: 'Accueil', path: '/home' }, { label: 'Historique' }],
  '/shopping-list': [{ label: 'Accueil', path: '/home' }, { label: 'Liste de courses' }],
  '/team': [{ label: 'Accueil', path: '/home' }, { label: 'Mon groupe' }],
  '/profile': [{ label: 'Accueil', path: '/home' }, { label: 'Mon profil' }],
  '/admin': [{ label: 'Admin', path: '/admin' }, { label: 'Tableau de bord' }],
  '/admin/users': [{ label: 'Admin', path: '/admin' }, { label: 'Utilisateurs' }],
  '/admin/meals': [{ label: 'Admin', path: '/admin' }, { label: 'Repas' }],
  '/admin/categories': [{ label: 'Admin', path: '/admin' }, { label: 'Catégories' }],
  '/admin/ingredients': [{ label: 'Admin', path: '/admin' }, { label: 'Ingrédients' }],
  '/admin/tags': [{ label: 'Admin', path: '/admin' }, { label: 'Tags' }],
  '/admin/allergens': [{ label: 'Admin', path: '/admin' }, { label: 'Allergènes' }],
  '/admin/activity': [{ label: 'Admin', path: '/admin' }, { label: "Journal d'activité" }],
};

const getBreadcrumbs = (pathname) => {
  if (ROUTE_BREADCRUMBS[pathname]) return ROUTE_BREADCRUMBS[pathname];
  if (pathname.startsWith('/meals/edit/')) {
    return [
      { label: 'Accueil', path: '/home' },
      { label: 'Repas', path: '/meals' },
      { label: 'Modifier un repas' },
    ];
  }
  if (pathname.startsWith('/meals/')) {
    return [
      { label: 'Accueil', path: '/home' },
      { label: 'Repas', path: '/meals' },
      { label: 'Fiche repas' },
    ];
  }
  return [{ label: 'Repito' }];
};

const Navbar = ({
  username: propUsername,
  onLogout: propOnLogout,
  sidebarOpen = false,
  onToggleSidebar,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, role, isAdmin, logout, switchRole, expireSessionNow } = useAuth();
  const toast = useToast();
  const { isDark, toggleTheme } = useTheme();

  const [bellOpen, setBellOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const bellRef = useRef(null);
  const userRef = useRef(null);

  const username = propUsername || profile?.displayName || 'Utilisateur';
  const initial = (username?.trim()?.[0] || 'U').toUpperCase();
  const breadcrumbs = getBreadcrumbs(location.pathname);

  useEffect(() => {
    const handleOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    if (propOnLogout) {
      await propOnLogout();
    } else {
      await logout();
    }
    toast.info('Vous avez été déconnecté.');
    navigate('/login');
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(isAdmin ? '/admin' : '/home');
    }
  };

  const handleSwitchRole = () => {
    const next = isAdmin ? 'Membre' : 'Admin';
    switchRole(next);
    setUserMenuOpen(false);
    toast.info(`Rôle actif : ${next}`);
    navigate(next === 'Admin' ? '/admin' : '/home');
  };

  const handleSimulateExpired = () => {
    setUserMenuOpen(false);
    expireSessionNow();
    navigate('/calendar');
  };

  return (
    <header className="app-topbar no-print">
      <div className="topbar-left">
        {onToggleSidebar && (
          <button
            type="button"
            className="topbar-burger"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        )}

        <button
          type="button"
          className="topbar-back-btn"
          onClick={handleBack}
          aria-label="Retour à la page précédente"
        >
          <ArrowLeftIcon size={16} />
          <span>Retour</span>
        </button>

        <nav className="topbar-breadcrumb" aria-label="Fil d'Ariane">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={crumb.label} className="breadcrumb-segment">
                {idx > 0 && (
                  <ChevronRightIcon size={14} className="breadcrumb-sep" />
                )}
                {crumb.path && !isLast ? (
                  <Link to={crumb.path} className="breadcrumb-link">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="breadcrumb-current" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div className="topbar-right">
        <span className={`topbar-role-badge topbar-role-badge--${isAdmin ? 'admin' : 'member'}`}>
          {role}
        </span>

        <button
          type="button"
          className="topbar-icon-btn"
          onClick={toggleTheme}
          title={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
          aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
        >
          {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>

        <div className="topbar-dropdown-wrap" ref={bellRef}>
          <button
            type="button"
            className="topbar-icon-btn topbar-bell-btn"
            onClick={() => setBellOpen((o) => !o)}
            aria-label="Notifications"
            aria-expanded={bellOpen}
          >
            <BellIcon size={18} />
            {toast.unreadCount > 0 && (
              <span className="topbar-badge">{toast.unreadCount}</span>
            )}
          </button>

          {bellOpen && (
            <div className="topbar-popover topbar-notif-popover" role="dialog" aria-label="Notifications récentes">
              <div className="popover-head">
                <strong>Notifications</strong>
                <button
                  type="button"
                  className="popover-link-btn"
                  onClick={toast.markAllRead}
                >
                  Tout marquer lu
                </button>
              </div>
              <div className="notif-list">
                {toast.notifications.length === 0 ? (
                  <p className="notif-empty">Aucune notification récente.</p>
                ) : (
                  toast.notifications.slice(0, 6).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className={`notif-item${n.read ? '' : ' unread'}`}
                      onClick={() => toast.markOneRead(n.id)}
                    >
                      <span className={`notif-dot notif-dot--${n.type}`} aria-hidden="true" />
                      <div className="notif-text">
                        <strong>{n.title}</strong>
                        <p>{n.message}</p>
                        <small>{n.time}</small>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="topbar-dropdown-wrap" ref={userRef}>
          <button
            type="button"
            className="topbar-profile-btn"
            onClick={() => setUserMenuOpen((o) => !o)}
            aria-label={`Profil de ${username}`}
            aria-expanded={userMenuOpen}
          >
            <span className="topbar-avatar">{initial}</span>
            <span className="topbar-profile-name">{username}</span>
          </button>

          {userMenuOpen && (
            <div className="topbar-popover topbar-user-popover" role="menu">
              <div className="user-popover-head">
                <strong>{username}</strong>
                <span>{profile?.email || 'Session Repito'}</span>
              </div>
              <button
                type="button"
                className="popover-menu-item"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/profile');
                }}
                role="menuitem"
              >
                <UserIcon size={15} />
                <span>Mon profil</span>
              </button>
              <button
                type="button"
                className="popover-menu-item"
                onClick={handleSwitchRole}
                role="menuitem"
              >
                <ShieldIcon size={15} />
                <span>Passer en {isAdmin ? 'Membre' : 'Admin'}</span>
              </button>
              <button
                type="button"
                className="popover-menu-item"
                onClick={handleSimulateExpired}
                role="menuitem"
              >
                <ClockIcon size={15} />
                <span>Tester session expirée</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="topbar-logout-btn"
          onClick={handleLogout}
          aria-label="Se déconnecter"
        >
          <LogOutIcon size={16} />
          <span className="topbar-logout-label">Déconnexion</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
