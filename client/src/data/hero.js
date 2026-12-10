import { photos } from './images'

export const heroActions = {
  primary: { label: 'Apply to a program', to: '/programs' },
  secondaryLabel: 'Learn more',
}

// Up to 3 slides.
export const heroSlides = [
  {
    id: 'empoweru',
    title: 'EmpowerU',
    subtitle: 'Building futures, Empowering lives',
    image: photos.team, // TODO: replace with the EmpowerU group photo
    learnMoreTo: '/empowerment',
  },
  {
    id: 'diplomacy',
    title: 'Youth Diplomacy & MUN', // TODO: final headline
    subtitle: 'Placeholder: preparing young people to lead as diplomats', // TODO
    image: photos.summit,
    learnMoreTo: '/diplomacy',
  },
  {
    id: 'democracy',
    title: 'Democracy & Civic Education', // TODO: final headline
    subtitle: 'Placeholder: informed citizens and accountable governance', // TODO
    image: photos.training,
    learnMoreTo: '/democracy',
  },
]
