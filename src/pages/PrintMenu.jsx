/**
 * PrintMenu.jsx — TP5 §6.7 Version imprimable du menu
 * Route: "/calendar/print"
 * Présentation propre en tableau ; @media print masque sidebar, navbar et boutons.
 */
import RepitoLogo from '../assets/RepitoLogo';
import { useMeals, WEEK_DAYS } from '../context/MealsContext';
import { MOCK_WEEK_MENU, SLOTS, COURSES } from '../data/mockData';
import { PrinterIcon } from '../assets/icons';
import '../styles/Menu.css';

export const MenuTable = ({ menu = MOCK_WEEK_MENU }) => {
  const { getMealById } = useMeals();
  return (
    <div className="tp-table-wrap print-table-wrap">
      <table className="tp-table print-table">
        <thead>
          <tr>
            <th scope="col">Jour</th>
            {SLOTS.map((s) => (
              <th key={s.key} scope="col">
                {s.label} ({s.time})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {WEEK_DAYS.map((d) => (
            <tr key={d.id}>
              <th scope="row" className="print-day">
                {d.fullLabel}
              </th>
              {SLOTS.map((s) => (
                <td key={s.key}>
                  <ul className="print-courses">
                    {COURSES.map((c) => {
                      const meal = getMealById(menu[d.id]?.[s.key]?.[c.key]);
                      return (
                        <li key={c.key}>
                          <span>{c.label} :</span> {meal ? meal.name : '—'}
                        </li>
                      );
                    })}
                  </ul>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const PrintMenu = () => (
  <div className="tp-page print-page">
    <header className="tp-header no-print">
      <div>
        <h1 className="tp-title">
          Version <span>imprimable</span>
        </h1>
        <p className="tp-subtitle">Aperçu avant impression. La sidebar et les boutons sont masqués à l&apos;impression.</p>
      </div>
      <div className="tp-actions">
        <button type="button" className="tp-btn tp-btn--primary" onClick={() => window.print()}>
          <PrinterIcon size={16} /> Imprimer
        </button>
      </div>
    </header>

    <article className="print-sheet">
      <div className="print-sheet-head">
        <RepitoLogo variant="orange" size={40} />
        <div>
          <h2>Menu de la semaine</h2>
          <p>Du lundi 9 au dimanche 15 novembre · Famille Benali · 4 personnes</p>
        </div>
      </div>
      <MenuTable />
      <p className="print-foot">Généré avec Repito — bon appétit !</p>
    </article>
  </div>
);

export default PrintMenu;
