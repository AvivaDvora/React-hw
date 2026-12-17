import React, { useState } from 'react';
import { CATEGORIES } from '../constants';

/**
 * טופס הוספת סדנה בעמוד נפרד (/workshops/new).
 * בניגוד ל-CourseModal: בלי עטיפת <Modal> ובלי מצב עריכה.
 *
 * onSave(values) מחזיר Promise: הקורס השמור, או null בכישלון.
 * העובדה שהערך מוחזר (ולא boolean) היא ההבדל מ-CourseModal —
 * כך הקומפוננטה עצמה לא מנווטת, אלא מי שקורא לה (AddWorkshopPage).
 * בכישלון הערכים נשארים ב-state של הטופס (הקומפוננטה לא מורדת מהמסך),
 * וההודעה מוצגת ע"י error banner ב-SiteLayout.
 */
export default function WorkshopForm({ onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  // manager (מנחה) — 'instructor' בשדה הקורס; capacity — מספר
  const [instructor, setInstructor] = useState('');
  const [capacity, setCapacity] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim() || !description.trim() || isSaving) return;

    setIsSaving(true);
    try {
      // capacity כ-undefined כשריק: השרת עומד להתעלם ממנו בכל מקרה,
      // אבל לא שולחים "" במקום מספר
      await onSave({
        name: name.trim(),
        description: description.trim(),
        category,
        instructor: instructor.trim() || undefined,
        capacity: capacity === '' ? undefined : Number(capacity)
      });
      // הניווט לעמוד הפרטים מתבצע ב-AddWorkshopPage, אחרי הצלחה בלבד
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="form-grid workshop-form" onSubmit={handleSubmit}>
      <input
        className="input-field"
        placeholder="שם הסדנה"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <input
        className="input-field"
        placeholder="תיאור הסדנה"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        required
      />
      <input
        className="input-field"
        placeholder="שם המנחה (אופציונלי)"
        value={instructor}
        onChange={(event) => setInstructor(event.target.value)}
      />
      <input
        className="input-field"
        type="number"
        min="1"
        placeholder="קיבולת (אופציונלי)"
        value={capacity}
        onChange={(event) => setCapacity(event.target.value)}
      />
      <select
        className="input-field"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        aria-label="קטגוריית הסדנה"
      >
        {CATEGORIES.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
      <button className="btn btn-success" type="submit" disabled={isSaving}>
        {isSaving ? 'שומר...' : 'הוספת סדנה'}
      </button>
    </form>
  );
}
