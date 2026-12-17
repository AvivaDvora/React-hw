import React from 'react';
import { Link } from 'react-router';

/** קישור פנימי — Link ולא <a href> כדי לא לטעון מחדש את האפליקציה */
const detailsPath = (course) => `/workshops/${course.id}`;

/**
 * כרטיס קורס — קומפוננטת תצוגה בלבד.
 * הכרטיס מציג שם, תיאור, קישור לפרטים וכפתור הרשמה של סטודנט.
 * אין יותר מצב "הרשמה סגורה" — הרשמה תמיד אפשרית.
 * רשימת הנרשמים, עריכה ומחיקה נמצאות בעמוד הפרטים.
 */
export default function CourseCard({ course, onAddStudent }) {
  return (
    <article className="workshop-card">
      <div className="card-header">
        <h3 className="card-title">{course.name}</h3>
      </div>

      <p className="card-instructor">{course.description}</p>

      <div className="card-footer">
        <button
          className="btn btn-sm btn-outline"
          type="button"
          onClick={() => onAddStudent(course)}
        >הוספת סטודנט לקורס</button>
        <Link className="btn btn-sm btn-outline" to={detailsPath(course)}>לפרטי הקורס</Link>
      </div>
    </article>
  );
}
