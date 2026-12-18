import { photos } from "./images";

// Single source for the four theme pages, the Thematic Areas index, the Home focus cards and the menu.
// image: the card photo (Home focus cards and the Thematic Areas index).
// headerImage: the wide banner photo on the theme page itself.
// gallery: at least four photos, none repeating the banner.
// sections: text-and-photo blocks. Empty until COYASOR supplies real text; the page skips them.
// TODO: add real section text for each theme and replace the photos marked below.

export const themes = [
  {
    slug: "diplomacy",
    path: "/diplomacy",
    title: "Youth Diplomacy",
    subtitle: "Empowering young people as diplomats",
    metaDescription:
      "Youth Diplomacy at COYASOR: preparing young people in Liberia to lead as diplomats through Model United Nations and civic engagement.",
    summary: "Empowering young people as diplomats.",
    image: photos.blueShirts,
    headerImage: photos.organizersFour,
    intro: {
      heading: "Model United Nations Summit",
      // TODO: confirm with COYASOR that "corporations" should not read "cooperation".
      paragraphs: [
        "The objective of this initiative is to equip young people from Liberia and the broader African continent with the necessary diplomatic skills and knowledge of international relations and corporations. The goal is to enable them to effectively address global challenges, participate in international dialogues, and promote cultural exchanges. This will help to amplify the soft powers of African nations on a global scale.",
      ],
      image: photos.membersLawn, // TODO: replace with the real committee session photo
      caption: "TYS MUN Committee session",
    },
    video: {
      title: "An Overview of TYSMUN 2023",
      url: "https://www.youtube.com/watch?v=12idsS18D_w",
    }, // TODO: paste the YouTube link here
    sections: [], // TODO: real section text
    gallery: [
      photos.blueShirts,
      photos.organizersTrio,
      photos.circleLawnWide,
      photos.summitGroup,
      photos.seatedLawn,
    ],
  },
  {
    slug: "democracy",
    path: "/democracy",
    title: "Democracy & Accountability",
    subtitle: "Advancing democratic values and good governance",
    metaDescription:
      "Democracy and Accountability at COYASOR: advocating good governance and advancing democratic values in Liberia.",
    summary: "Advocating for good governance and advancing democratic values.",
    image: photos.electionTraining,
    headerImage: photos.organizersTrio,
    intro: {
      heading: "Good Governance and Democracy",
      paragraphs: [
        "Our objective is to advance good governance and democracy by advocating for transparent, accountable, and inclusive practices in Liberia and throughout Africa. This entails bolstering democratic institutions, upholding the rule of law, and combating corruption to foster sustainable development. We concentrate on promoting civic and voter education, and citizen engagement to reinforce democratic values and principles, as well as Anti-Corruption awareness campaigns.",
      ],
      // The training photo is already in this page's gallery, so this is a stand-in.
      image: photos.seatedLawn, // TODO: replace with a photo from the training
      // TODO: confirm the caption with COYASOR
      caption: "Training on voter information and election observation",
    },
    // No video for this theme yet.
    sections: [], // TODO: real section text
    // TODO: replace with real photo (all except the training photo)
    gallery: [
      photos.electionTraining,
      photos.summitGroup,
      photos.blueShirts,
      photos.organizersFour,
    ],
  },
  {
    slug: "climate-change",
    path: "/climate-change",
    title: "Climate Change",
    subtitle: "Addressing the challenges posed by climate change",
    metaDescription:
      "Climate Change at COYASOR: young people in Liberia addressing the challenges posed by climate change.",
    summary: "Addressing the challenges posed by climate change.",
    image: photos.seatedLawn, // TODO: replace with real photo
    headerImage: photos.circleLawnWide, // TODO: replace with real photo
    intro: {
      heading: "Climate Change and Environmental Sustainability",
      paragraphs: [
        "Addressing climate change and ensuring environmental sustainability are critical priorities that require the development of effective strategies and techniques for mitigation and adaptation. Our work is dedicated to these efforts, and we are committed to taking actions that involve raising awareness of climate change, mobilizing resources, and advocating for legislation and practical solutions to address this pressing issue. Moreover, we prioritize youth participation in climate action, recognizing the vital role that young people can play as agents of change and environmental champions.",
      ],
      // TODO: replace with the sea-shore photo from the old COYASOR site (save it as client/public/images/climate-sea-shore.webp)
      image: photos.summitGroup,
      caption: null,
    },
    // No video for this theme yet.
    sections: [], // TODO: real section text
    // TODO: replace with real photo
    gallery: [
      photos.membersLawn,
      photos.seatedLawn,
      photos.blueShirts,
      photos.organizersFour,
    ],
  },
  {
    slug: "empowerment",
    path: "/empowerment",
    title: "Empowerment",
    subtitle: "Comprehensive social and economic empowerment",
    metaDescription:
      "Empowerment at COYASOR: building futures and empowering lives through EmpowerU and social and economic empowerment programs.",
    summary: "Promoting comprehensive social and economic empowerment.",
    image: photos.circleLawnWide, // TODO: replace with real photo
    headerImage: photos.organizersTrio, // TODO: replace with real photo
    intro: {
      heading: "Youth Holistic Social and Economic Empowerment",
      paragraphs: [
        "Our approach to community empowerment is multifaceted and comprehensive, encompassing various initiatives aimed at addressing diverse needs. We design and implement programs covering areas such as education, healthcare, gender equality, and essential services to ensure holistic development. Additionally, we focus on fostering sustainable economic growth by promoting entrepreneurship, creating job opportunities, and diversifying economic activities, all while integrating environmentally conscious practices. Central to our efforts is the empowerment of marginalized and vulnerable groups through inclusive social policies and targeted initiatives aimed at ensuring equitable access to opportunities and resources.",
      ],
      // TODO: replace with the EmpowerU group photo from the old COYASOR site (save it as client/public/images/empoweru-youth-group.webp)
      image: photos.handsCircle,
      caption: null,
    },
    // No video for this theme yet.
    sections: [], // TODO: real section text
    // TODO: replace with real photo
    gallery: [
      photos.circleLawnWide,
      photos.seatedLawn,
      photos.membersLawn,
      photos.blueShirts,
    ],
  },
];
