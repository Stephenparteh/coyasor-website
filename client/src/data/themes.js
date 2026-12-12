import { photos } from './images'

// Single source for the four theme pages, the Thematic Areas index, the Home focus cards and the menu.
// TODO: all section text below is placeholder text; replace with real content from COYASOR.
// TODO: gallery photos repeat the few available photos; add real photos per theme.

const placeholderParagraph =
  'Placeholder text. Replace this with a short paragraph written by COYASOR about this topic.' // TODO

const makeSections = (images) =>
  ['What we do', 'Why it matters', 'Our approach', 'How to get involved'].map((heading, i) => ({
    heading,
    paragraphs: [placeholderParagraph, placeholderParagraph], // TODO
    image: images[i % images.length],
  }))

const { team, summit, training } = photos

export const themes = [
  {
    slug: 'diplomacy',
    path: '/diplomacy',
    title: 'Youth Diplomacy',
    subtitle: 'Empowering young people as diplomats',
    metaDescription:
      'Youth Diplomacy at COYASOR: preparing young people in Liberia to lead as diplomats through Model United Nations and civic engagement.',
    summary: 'Empowering young people as diplomats.',
    image: summit,
    intro: placeholderParagraph, // TODO
    sections: makeSections([summit, team, training]),
    gallery: [summit, team, training, summit], // TODO
    // TODO: content coming from COYASOR
    newSections: {
      heading: 'New sections',
      note: 'Placeholder: content coming from COYASOR.',
      blocks: [
        { heading: 'New section one', text: placeholderParagraph }, // TODO
        { heading: 'New section two', text: placeholderParagraph }, // TODO
      ],
    },
  },
  {
    slug: 'democracy',
    path: '/democracy',
    title: 'Democracy & Accountability',
    subtitle: 'Advancing democratic values and good governance',
    metaDescription:
      'Democracy and Accountability at COYASOR: advocating good governance and advancing democratic values in Liberia.',
    summary: 'Advocating for good governance and advancing democratic values.',
    image: training,
    intro: placeholderParagraph, // TODO
    sections: makeSections([training, summit, team]),
    gallery: [training, summit, team, training], // TODO
  },
  {
    slug: 'climate-change',
    path: '/climate-change',
    title: 'Climate Change',
    subtitle: 'Addressing the challenges posed by climate change',
    metaDescription:
      'Climate Change at COYASOR: young people in Liberia addressing the challenges posed by climate change.',
    summary: 'Addressing the challenges posed by climate change.',
    image: team, // TODO: climate photo
    intro: placeholderParagraph, // TODO
    sections: makeSections([team, training, summit]),
    gallery: [team, training, summit, team], // TODO
  },
  {
    slug: 'empowerment',
    path: '/empowerment',
    title: 'Empowerment',
    subtitle: 'Comprehensive social and economic empowerment',
    metaDescription:
      'Empowerment at COYASOR: building futures and empowering lives through EmpowerU and social and economic empowerment programs.',
    summary: 'Promoting comprehensive social and economic empowerment.',
    image: summit, // TODO: EmpowerU photo
    intro: placeholderParagraph, // TODO
    sections: makeSections([summit, team, training]),
    gallery: [summit, training, team, summit], // TODO
  },
]
