import React from 'react';
import { NavLink } from 'react-router';

/**
 * תפריט הניווט הגלובלי.
 * NavLink (ולא <a href>) — הניווט מתבצע בדפדפן בלי טעינה מחדש של הדף,
 * ובלי לאבד את ה-state של App (הנתונים לא נטענים מחדש).
 */
export default function NavBar() {
  const className = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <nav className="site-nav" aria-label="ניווט ראשי">
      <NavLink to="/" end className={className}>דף הבית</NavLink>
      <NavLink to="/workshops/" end className={className}>סדנאות</NavLink>
      <NavLink to="/workshops/students" className={className}>סטודנטים</NavLink>
      <NavLink to="/workshops/new" className={className}>+ הוספת סדנה</NavLink>
    </nav>
  );
}
