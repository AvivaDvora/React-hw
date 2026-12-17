import React from 'react';
import { Link } from 'react-router';
import FilterBar from '../components/FilterBar';
import CourseCard from '../components/CourseCard';
import SummaryBar from '../components/SummaryBar';
import { CATEGORIES, ALL_CATEGORIES } from '../constants';

/**
 * מסך הסדנאות (/workshops) — החלק ה"כבד" של המסך המקורי.
 * קומפוננטת תצוגה בלבד: כל הנתונים והפעולות מגיעים ב-props מ-App,
 * ולכן אין כאן קריאת API — וניווט לכאן לא מפעיל בקשות חדשות.
 */
export default function CoursesPage({
  courses,
  students,
  enrollments,
  filteredCourses,
  isLoading,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  openEnrollmentModal
}) {
  return (
    <>
      <div className="action-buttons">
        <button type="button" className="btn btn-primary"
          onClick={() => openEnrollmentModal()}>
          הרשמת סטודנט לקורס
        </button>
      </div>

      <SummaryBar courses={courses} students={students} enrollments={enrollments} />

      <h2>קורסים וסטודנטים רשומים</h2>
      <FilterBar
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        placeholder="חיפוש לפי שם קורס או תיאור..."
        categories={[ALL_CATEGORIES, ...CATEGORIES]}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
      />
      <main className="workshops-grid">
        {isLoading ? (
          <div className="loading-state">טוען נתונים...</div>
        ) : filteredCourses.length === 0 ? (
          <div className="empty-state">
            <p>לא נמצאו קורסים להצגה.</p>

            {/* כשהסינון ריק — מציגים רק את שמות כל הקורסים, כדי שיהיה ידוע מה קיים */}
            {courses.length > 0 && (
              <div className="course-titles-fallback">
                <p className="fallback-title">כל הקורסים:</p>
                <ul>
                  {courses.map((course) => (
                    <li key={course.id}>
                      <Link to={`/workshops/${course.id}`}>{course.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onAddStudent={(selected) => openEnrollmentModal(selected.id)}
            />
          ))
        )}
      </main>

      <p>
        <Link to="/workshops/students" className="back-link">לכל הסטודנטים ←</Link>
      </p>
    </>
  );
}
