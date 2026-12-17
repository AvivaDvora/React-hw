import React from 'react';

/**
 * סיכום נתונים. הנתונים אינם נשמרים ב-State נפרד, אלא מחושבים
 * ישירות מתוך ה-Props (Derived State).
 *
 * אין יותר "פתוחים/סגורים להרשמה" — האפשרות של סגירת ההרשמה הוסרה מהמערכת.
 * הסטטיסטיקות כוללות רק את מה שאפשר לגזור מהנתונים.
 */
export default function SummaryBar({ courses = [], students = [], enrollments = [] }) {
  const items = [
    { label: 'קורסים', value: courses.length, tone: 'neutral' },
    { label: 'סטודנטים', value: students.length, tone: 'neutral' },
    { label: 'הרשמות', value: enrollments.length, tone: 'neutral' }
  ];

  return (
    <section className="summary-bar">
      {items.map(({ label, value, tone }) => (
        <div className={`summary-card summary-${tone}`} key={label}>
          <span className="summary-number">{value}</span>
          <span className="summary-label">{label}</span>
        </div>
      ))}
    </section>
  );
}
