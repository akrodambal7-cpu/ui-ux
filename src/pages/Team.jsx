/**
 * Team.jsx — Screen 08 ("08 Equipe du projet.svg")
 * @author Sidi Mohammed (SCRUM-34 Product Owner, SCRUM-16, SCRUM-18, Team)
 * Route: "/team"
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { CheckIcon } from '../assets/icons';
import stickerTarget from '../assets/images/sticker-target.png';
import stickerWhistle from '../assets/images/sticker-whistle.png';
import '../styles/Team.css';

const PO_ITEMS = [
  'Écrit et range les user stories',
  'Décide des priorités',
  'Valide les fonctionnalités',
  'Représente les utilisateurs',
];

const SM_ITEMS = [
  'Anime daily, revue et rétro',
  "Lève les obstacles de l'équipe",
  "Suit l'avancement du sprint",
  'Fait respecter la méthode Scrum',
];

const SPRINT1_STORIES = [
  { id: 'SCRUM-8', title: 'Créer un repas', assignee: 'Fatima', pts: '5 pts', route: '/meals/new' },
  { id: 'SCRUM-9', title: 'Modifier un repas', assignee: 'seddik', pts: '3 pts', route: '/meals/edit/tajine' },
  { id: 'SCRUM-15', title: 'Supprimer un repas', assignee: 'seddik', pts: '2 pts', route: '/meals' },
  { id: 'SCRUM-16', title: 'Planifier un repas sur un créneau', assignee: 'Sidi Mohammed', pts: '5 pts', route: '/plan' },
  { id: 'SCRUM-17', title: 'Consulter la liste des repas du catalogue', assignee: 'Aberrahmane', pts: '3 pts', route: '/meals' },
];

const SPRINT2_STORIES = [
  { id: 'SCRUM-48', title: 'Authentification (inscription, connexion, déconnexion)', assignee: 'seddik', pts: '—', route: '/' },
  { id: 'SCRUM-49', title: 'Profil utilisateur (consulter et modifier)', assignee: 'Fatima', pts: '—', route: '/profile' },
  { id: 'SCRUM-50', title: 'Espace Admin complet', assignee: 'chaimaa', pts: '—', route: '/admin' },
  { id: 'SCRUM-31', title: 'Générer un menu aléatoire pour les créneaux vides', assignee: 'Fatima', pts: '5 pts', route: '/calendar' },
  { id: 'SCRUM-18', title: 'Modifier ou retirer un repas planifié', assignee: 'Sidi Mohammed', pts: '3 pts', route: '/plan' },
  { id: 'SCRUM-21', title: 'Consulter le menu hebdomadaire en calendrier', assignee: 'Aberrahmane', pts: '5 pts', route: '/calendar' },
];

const Team = () => {
  const navigate = useNavigate();
  const { profile, logout } = useAuth();
  const [sprintTab, setSprintTab] = useState(2);

  const username = profile?.displayName || 'Utilisateur';
  const stories = sprintTab === 2 ? SPRINT2_STORIES : SPRINT1_STORIES;

  return (
    <div className="team-page">
      <Navbar username={username} onLogout={logout} />

      <main className="team-main">
        <header className="team-header">
          <h1 className="team-title">
            Notre <span>équipe</span>
          </h1>
          <p className="team-subtitle">
            Les rôles Scrum du projet Repito · Sprint {sprintTab}
          </p>
        </header>

        {/* Role Cards */}
        <section className="team-roles-grid" aria-label="Rôles Scrum">
          <article className="role-card role-card--po">
            <div className="role-card-clip" aria-hidden="true">
              <div className="role-card-deco" />
            </div>

            <img
              src={stickerTarget}
              alt=""
              className="role-sticker role-sticker--target"
              aria-hidden="true"
            />

            <span className="role-badge role-badge--po">SCRUM-34</span>
            <h2 className="role-name">Product Owner</h2>
            <p className="role-member">Sidi Mohammed</p>

            <ul className="role-checklist">
              {PO_ITEMS.map((item) => (
                <li key={item}>
                  <span className="role-check-dot" aria-hidden="true">
                    <CheckIcon size={11} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="role-card role-card--sm">
            <div className="role-card-clip" aria-hidden="true">
              <div className="role-card-deco" />
            </div>

            <img
              src={stickerWhistle}
              alt=""
              className="role-sticker role-sticker--whistle"
              aria-hidden="true"
            />

            <span className="role-badge role-badge--sm">SCRUM-47</span>
            <h2 className="role-name">Scrum Master</h2>
            <p className="role-member">Chaimaa</p>

            <ul className="role-checklist">
              {SM_ITEMS.map((item) => (
                <li key={item}>
                  <span className="role-check-dot" aria-hidden="true">
                    <CheckIcon size={11} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>

        {/* Sprint Selector + Stories */}
        <section className="sprint-section" aria-label="Sprints Scrum">
          <div className="sprint-header-bar">
            <h2 className="sprint-heading">Sprint {sprintTab}</h2>
            <div className="sprint-tabs">
              <button
                type="button"
                className={`sprint-tab-btn${sprintTab === 1 ? ' active' : ''}`}
                onClick={() => setSprintTab(1)}
              >
                Sprint 1
              </button>
              <button
                type="button"
                className={`sprint-tab-btn${sprintTab === 2 ? ' active' : ''}`}
                onClick={() => setSprintTab(2)}
              >
                Sprint 2
              </button>
            </div>
          </div>

          <div className="sprint-grid">
            {stories.map((story) => (
              <button
                key={story.id}
                type="button"
                className="sprint-story-card"
                onClick={() => navigate(story.route)}
              >
                <div className="story-top-row">
                  <span className="story-id">{story.id}</span>
                  <span className="story-assignee">{story.assignee}</span>
                </div>
                <h3 className="story-title">{story.title}</h3>
                <div className="story-footer">
                  <span className="story-status">En cours</span>
                  <span className="story-pts">{story.pts}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Team;
