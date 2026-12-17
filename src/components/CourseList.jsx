/**
 * CourseList.jsx — TP5 §6
 * Affiche un créneau (déjeuner ou dîner) : entrée, plat, dessert.
 * Réutilisé par la grille hebdomadaire, la vue quotidienne et la page de partage.
 * `renderActions(courseKey, meal)` ajoute des boutons (absent = lecture seule).
 */
import { COURSES } from '../data/mockData';
import { useMeals } from '../context/MealsContext';

const CourseList = ({ slot = {}, renderActions, renderEmpty, size = 'sm' }) => {
  const { getMealById } = useMeals();

  return (
    <ul className={`course-list course-list--${size}`}>
      {COURSES.map(({ key, label }) => {
        const meal = getMealById(slot[key]);
        return (
          <li key={key} className={`course-row${meal ? '' : ' empty'}`}>
            {meal ? (
              <img src={meal.image} alt="" className="course-thumb" />
            ) : (
              <span className="course-thumb placeholder" aria-hidden="true" />
            )}
            <div className="course-info">
              <span className="course-label">{label}</span>
              {meal ? (
                <strong className="course-name">{meal.name}</strong>
              ) : (
                <span className="course-none">{renderEmpty ? renderEmpty(key) : 'Non prévu'}</span>
              )}
              {meal && size === 'lg' && <p className="course-desc">{meal.description}</p>}
            </div>
            {renderActions && <div className="course-actions no-print">{renderActions(key, meal)}</div>}
          </li>
        );
      })}
    </ul>
  );
};

export default CourseList;
