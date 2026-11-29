export function courseHistory(book) {
  const course = book.courseCode || book.course;
  return course ? `Used for ${course}` : 'Course not listed';
}

export function conditionHistory(book) {
  if (book.conditionDetails) return book.conditionDetails;
  if (/pencil|notes|highlight|worn|cover|pages|corners|used/i.test(book.note || '')) return book.note;
  return 'Wear details not listed.';
}

export function sellerNote(book) {
  const note = book.note || 'No margin note yet.';
  return note.length > 80 ? `${note.slice(0, 77)}...` : note;
}
