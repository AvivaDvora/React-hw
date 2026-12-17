import React from 'react';
import NavBar from './NavBar';

/**
 * מסגרת משותפת לכל המסכים: כותרת, מצב נתונים, תפריט ניווט והודעת שגיאה.
 * הילדים (המסך הנוכחי) מגיעים מה-<Routes> ב-App.
 */
export default function SiteLayout({ isLocalMode, error, notice, children }) {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>ניהול קורסים, סטודנטים והרשמות</h1>
        
      </header>

      <NavBar />

      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="notice-banner">{notice}</div>}

      {children}
    </div>
  );
}
