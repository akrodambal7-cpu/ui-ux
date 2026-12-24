/**
 * AppLayout.jsx — Role-based Sidebar + Topbar Shell (TP5 Section 1 & 7 + repito.figcraft)
 */
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import RepitoLogo from '../assets/RepitoLogo';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  CalendarIcon,
  UtensilsIcon,
  ClockIcon,
  ShoppingCartIcon,
  UsersIcon,
  ShieldIcon,
  LayersIcon,
  PackageIcon,
  TagIcon,
  AlertTriangleIcon,
  ActivityIcon,
  PlusIcon,
  ShuffleIcon,
  XIcon,
} from '../assets/icons';
import '../styles/AppLayout.css';

export const MEMBER_NAV_ITEMS = [
  { key: 'home', label: 'Tableau de bord', path: '/home', icon: HomeIcon },
  { key: 'calendar', label: 'Menu de la semaine', path: '/calendar', icon: CalendarIcon },
  { key: 'meals', label: 'Repas', path: '/meals', icon: UtensilsIcon },
  { key: 'history', label: 'Historique', path: '/history', icon: ClockIcon },
  { key: 'shopping', label: 'Liste de courses', path: '/shopping-list', icon: ShoppingCartIcon },
  { key: 'group', label: 'Mon groupe', path: '/team', icon: UsersIcon },
];

export const ADMIN_NAV_ITEMS = [
  { key: 'admin-dash', label: 'Tableau de bord', path: '/admin', icon: ShieldIcon, exact: true },
  { key: 'admin-users', label: 'Utilisateurs', path: '/admin/users', icon: UsersIcon },
  { key: 'admin-meals', label: 'Repas', path: '/admin/meals', icon: UtensilsIcon },
  { key: 'admin-cats', label: 'Catégories', path: '/admin/categories', icon: LayersIcon },
  { key: 'admin-ings', label: 'Ingrédients', path: '/admin/ingredients', icon: PackageIcon },
  { key: 'admin-tags', label: 'Tags', path: '/admin/tags', icon: TagIcon },
  { key: 'admin-alg', label: 'Allergènes', path: '/admin/allergens', icon: AlertTriangleIcon },
  { key: 'admin-log', label: "Journal d'activité", path: '/admin/activity', icon: ActivityIcon },
];

const SHORTCUT_ITEMS = [
  { key: 'new-meal', label: 'Nouveau repas', path: '/meals/new', icon: PlusIcon },
  { key: 'random', label: 'Mode aléatoire', path: '/random', icon: ShuffleIcon },
];

const AppLayout = ({ children, canvasClass = 'app-canvas--home' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = isAdmin ? ADMIN_NAV_ITEMS : MEMBER_NAV_ITEMS;
  const username = profile?.displayName || (isAdmin ? 'Admin' : 'Utilisateur');
  const initial = (username?.trim()?.[0] || 'U').toUpperCase();

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    if (item.path === '/meals') return location.pathname.startsWith('/meals');
    if (item.path === '/calendar') {
      return location.pathname === '/calendar' || location.pathname === '/plan';
    }
    return location.pathname === item.path;
  };

  const handleGo = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className={`app-shell ${canvasClass}`}>
      {sidebarOpen && (
        <div
          className="sidebar-backdrop no-print"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`app-sidebar no-print${sidebarOpen ? ' open' : ''}`}
        aria-label={isAdmin ? 'Navigation Administrateur' : 'Navigation Membre'}
      >
        <div className="sidebar-top">
          <button
            type="button"
            className="sidebar-brand"
            onClick={() => handleGo(isAdmin ? '/admin' : '/home')}
          >
            <RepitoLogo variant="orange" size={38} />
            <span className="sidebar-brand-name">Repito</span>
          </button>
          <button
            type="button"
            className="sidebar-close-mobile"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <XIcon size={18} />
          </button>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-section-label">
            {isAdmin ? 'ADMINISTRATION' : 'MENU'}
          </span>
          <ul className="sidebar-nav-list">
            {navItems.map((item) => {
              const IconCmp = item.icon;
              const active = isActive(item);
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    className={`sidebar-nav-btn${active ? ' active' : ''}`}
                    onClick={() => handleGo(item.path)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <IconCmp size={17} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {!isAdmin && (
          <div className="sidebar-section">
            <span className="sidebar-section-label">RACCOURCIS</span>
            <ul className="sidebar-nav-list">
              {SHORTCUT_ITEMS.map((item) => {
                const IconCmp = item.icon;
                const active = location.pathname === item.path;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      className={`sidebar-nav-btn${active ? ' active' : ''}`}
                      onClick={() => handleGo(item.path)}
                      aria-current={active ? 'page' : undefined}
                    >
                      <IconCmp size={17} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="sidebar-tip-card">
              <strong>Mode aléatoire</strong>
              <p>Complétez vos créneaux vides en évitant les répétitions.</p>
              <button
                type="button"
                className="sidebar-tip-btn"
                onClick={() => handleGo('/random')}
              >
                Essayer →
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="sidebar-user-card"
          onClick={() => handleGo('/profile')}
        >
          <span className="sidebar-user-avatar">{initial}</span>
          <div className="sidebar-user-meta">
            <strong>{username}</strong>
            <span>{isAdmin ? 'Administrateur' : 'Organisatrice du menu'}</span>
          </div>
        </button>
      </aside>

      <div className="app-content-col">
        <Navbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
        />
        <div className="app-main-wrap">{children}</div>
      </div>
    </div>
  );
};

export default AppLayout;
