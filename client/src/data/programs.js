import { photos } from './images'

export const programsSection = {
  eyebrow: 'Get Involved',
  heading: 'Open Programs',
  applyLabel: 'Apply',
  deadlineLabel: 'Deadline',
}

// TODO: placeholders only. The form builder / CMS will supply real programs later.
export const programs = [photos.team, photos.summit, photos.training].map((image, i) => ({
  id: `program-${i + 1}`,
  title: `Program ${i + 1} (placeholder)`, // TODO
  summary: 'A short description of this program and who can apply.', // TODO
  deadline: 'To be announced', // TODO
  applyTo: '/programs', // TODO: link to the program's application form
  image, // TODO
}))
