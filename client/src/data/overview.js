import { photos } from './images'

// TODO: paste the real Overview text from the old site into each section.
const placeholder = (topic) => [
  `Placeholder text about ${topic}. Replace with the real text from the old site.`,
  'Placeholder second paragraph. Keep paragraphs short and easy to scan.',
]

export const overviewSections = [
  { id: 'who-we-are', heading: 'Who we are', paragraphs: placeholder('who COYASOR is'), image: photos.team },
  { id: 'what-we-do', heading: 'What we do', paragraphs: placeholder('what COYASOR does'), image: photos.summit },
  { id: 'where-we-work', heading: 'Where we work', paragraphs: placeholder('where COYASOR works'), image: photos.training },
  { id: 'our-impact', heading: 'Our impact', paragraphs: placeholder('COYASOR’s impact'), image: photos.team },
]
