/**
 * Team.jsx — Mon groupe familial (TP5 Sidebar Membre) + Équipe Scrum
 * Route: "/team"
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { useMeals } from '../context/MealsContext';
import { useToast } from '../context/ToastContext';
import { CheckIcon, UsersIcon, PlusIcon, ShareIcon } from '../assets/icons';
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
  { id: 'SCRUM-48', title: 'Authentification (inscription, connexion, déconnexion)', assignee: 'seddik', pts: '—', route: '/login' },
  { id: 'SCRUM-49', title: 'Profil utilisateur (consulter et modifier)', assignee: 'Fatima', pts: '—', route: '/profile' },
  { id: 'SCRUM-50', title: 'Espace Admin complet', assignee: 'chaimaa', pts: '—', route: '/admin' },
  { id: 'SCRUM-31', title: 'Générer un menu aléatoire pour les créneaux vides', assignee: 'Fatima', pts: '5 pts', route: '/random' },
  { id: 'SCRUM-18', title: 'Modifier ou retirer un repas planifié', assignee: 'Sidi Mohammed', pts: '3 pts', route: '/plan' },
  { id: 'SCRUM-21', title: 'Consulter le menu hebdomadaire en calendrier', assignee: 'Aberrahmane', pts: '5 pts', route: '/calendar' },
];

const Team = () => {
  const navigate = useNavigate();
  const { groupMembers, setGroupMembers } = useMeals();
  const toast = useToast();

  const [sprintTab, setSprintTab] = useState(2);
  const [newName, setNewName] = useState('');
  const [newDiet, setNewDiet] = useState('Équilibré');

  const stories = sprintTab === 2 ? SPRINT2_STORIES : SPRINT1_STORIES;

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.warning('Saisissez un prénom pour le membre du groupe.');
      return;
    }
    setGroupMembers((prev) => [
      ...prev,
      {
        id: `grp-${Date.now()}`,
        name: newName.trim(),
        role: 'Membre',
        diet: newDiet,
        allergies: [],
      },
    ]);
    toast.success(`${newName.trim()} ajouté(e) au groupe familial !`);
    setNewName('');
  };

  return (
    <AppLayout canvasClass="app-canvas--warm">
      <div className="team-main">
        <section className="group-section" aria-label="Mon groupe familial">
          <div className="group-head-row">
            <div>
              <h1 className="team-title">
                Mon <span>groupe</span>
              </h1>
              <p className="team-subtitle">
                Foyer Benali · {groupMembers.length} membre(s) · Préférences et allergies partagées
              </p>
            </div>
            <button
              type="button"
              className="btn-share-group"
              onClick={() => navigate('/share/semaine-46')}
            >
              <ShareIcon size={15} />
              <span>Voir le lien partagé</span>
            </button>
          </div>

          <div className="group-members-grid">
            {groupMembers.map((m) => (
              <article key={m.id} className="group-member-card">
                <div className="group-member-avatar">{m.name[0]?.toUpperCase()}</div>
                <div className="group-member-info">
                  <strong>{m.name}</strong>
                  <span>{m.role} · Régime : {m.diet}</span>
                  {m.allergies.length > 0 && (
                    <small className="group-allergy-tag">
                      Allergies : {m.allergies.join(', ')}
                    </small>
                  )}
                </div>
              </article>
            ))}
          </div>

          <form className="group-add-form" onSubmit={handleAddMember}>
            <UsersIcon size={17} />
            <input
              type="text"
              placeholder="Ajouter un membre (ex : Samira)..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <select value={newDiet} onChange={(e) => setNewDiet(e.target.value)}>
              <option value="Équilibré">Équilibré</option>
              <option value="Végétarien">Végétarien</option>
              <option value="Sans gluten">Sans gluten</option>
              <option value="Tout">Tout</option>
            </select>
            <button type="submit" className="btn-group-add">
              <PlusIcon size={15} />
              <span>Ajouter</span>
            </button>
          </form>
        </section>

        <header className="team-header">
          <h2 className="team-title-sm">
            Équipe projet <span>Scrum</span>
          </h2>
          <p className="team-subtitle">
            Les rôles Scrum du projet Repito · Sprint {sprintTab}
          </p>
        </header>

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
      </div>
    </AppLayout>
  );
};

export default Team;
