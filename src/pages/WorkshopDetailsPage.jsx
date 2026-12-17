import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { fetchCourse } from '../services/dataSource';
import NotFoundPage from './NotFoundPage';

/**
 * עמוד פרטי סדנה (/workshops/:id).
 *
 * למה טוענים מחדש ולא מסתמכים על המסך הקודם:
 * העמוד חייב לעבוד בפתיחה ישירה של הכתובת וברענון. לכן הוא שולף את הקורס
 * מה-GET /courses/:id (הנתיב הזה קיים בשרת). הרשימה הקודמת לא מועברת
 * ב-navigate(state) — כלומר אין "זכרון" מהמסך הקודם.
 *
 * מצבים: loading / error / not-found / תוכן.
 * המשתתפים מגיעים מ-enrollments + students של App (ה-props) — לא בקשה נוספת.
 */
export default function WorkshopDetailsPage({
  students = [],
  enrollments = [],
  isLoading = false,
  onEditCourse,
  onDeleteCourse,
  onEditEnrollment,
  onRemoveEnrollment
}) {
  const { id } = useParams(); // מחרוזת, למשל "3"
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error | notfound
  const [message, setMessage] = useState('');

  // מחיקה: אם צלחה — הקורס כבר לא קיים, ולכן עוברים לרשימה.
  // ב-App ה-handler מחזיר true/null (לא את האובייקט), ולכן בודקים אמת.
  const handleDelete = async () => {
    const deleted = await onDeleteCourse(course.id);
    if (deleted) navigate('/workshops', { replace: true });
    // בכישלון נשארים כאן — ה-error banner ב-SiteLayout מציג את הסיבה
  };

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchCourse(id)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setStatus('notfound');
          return;
        }
        setCourse(data);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        // 404 מהשרת = "לא נמצא"; כל היתר = שגיאת טעינה
        if (err && err.status === 404) {
          setStatus('notfound');
        } else {
          setMessage(err.message || 'שגיאה בטעינת הסדנה');
          setStatus('error');
        }
      });

    return () => { cancelled = true; };
  }, [id]);

  // טעינה של הקורס + טעינה של הסטודנטים/ההרשמות (של App) — שתיהן נדרשות
  if (status === 'loading' || isLoading) {
    return <div className="loading-state">טוען את פרטי הסדנה...</div>;
  }

  if (status === 'notfound') {
    return (
      <NotFoundPage
        title="הסדנה שחיפשת לא נמצאה"
        backTo="/workshops"
        backLabel="חזרה לרשימת הסדנאות"
      />
    );
  }

  if (status === 'error') {
    return (
      <section className="error-state">
        <div className="error-banner">{message}</div>
        <Link to="/workshops" className="back-link">חזרה לרשימת הסדנאות</Link>
      </section>
    );
  }

  // השוואת מחרוזת למספר: id מהכתובת הוא "3", רכיבי ההרשמה הם 3
  const registered = enrollments
    .filter((item) => String(item.courseId) === String(course.id))
    .map((item) => ({ enrollment: item, student: students.find((s) => s.id === item.studentId) }))
    .filter((item) => item.student);

  const registeredCount = registered.length;
  const hasCapacity = typeof course.capacity === 'number';
  const availableSpots = hasCapacity ? Math.max(course.capacity - registeredCount, 0) : null;

  return (
    <section className="details-page">
      <Link to="/workshops" className="back-link">← חזרה לרשימת הסדנאות</Link>

      {/*
        השרת כרגע לא שומר instructor/capacity (מתעלם מהם ב-POST/PUT),
        ולכן בפועל יוצג "לא צוין". הקוד מוכן לתצוגה ברגע שהשרת יתמוך.
      */}
      <article className="details-card">
        <div className="card-header">
          <h2 className="card-title">{course.name}</h2>
        </div>

        <dl className="details-grid">
          <div>
            <dt>מנחה</dt>
            <dd>{course.instructor || 'לא צוין'}</dd>
          </div>
          <div>
            <dt>קטגוריה</dt>
            <dd>{course.category || 'לא צוינה'}</dd>
          </div>
          <div>
            <dt>קיבולת</dt>
            <dd>{hasCapacity ? course.capacity : 'לא צוינה'}</dd>
          </div>
          <div>
            <dt>נרשמות</dt>
            <dd>{registeredCount}</dd>
          </div>
          <div>
            <dt>מקומות פנויים</dt>
            <dd>{availableSpots === null ? 'לא רלוונטי' : availableSpots}</dd>
          </div>
        </dl>

        {course.description && <p className="details-description">{course.description}</p>}

        <h3>משתתפות ({registeredCount})</h3>
        {registeredCount === 0 ? (
          <p className="empty-text">אין משתתפות רשומות.</p>
        ) : (
          <ul className="participants-list">
            {registered.map(({ enrollment, student }) => (
              <li className="participant-item" key={enrollment.id}>
                <span>{student.name}</span>
                <span className="participant-actions">
                  <button
                    className="btn btn-sm btn-outline"
                    type="button"
                    onClick={() => onEditEnrollment(enrollment)}
                  >עריכה</button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    type="button"
                    onClick={() => onRemoveEnrollment(enrollment.id)}
                  >הסר</button>
                </span>
              </li>
            ))}
          </ul>
        )}

        {/*
          פעולות הקורס עברו לכאן מהכרטיס ברשימה.
          הן פועלות על קורס שכבר נטען — לכן מעבירים אותו כפי שהוא.
          לאחר מחיקה עוברים חזרה לרשימה, כי העמוד הזה לא יכול להציג קורס שנמחק.
        */}
        <div className="card-footer details-actions">
          <button className="btn btn-sm btn-outline" type="button" onClick={() => onEditCourse(course)}>עריכה</button>
          <button className="btn btn-sm btn-outline-danger" type="button" onClick={handleDelete}>מחיקה</button>
        </div>
      </article>
    </section>
  );
}
