import { photos } from './images'

// Titles, meta descriptions and page headers for the static routes.
// Theme pages and program pages take theirs from themes.js and programs.js.
export const pages = {
  home: {
    title: 'COYASOR Liberia | Youth empowerment, diplomacy and democracy',
    description:
      'COYASOR is a youth-led civic organization in Liberia working on youth empowerment, diplomacy, governance, democracy and climate change.',
  },
  about: {
    title: 'About | COYASOR Liberia',
    description:
      'Learn about COYASOR, founded in 2018 to foster positive change in Liberia and across Africa, and the pillars it is built on.',
    heading: 'About COYASOR',
    subtitle: 'Our story, our pillars, our vision and mission',
    // Crop to the backdrop at the top of the photo so the title does not sit over faces.
    image: { ...photos.circleLawnWide, headerPosition: '50% 0%' },
  },
  overview: {
    title: 'Overview | COYASOR Liberia',
    description: 'An overview of who COYASOR is, what we do, where we work and our impact.',
    heading: 'Overview',
    subtitle: 'Who we are, what we do, where we work and our impact',
    image: photos.organizersTrio,
  },
  thematicAreas: {
    title: 'Thematic Areas | COYASOR Liberia',
    description:
      'COYASOR works in four thematic areas: Youth Diplomacy, Democracy & Accountability, Climate Change and Empowerment.',
    heading: 'Thematic Areas',
    subtitle: 'The four areas where we work',
    image: photos.organizersFour,
  },
  team: {
    title: 'Our Team | COYASOR Liberia',
    description: 'Meet the people leading COYASOR, a youth-led civic organization in Liberia.',
    heading: 'Our Team',
    subtitle: 'The people behind COYASOR',
    image: photos.circleLawnWide,
  },
  programs: {
    title: 'Programs | COYASOR Liberia',
    description: 'Browse COYASOR programs for young people in Liberia and apply to the ones that are open.',
    heading: 'Programs',
    subtitle: 'Find a program and apply',
    image: photos.organizersTrio,
  },
  donate: {
    title: 'Donate | COYASOR Liberia',
    description: 'Support COYASOR’s work empowering young people in Liberia and across Africa.',
    heading: 'Donate',
    subtitle: 'Help us reach more young people',
    image: photos.organizersFour,
  },
  contact: {
    title: 'Contact | COYASOR Liberia',
    description: 'Contact COYASOR in Monrovia, Liberia by phone, email or the contact form.',
    heading: 'Contact Us',
    subtitle: 'We would love to hear from you',
    image: photos.circleLawnWide,
  },
  notFound: {
    title: 'Page not found | COYASOR Liberia',
    description: 'This page could not be found.',
    heading: 'Page not found',
    message: 'Sorry, we could not find that page.',
    homeLabel: 'Back to home',
  },
}

export const programsPage = {
  notFoundLabel: 'All programs',
  backLabel: '← All programs',
  deadlineLabel: 'Deadline',
  applyHeading: 'Apply',
  notOpenYet: 'Applications are not open yet.',
  applySubmit: 'Submit application',
  applySending: 'Sending…',
  applyRequiredHint: 'Questions marked * are required.',
  applyChoose: 'Choose…',
  applyYes: 'Yes',
  applyNo: 'No',
  applySuccessTitle: 'Thank you. Your application has been received.',
  applySuccess: 'We will be in touch if we need anything else.',
  applyServerError: 'Sorry, we could not send your application just now. Please try again in a moment.',
  applyFixErrors: 'Please check the questions marked below.',
  loadingMessage: 'Loading programs…',
  emptyMessage: 'No programs are open right now. Please check back soon.',
  errorMessage: 'We could not load the programs just now. Please try again in a moment.',
  sampleNote: 'These are example programs. Real programs will be added through the admin dashboard.',
  closedMessage: 'Applications for this program are closed.',
}
