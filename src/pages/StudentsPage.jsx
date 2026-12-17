import React from 'react';
import FilterBar from '../components/FilterBar';
import StudentCard from '../components/StudentCard';
import SummaryBar from '../components/SummaryBar';

/**
 * מסך הסטודנטים (/workshops/students) — הופרד ממסך הקורסים.
 * קומפוננטת תצוגה בלבד: הנתונים והפעולות מגיעים ב-props מ-App.
 */
export default function StudentsPage({
  courses,
  students,
  enrollments,
  filteredStudents,
  studentSearchTerm,
  onStudentSearchChange,
  openStudentModal,
  onEditStudent,
  onDeleteStudent
}) {
  return (
    <>
      <div className="action-buttons">
        <button type="button" className="btn btn-primary"
          onClick={() => openStudentModal()}>
          הוספת סטודנט
        </button>
      </div>

      <SummaryBar courses={courses} students={students} enrollments={enrollments} />

      <h2>כל הסטודנטים</h2>
      <FilterBar
        searchTerm={studentSearchTerm}
        onSearchChange={onStudentSearchChange}
        placeholder="חיפוש סטודנט לפי שם..."
      />
      <main className="workshops-grid">
        {filteredStudents.length === 0 ? (
          <div className="empty-state">לא נמצאו סטודנטים להצגה.</div>
        ) : (
          filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              coursesCount={enrollments.filter((item) => item.studentId === student.id).length}
              onEdit={onEditStudent}
              onDelete={onDeleteStudent}
            />
          ))
        )}
      </main>
    </>
  );
}
