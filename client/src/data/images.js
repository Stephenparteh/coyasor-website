// Every photo in /public/images (WebP, max 1600px wide). Originals live in /assets-original (git-ignored).
// width/height: real pixel size, so the browser reserves space.
// position: CSS object-position that keeps faces inside the frame when the photo is cropped.
// headerPosition: the same for the wide page-header banner, which crops much more.
export const photos = {
  organizersTrio: {
    src: '/images/tysmun-organizers-backdrop-trio.webp',
    alt: 'Three Thinkers Youth Summit participants in formal wear posing in front of the Model United Nations backdrop',
    width: 1600,
    height: 1066,
    position: '50% 25%',
    headerPosition: '50% 7%',
  },
  organizersFour: {
    src: '/images/tysmun-organizers-banners-four.webp',
    alt: 'Four organizers and guests of the Thinkers Youth Summit standing between two summit banners',
    width: 1600,
    height: 1066,
    position: '50% 40%',
    headerPosition: '50% 40%',
  },
  circleLawnWide: {
    src: '/images/tysmun-youth-circle-lawn-wide.webp',
    alt: 'Seven young people sitting on a lawn with their hands reaching toward the centre, in front of the Thinkers Youth Summit backdrop',
    width: 1600,
    height: 1066,
    position: '50% 30%',
    headerPosition: '50% 24%',
  },
  seatedLawn: {
    src: '/images/tysmun-youth-seated-lawn.webp',
    alt: 'Young delegates and organizers sitting together on a lawn in front of the Thinkers Youth Summit backdrop',
    width: 1600,
    height: 1066,
    position: '50% 30%',
    headerPosition: '50% 18%',
  },
  blueShirts: {
    src: '/images/tysmun-delegates-blue-shirts.webp',
    alt: 'Delegates, chairpersons and organizers in blue TYS MUN T-shirts posing together at the summit venue',
    width: 1600,
    height: 1066,
    position: '50% 35%',
    headerPosition: '50% 30%',
  },
  summitGroup: {
    src: '/images/tys-summit-group-portrait.webp',
    alt: 'Participants of the Thinkers Youth Summit posing in two rows, with five organizers seated in front',
    width: 1600,
    height: 757,
    position: '50% 30%',
    headerPosition: '50% 20%',
  },
  membersLawn: {
    src: '/images/coyasor-members-lawn-group.webp',
    alt: 'COYASOR members in matching T-shirts gathered on a lawn among trees',
    width: 1024,
    height: 768,
    position: '50% 30%',
    headerPosition: '50% 12%',
  },
  electionTraining: {
    src: '/images/election-observation-training-speaker.webp',
    alt: 'A speaker with a microphone at a training on voter information and election observation',
    width: 768,
    height: 512,
    position: '50% 30%',
    headerPosition: '50% 26%',
  },
}
