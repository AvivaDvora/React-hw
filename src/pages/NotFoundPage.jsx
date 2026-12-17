import React from 'react';
import { Link } from 'react-router';

/**
 * דף 404 — נתפס ע"י <Route path="*"> ל-כל כתובת שלא קיימת.
 * כמו כן משמשת כעמוד "הסדנה לא נמצאה" כשהשרת מחזיר 404 ל- /workshops/:id,
 * ואז הכותרת, היעד והתווית מוחלפים ב-props.
 */
export default function NotFoundPage({
  title = 'הדף שחיפשת אינו קיים',
  backTo = '/',
  backLabel = 'חזרה לדף הבית'
}) {
  return (
    <section className="notfound-page">
      <h2 className="notfound-code">404</h2>
      <p>{title}</p>
      <Link to={backTo} className="btn btn-primary">{backLabel}</Link>
    </section>
  );
}
