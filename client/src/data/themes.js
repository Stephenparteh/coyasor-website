import { photos } from './images'

// Single source for the four theme pages, the Thematic Areas index, the Home focus cards and the menu.
// image: the card photo (Home focus cards and the Thematic Areas index).
// headerImage: the wide banner photo on the theme page itself.
// gallery: at least four photos, none repeating the banner.
// sections: text-and-photo blocks. Empty until COYASOR supplies real text; the page skips them.
// TODO: add real section text for each theme and replace the photos marked below.

export const themes = [
  {
    slug: 'diplomacy',
    path: '/diplomacy',
    title: 'Youth Diplomacy',
    subtitle: 'Empowering young people as diplomats',
    metaDescription:
      'Youth Diplomacy at COYASOR: preparing young people in Liberia to lead as diplomats through Model United Nations and civic engagement.',
    summary: 'Empowering young people as diplomats.',
    image: photos.blueShirts,
    headerImage: photos.organizersFour,
    intro: 'Empowering young people as diplomats.',
    sections: [], // TODO: real section text
    gallery: [photos.blueShirts, photos.organizersTrio, photos.circleLawnWide, photos.summitGroup, photos.seatedLawn],
  },
  {
    slug: 'democracy',
    path: '/democracy',
    title: 'Democracy & Accountability',
    subtitle: 'Advancing democratic values and good governance',
    metaDescription:
      'Democracy and Accountability at COYASOR: advocating good governance and advancing democratic values in Liberia.',
    summary: 'Advocating for good governance and advancing democratic values.',
    image: photos.electionTraining,
    headerImage: photos.organizersTrio,
    intro: 'Advocating for good governance and advancing democratic values.',
    sections: [], // TODO: real section text
    // TODO: replace with real photo (all except the training photo)
    gallery: [photos.electionTraining, photos.summitGroup, photos.blueShirts, photos.organizersFour],
  },
  {
    slug: 'climate-change',
    path: '/climate-change',
    title: 'Climate Change',
    subtitle: 'Addressing the challenges posed by climate change',
    metaDescription:
      'Climate Change at COYASOR: young people in Liberia addressing the challenges posed by climate change.',
    summary: 'Addressing the challenges posed by climate change.',
    image: photos.seatedLawn, // TODO: replace with real photo
    headerImage: photos.circleLawnWide, // TODO: replace with real photo
    intro: 'Addressing the challenges posed by climate change.',
    sections: [], // TODO: real section text
    // TODO: replace with real photo
    gallery: [photos.membersLawn, photos.seatedLawn, photos.blueShirts, photos.organizersFour],
  },
  {
    slug: 'empowerment',
    path: '/empowerment',
    title: 'Empowerment',
    subtitle: 'Comprehensive social and economic empowerment',
    metaDescription:
      'Empowerment at COYASOR: building futures and empowering lives through EmpowerU and social and economic empowerment programs.',
    summary: 'Promoting comprehensive social and economic empowerment.',
    image: photos.circleLawnWide, // TODO: replace with real photo
    headerImage: photos.organizersTrio, // TODO: replace with real photo
    intro: 'Promoting comprehensive social and economic empowerment.',
    sections: [], // TODO: real section text
    // TODO: replace with real photo
    gallery: [photos.circleLawnWide, photos.seatedLawn, photos.membersLawn, photos.blueShirts],
  },
]
