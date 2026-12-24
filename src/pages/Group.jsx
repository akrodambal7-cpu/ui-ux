/**
 * Group.jsx — TP5 §1 « Mon groupe » (Membre)
 * Route: "/group" — membres du foyer, code d'invitation. Données fictives.
 */
import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import { MOCK_GROUP } from '../data/mockData';
import { LinkIcon, PlusIcon, TrashIcon } from '../assets/icons';
import stickerChef from '../assets/images/sticker-chef.png';
import '../styles/Menu.css';

const Group = () => {
  const toast = useToast();
  const [members, setMembers] = useState(MOCK_GROUP.members);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(MOCK_GROUP.code);
      toast.success(`Code d'invitation ${MOCK_GROUP.code} copié.`);
    } catch {
      toast.info(`Code d'invitation : ${MOCK_GROUP.code}`);
    }
  };

  const remove = (m) => {
    setMembers((list) => list.filter((x) => x.id !== m.id));
    toast.warning(`${m.name} a été retiré du groupe.`);
  };

  return (
    <div className="tp-page">
      <header className="tp-header">
        <div>
          <h1 className="tp-title">
            Mon <span>groupe</span>
          </h1>
          <p className="tp-subtitle">
            {MOCK_GROUP.name} · {members.length} membre(s) partagent le même menu.
          </p>
        </div>
        <div className="tp-actions">
          <button type="button" className="tp-btn tp-btn--ghost" onClick={copyCode}>
            <LinkIcon size={16} /> Code : {MOCK_GROUP.code}
          </button>
          <button
            type="button"
            className="tp-btn tp-btn--primary"
            onClick={() => toast.info('Invitation envoyée (simulation TP5).')}
          >
            <PlusIcon size={16} /> Inviter un membre
          </button>
        </div>
      </header>

      {members.length === 0 ? (
        <div className="empty-state">
          <img src={stickerChef} alt="" aria-hidden="true" />
          <h3>Votre groupe est vide</h3>
          <p>Invitez les membres de votre foyer pour planifier les repas ensemble.</p>
          <button type="button" className="tp-btn tp-btn--primary" onClick={copyCode}>
            <LinkIcon size={16} /> Copier le code d&apos;invitation
          </button>
        </div>
      ) : (
        <ul className="group-grid">
          {members.map((m) => (
            <li key={m.id} className="tp-card group-member">
              <span className="topbar-avatar group-avatar">{m.name[0]}</span>
              <div className="group-info">
                <strong>{m.name}</strong>
                <span>{m.email}</span>
              </div>
              <span className={`tp-badge ${m.role === 'Propriétaire' ? 'tp-badge--update' : 'tp-badge--create'}`}>
                {m.role}
              </span>
              {m.role !== 'Propriétaire' && (
                <button
                  type="button"
                  className="tp-icon-btn danger"
                  aria-label={`Retirer ${m.name}`}
                  title="Retirer du groupe"
                  onClick={() => remove(m)}
                >
                  <TrashIcon size={15} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Group;
