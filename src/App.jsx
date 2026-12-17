import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router';
import {
  fetchCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  fetchStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  fetchEnrollments,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
  isLocalMode
} from './services/dataSource';
import { CATEGORIES, ALL_CATEGORIES } from './constants';
import SiteLayout from './components/SiteLayout';
import CourseModal from './components/CourseModal';
import StudentModal from './components/StudentModal';
import EnrollmentModal from './components/EnrollmentModal';
import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import StudentsPage from './pages/StudentsPage';
import AddWorkshopPage from './pages/AddWorkshopPage';
import WorkshopDetailsPage from './pages/WorkshopDetailsPage';
import NotFoundPage from './pages/NotFoundPage';

const CLOSED_MODAL = { type: null, item: null, courseId: '' };

export default function App() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');

  // סינון קורסים
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);

  // החלון הפתוח כרגע — מקום אחד לכל המודלים, במקום boolean לכל אחד
  const [modal, setModal] = useState(CLOSED_MODAL);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setIsLoading(true);
        setError('');
        const [serverCourses, serverStudents, serverEnrollments] = await Promise.all([
          fetchCourses(), fetchStudents(), fetchEnrollments()
        ]);
        if (!cancelled) {
          setCourses(serverCourses);
          setStudents(serverStudents);
          setEnrollments(serverEnrollments);
        }
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'לא ניתן להתחבר לשרת');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadData();
    return () => { cancelled = true; };
  }, []);

  const closeModal = () => {
    setModal(CLOSED_MODAL);
    setStudentSearchTerm('');
  };

  // עוזר: מריץ בקשה, ומעדכן state רק אם השרת הצליח.
  // מחזיר את התוצאה (האובייקט השמור), או null בכישלון —
  // כדי שגם מי שצריך את המזהה (לניווט לעמוד הפרטים) יוכל לקבל אותו.
  async function runRequest(request, onSuccess) {
    try {
      setError('');
      const result = await request();
      onSuccess(result);
      closeModal();
      return result ?? true;
    } catch (requestError) {
      setError(requestError.message);
      return null;
    }
  }

  const confirmAction = (message) => window.confirm(message);

  const replaceCourse = (courseId, updated) =>
    setCourses((previous) => previous.map((course) => (course.id === courseId ? updated : course)));

  // חוזה החזרה שונה: course | null (ולא boolean), כדי ש-AddWorkshopPage
  // יוכל לנווט ל-/workshops/<id> של הקורס שנוצר. ה-modal לא בודק את הערך.
  const handleSaveCourse = (courseData) => {
    const isEditing = modal.type === 'course-edit';
    return runRequest(
      () => (isEditing ? updateCourse(modal.item.id, courseData) : createCourse(courseData)),
      (saved) => {
        if (isEditing) {
          replaceCourse(modal.item.id, saved);
        } else {
          setCourses((previous) => [saved, ...previous]);
        }
      }
    );
  };

  const handleSaveStudent = (studentData) => {
    const isEditing = modal.type === 'student-edit';
    return runRequest(
      () => (isEditing ? updateStudent(modal.item.id, studentData) : createStudent(studentData)),
      (saved) => {
        setStudents((previous) => (isEditing
          ? previous.map((student) => (student.id === modal.item.id ? saved : student))
          : [saved, ...previous]));
      }
    );
  };

  const handleSaveEnrollment = (enrollmentData) => {
    const isEditing = modal.type === 'enrollment-edit';

    // מניעת הרשמה כפולה לאותו קורס
    const alreadyExists = enrollments.some((item) =>
      item.studentId === enrollmentData.studentId &&
      item.courseId === enrollmentData.courseId &&
      (!isEditing || item.id !== modal.item.id)
    );
    if (alreadyExists) {
      setError('הסטודנט כבר רשום לקורס זה.');
      return false;
    }

    return runRequest(
      () => (isEditing ? updateEnrollment(modal.item.id, enrollmentData) : createEnrollment(enrollmentData)),
      (saved) => {
        setEnrollments((previous) => (isEditing
          ? previous.map((item) => (item.id === modal.item.id ? saved : item))
          : [saved, ...previous]));
      }
    );
  };

  const handleDeleteCourse = (courseId) => {
    if (!confirmAction('למחוק את הקורס? כל ההרשמות אליו יימחקו גם כן.')) return;
    return runRequest(
      () => deleteCourse(courseId),
      () => {
        setCourses((previous) => previous.filter((course) => course.id !== courseId));
        // רשימת ההרשמות המקומית צריכה להתעדכן בהתאם
        setEnrollments((previous) => previous.filter((item) => item.courseId !== courseId));
        setError('');
        setNotice('הקורס נמחק בהצלחה');
      }
    );
  };

  const handleDeleteStudent = (studentId) => {
    if (!confirmAction('למחוק את הסטודנט?')) return;
    runRequest(
      () => deleteStudent(studentId),
      () => {
        setStudents((previous) => previous.filter((student) => student.id !== studentId));
        setEnrollments((previous) => previous.filter((item) => item.studentId !== studentId));
      }
    );
  };

  const handleDeleteEnrollment = (enrollmentId) => {
    if (!confirmAction('להסיר את הסטודנט מהקורס?')) return;
    runRequest(
      () => deleteEnrollment(enrollmentId),
      () => setEnrollments((previous) => previous.filter((item) => item.id !== enrollmentId))
    );
  };

  const term = searchTerm.trim().toLowerCase();
  const studentTerm = studentSearchTerm.trim().toLowerCase();

  // חיפוש לפי שם קורס או תיאור, וסינון לפי קטגוריה
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = !term
      || course.name.toLowerCase().includes(term)
      || course.description.toLowerCase().includes(term);
    const matchesCategory =
      selectedCategory === ALL_CATEGORIES || (course.category ?? CATEGORIES[0]) === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const filteredStudents = students.filter((student) =>
    !studentTerm || student.name.toLowerCase().includes(studentTerm)
  );

  // נרשמים לכל קורס — מחושב, לא נשמר ב-State
  const registeredByCourse = (courseId) =>
    enrollments
      .filter((item) => item.courseId === courseId)
      .map((item) => ({ enrollment: item, student: students.find((s) => s.id === item.studentId) }))
      .filter((item) => item.student);

  return (
    // SiteLayout יושב *מעל* ה-Routes: ניווט מחליף רק את הילדים,
    // App עצמו לא מתרנדר מחדש, וה-useEffect([]) שרץ פעם אחת לא נורה שוב.
    <SiteLayout isLocalMode={isLocalMode} error={error} notice={notice}>
      <Routes>
        <Route
          path="/"
          element={<HomePage courses={courses} students={students} enrollments={enrollments} />}
        />

        <Route
          path="/workshops"
          element={(
            <CoursesPage
              courses={courses}
              students={students}
              enrollments={enrollments}
              filteredCourses={filteredCourses}
              isLoading={isLoading}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              openEnrollmentModal={(courseId = '') => setModal({ type: 'enrollment-create', item: null, courseId })}
            />
          )}
        />

        {/* נתיב משנה: סטודנטים. חייב להיות לפני /workshops/:id — אחרת "students" ייתפס כמזהה */}
        <Route
          path="/workshops/students"
          element={(
            <StudentsPage
              courses={courses}
              students={students}
              enrollments={enrollments}
              filteredStudents={filteredStudents}
              studentSearchTerm={studentSearchTerm}
              onStudentSearchChange={setStudentSearchTerm}
              openStudentModal={() => setModal({ type: 'student-create', item: null, courseId: '' })}
              onEditStudent={(selected) => setModal({ type: 'student-edit', item: selected, courseId: '' })}
              onDeleteStudent={handleDeleteStudent}
            />
          )}
        />

        <Route
          path="/workshops/new"
          element={<AddWorkshopPage onSave={handleSaveCourse} />}
        />

        <Route
          path="/workshops/:id"
          element={(
            <WorkshopDetailsPage
              students={students}
              enrollments={enrollments}
              isLoading={isLoading}
              onEditCourse={(selected) => setModal({ type: 'course-edit', item: selected, courseId: '' })}
              onDeleteCourse={handleDeleteCourse}
              onEditEnrollment={(enrollment) => setModal({ type: 'enrollment-edit', item: enrollment, courseId: '' })}
              onRemoveEnrollment={handleDeleteEnrollment}
            />
          )}
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {/* המודלים נשארים מחוץ ל-Routes — הם נפתחים גם ממסך הסדנאות עצמו */}
      {(modal.type === 'course-create' || modal.type === 'course-edit') && (
        <CourseModal
          initialCourse={modal.type === 'course-edit' ? modal.item : null}
          onSave={handleSaveCourse}
          onClose={closeModal}
        />
      )}

      {(modal.type === 'student-create' || modal.type === 'student-edit') && (
        <StudentModal
          initialStudent={modal.type === 'student-edit' ? modal.item : null}
          onSave={handleSaveStudent}
          onClose={closeModal}
        />
      )}

      {(modal.type === 'enrollment-create' || modal.type === 'enrollment-edit') && (
        <EnrollmentModal
          initialEnrollment={modal.type === 'enrollment-edit' ? modal.item : null}
          initialCourseId={modal.courseId}
          students={students}
          courses={courses}
          onSave={handleSaveEnrollment}
          onClose={closeModal}
        />
      )}
    </SiteLayout>
  );
}
