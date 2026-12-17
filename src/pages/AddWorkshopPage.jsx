import React from 'react';
import { Link, useNavigate } from 'react-router';
import WorkshopForm from '../components/WorkshopForm';

/**
 * עמוד הוספת סדנה (/workshops/new).
 *
 * useNavigate לשימוש כאן: ניווט בעקבות הצלחת בקשה — לא בעקבות לחיצה על קישור.
 * לוחצים על "הוספת סדנה" (submit של טופס) ← ממתינים לתשובת השרת ←
 * רק אם השרת החזיר את הקורס השמור, עוברים לעמוד הפרטים שלו.
 * בכישלון לא עוברים לשום מקום: הטופס נשאר על המסך עם הערכים שהוקלדו.
 */
export default function AddWorkshopPage({ onSave }) {
  const navigate = useNavigate();

  const handleSave = async (values) => {
    const savedCourse = await onSave(values);
    if (savedCourse) {
      // replace — כדי ש"חזרה" בדפדפן לא תחזור לטופס ריק אחרי שמירה
      navigate(`/workshops/${savedCourse.id}`, { replace: true });
    }
    return savedCourse;
  };

  return (
    <section className="workshop-page">
      <h2>הוספת סדנה</h2>
      <p className="page-hint">ממלאים את הפרטים ושומרים. עם שמירה מוצלחת עוברים לעמוד הסדנה החדשה.</p>
      <WorkshopForm onSave={handleSave} />
      <p>
        <Link to="/workshops" className="back-link">חזרה לרשימת הסדנאות</Link>
      </p>
    </section>
  );
}
