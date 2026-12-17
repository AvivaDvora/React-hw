import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router';
import App from './App.jsx';
import './index.css';

// HashRouter — כתובות כמו /#/workshops/3.
// השרת (nodeJS1) הוא API בלבד, בלי SPA fallback, ולכן נתיבים "אמיתיים"
// היו מחזירים 404 אחרי רענון. הקטע שאחרי ה-# נשאר בדפדפן ולא נשלח לשרת.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
