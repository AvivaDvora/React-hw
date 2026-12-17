import React from 'react';
import { Link } from 'react-router';
import SummaryBar from '../components/SummaryBar';

/**
 * דף הבית. מקבל את הנתונים שכבר נטענו ב-App — אין כאן קריאת API.
 */
export default function HomePage({ courses, students, enrollments }) {
  return (
    <section className="home-hero">
      <h2>ניהול סדנאות</h2>
      <p className="home-description">
        מערכת לניהול סדנאות, סטודנטים והרשמות. כאן רואים סיכום נתונים עדכני,
        ומשם ממשיכים לרשימת הסדנאות המלאה.
      </p>

      <SummaryBar courses={courses} students={students} enrollments={enrollments} />

      <Link to="/workshops" className="btn btn-primary home-cta">לצפייה בכל הסדנאות</Link>
    </section>
  );
}
