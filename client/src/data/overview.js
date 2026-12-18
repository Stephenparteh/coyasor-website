import { photos } from './images'
import { aboutIntro, visionMission } from './about'
import { stats } from './stats'
import { themes } from './themes'

// Built only from content COYASOR has already supplied (About text, thematic areas, stats).
// TODO: add the fuller Overview text from the old site when it is ready.
const formatStat = ({ value, suffix, label }) => `${value.toLocaleString('en-US')}${suffix} ${label}`

export const overviewSections = [
  { id: 'who-we-are', heading: 'Who we are', paragraphs: aboutIntro.paragraphs, image: photos.membersLawn },
  {
    id: 'what-we-do',
    heading: 'What we do',
    paragraphs: themes.map((theme) => `${theme.title}: ${theme.summary}`),
    image: photos.electionTraining,
  },
  { id: 'our-vision', heading: 'Our vision', paragraphs: [visionMission[0].text], image: photos.blueShirts },
  { id: 'our-mission', heading: 'Our mission', paragraphs: [visionMission[1].text], image: photos.seatedLawn },
  {
    id: 'our-impact',
    heading: 'Our impact',
    paragraphs: [`So far: ${stats.map(formatStat).join(', ')}.`],
    image: photos.summitGroup,
  },
]
