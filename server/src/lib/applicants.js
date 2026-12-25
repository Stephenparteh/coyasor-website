// Forms have no fixed "name" field, so the applicant is found from the answers:
// the first answered short-text field whose label mentions "name", otherwise the first answered short-text field.
export function applicantInfo(snapshot, answers) {
  const filled = (f) => answers[String(f.id)] !== undefined && answers[String(f.id)] !== ''
  const nameField =
    snapshot.find((f) => f.type === 'text' && /name/i.test(f.label) && filled(f)) || snapshot.find((f) => f.type === 'text' && filled(f))
  const emailField = snapshot.find((f) => f.type === 'email' && filled(f))
  return {
    name: nameField ? String(answers[String(nameField.id)]).slice(0, 100) : 'An applicant',
    email: emailField ? String(answers[String(emailField.id)]) : null,
  }
}

// An application row as the admin screens need it. `answers` is rebuilt from the saved snapshot,
// so the labels are the ones the applicant saw, even if the form was edited later.
export function adminApplication(row, programTitle) {
  const snapshot = JSON.parse(row.fields_snapshot)
  const answers = JSON.parse(row.answers)
  const { name, email } = applicantInfo(snapshot, answers)
  return {
    id: row.id,
    program_id: row.program_id,
    program_title: programTitle ?? null,
    status: row.status,
    admin_note: row.admin_note ?? '',
    created_at: row.created_at,
    applicant: name,
    applicant_email: email,
    answers: snapshot.map((f) => ({ id: f.id, type: f.type, label: f.label, value: answers[String(f.id)] ?? (f.type === 'checkboxes' ? [] : '') })),
  }
}
